import { buildSafeRegex } from './regex.js';
import { ensureUniqueHeaders } from './csv.js';
import { ALL } from './rules.js';
import { convertColumn } from './convert.js';

const NO_REGEX = { regex: null, error: '' };

/** Compile every regex-bearing rule once per rules change. */
export function compileRules(rules) {
  const { regex, sed } = rules;
  return {
    regex: regex.enabled && regex.pattern ? buildSafeRegex(regex.pattern, regex.flags) : NO_REGEX,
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

/**
 * Pure cleaning pipeline. Order:
 * 1 regex -> 2 sed (substitute / delete rows) -> 3 prefix/suffix + rename
 * -> 4 explicit Number/Date conversion (only for columns the user switched away from Text)
 * Returns { items, cleanedRows, typedRows, convertReport, stats }.
 */
export function runPipeline({ headers, rows, outputHeaders, rules, compiled }) {
  const rx = compiled.regex.regex;
  const sedRx = compiled.sed.regex;
  const { regex: rxRule, sed: sedRule, affix } = rules;

  const stats = {
    totalInputRows: rows.length,
    outputRows: 0,
    transformedCellsCount: 0,
    regexMatchedRowsCount: 0,
    sedDeletedRowsCount: 0,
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

    // 3. prefix/suffix + rename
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

  // 4. Explicit type conversion, column by column, on the final cleaned text.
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
