import { buildSafeRegex } from './regex.js';
import { ensureUniqueHeaders } from './csv.js';
import { ALL } from './rules.js';
import { convertColumn } from './convert.js';

const NO_REGEX = { regex: null, error: '' };

/** Compile every regex-bearing rule once per rules change. */
export function compileRules(rules) {
  const { regex, grep, sed } = rules;
  return {
    regex: regex.enabled && regex.pattern ? buildSafeRegex(regex.pattern, regex.flags) : NO_REGEX,
    grep: grep.enabled && grep.pattern ? buildSafeRegex(grep.pattern, grep.ignoreCase ? 'i' : '') : NO_REGEX,
    sed: sed.enabled && sed.pattern ? buildSafeRegex(sed.pattern, sed.global ? 'g' : '') : NO_REGEX,
  };
}

/** Headers after user renames; blank rename = keep original. Always unique. */
export function computeOutputHeaders(headers, renames) {
  return ensureUniqueHeaders(
    headers.map((h) => {
      const custom = renames[h];
      return custom && custom.trim() ? custom.trim() : h;
    })
  );
}

/** awk column must be a real header, except "Any column" (ALL) which only exists in filter mode. */
export function resolveAwkColumn(awk, headers) {
  if (awk.mode === 'filter_expr' && awk.column === ALL) return ALL;
  return headers.includes(awk.column) ? awk.column : headers[0] ?? '';
}

/**
 * Pure cleaning pipeline. Order:
 * 1 regex -> 2 sed (substitute / delete rows) -> 3 awk -> 4 grep (row filter) -> 5 prefix/suffix + rename
 * -> 6 explicit Number/Date conversion (only for columns the user switched away from Text)
 * Returns { items, cleanedRows, typedRows, convertReport, stats }.
 */
export function runPipeline({ headers, rows, outputHeaders, rules, compiled }) {
  const rx = compiled.regex.regex;
  const sedRx = compiled.sed.regex;
  const grepRx = compiled.grep.regex;
  const { regex: rxRule, sed: sedRule, awk, grep, affix } = rules;
  const awkColumn = resolveAwkColumn(awk, headers);

  const stats = {
    totalInputRows: rows.length,
    outputRows: 0,
    transformedCellsCount: 0,
    regexMatchedRowsCount: 0,
    sedDeletedRowsCount: 0,
    awkFilteredOutCount: 0,
    grepFilteredOutCount: 0,
  };
  const items = [];

  for (let rowIndex = 0; rowIndex < rows.length; rowIndex++) {
    const rawRow = rows[rowIndex];
    const draft = { ...rawRow };
    const changed = new Set();
    const touch = (col) => {
      stats.transformedCellsCount++;
      changed.add(col);
    };

    // 1. Regex rule
    if (rx) {
      const cols = rxRule.targetCol === ALL ? headers : [rxRule.targetCol];
      let matched = false;
      for (const col of cols) {
        if (!(col in draft)) continue;
        const before = String(draft[col] ?? '');
        rx.lastIndex = 0;
        if (rx.test(before)) matched = true;
        rx.lastIndex = 0;
        const after = before.replace(rx, rxRule.replacement);
        if (after !== before) {
          draft[col] = after;
          touch(col);
        }
      }
      if (matched) stats.regexMatchedRowsCount++;
    }

    // 2. sed
    if (sedRx) {
      const cols = sedRule.targetCol === ALL ? headers : [sedRule.targetCol];
      let anyMatch = false;
      for (const col of cols) {
        if (!(col in draft)) continue;
        const val = String(draft[col] ?? '');
        sedRx.lastIndex = 0;
        if (sedRx.test(val)) anyMatch = true;
        sedRx.lastIndex = 0;
        if (!sedRule.deleteRows) {
          const out = val.replace(sedRx, sedRule.replacement);
          if (out !== val) {
            draft[col] = out;
            touch(col);
          }
        }
      }
      if (sedRule.deleteRows && anyMatch) {
        stats.sedDeletedRowsCount++;
        continue;
      }
    }

    // 3. awk
    if (awk.enabled) {
      if (awk.mode === 'filter_expr' && awk.filterContains.trim() !== '') {
        const needle = awk.filterContains.toLowerCase();
        const haystack =
          awkColumn && awkColumn !== ALL
            ? String(draft[awkColumn] ?? '').toLowerCase()
            : Object.values(draft).join(' ').toLowerCase();
        if (!haystack.includes(needle)) {
          stats.awkFilteredOutCount++;
          continue;
        }
      } else if ((awk.mode === 'upper_col' || awk.mode === 'lower_col') && awkColumn in draft) {
        const before = String(draft[awkColumn] ?? '');
        const after = awk.mode === 'upper_col' ? before.toUpperCase() : before.toLowerCase();
        if (after !== before) {
          draft[awkColumn] = after;
          touch(awkColumn);
        }
      } else if (awk.mode === 'reformat_fields' && awkColumn in draft) {
        const joined = headers
          .map((h) => String(draft[h] ?? '').trim())
          .filter(Boolean)
          .join(awk.separator);
        if (joined !== String(draft[awkColumn] ?? '')) {
          draft[awkColumn] = joined;
          touch(awkColumn);
        }
      }
    }

    // 4. grep
    if (grepRx) {
      const rowText = headers.map((h) => String(draft[h] ?? '')).join(' | ');
      grepRx.lastIndex = 0;
      const matched = grepRx.test(rowText);
      if (grep.invert ? matched : !matched) {
        stats.grepFilteredOutCount++;
        continue;
      }
    }

    // 5. prefix/suffix + rename
    const cleanedRow = {};
    headers.forEach((rawCol, idx) => {
      let val = String(draft[rawCol] ?? '');
      if ((affix.prefix || affix.suffix) && val.length > 0) {
        if (affix.column === ALL || affix.column === rawCol) {
          val = `${affix.prefix}${val}${affix.suffix}`;
          changed.add(rawCol);
        }
      }
      cleanedRow[outputHeaders[idx]] = val;
    });

    items.push({ _rowIndex: rowIndex, rawRow, cleanedRow, changedCols: changed, typed: {} });
  }

  // 6. Explicit type conversion, column by column, on the final cleaned text.
  const types = rules.types || {};
  const convertReport = {};
  headers.forEach((rawCol, idx) => {
    const cfg = types[rawCol];
    if (!cfg || (cfg.type !== 'number' && cfg.type !== 'date')) return;
    const outCol = outputHeaders[idx];
    const { cells, summary } = convertColumn(
      items.map((i) => i.cleanedRow[outCol]),
      cfg
    );
    items.forEach((item, k) => {
      const cell = cells[k];
      if (cell.status !== 'ok') return;
      item.typed[outCol] = cell.typed;
      if (cell.text !== item.cleanedRow[outCol]) {
        item.cleanedRow[outCol] = cell.text;
        item.changedCols.add(rawCol);
        stats.transformedCellsCount++;
      }
    });
    convertReport[rawCol] = summary;
  });

  stats.outputRows = items.length;
  return {
    items,
    cleanedRows: items.map((i) => i.cleanedRow),
    typedRows: items.map((i) => i.typed),
    convertReport,
    stats,
  };
}
