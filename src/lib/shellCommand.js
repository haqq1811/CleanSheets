import { resolveAwkColumn } from './pipeline.js';

/** Human-readable grep/sed/awk equivalent of the active rules (reference only, not exact). */
export function buildShellCommand({ rules, headers, fileName }) {
  const { grep, sed, awk } = rules;
  const parts = [`cat "${fileName || 'dataset'}.csv"`];

  if (grep.enabled && grep.pattern) {
    const flags = `${grep.ignoreCase ? '-i ' : ''}${grep.invert ? '-v ' : ''}`.trim();
    parts.push(`grep ${flags ? flags + ' ' : ''}'${grep.pattern}'`);
  }

  if (sed.enabled && sed.pattern) {
    parts.push(
      sed.deleteRows
        ? `sed -E '/${sed.pattern}/d'`
        : `sed -E 's/${sed.pattern}/${sed.replacement}/${sed.global ? 'g' : ''}'`
    );
  }

  if (awk.enabled) {
    const col = resolveAwkColumn(awk, headers);
    const idx = Math.max(1, headers.indexOf(col) + 1);
    if (awk.mode === 'filter_expr' && awk.filterContains) {
      parts.push(`awk -F',' 'tolower($0) ~ /${awk.filterContains.toLowerCase()}/'`);
    } else if (awk.mode === 'upper_col') {
      parts.push(`awk -F',' 'BEGIN{OFS=","} {$${idx}=toupper($${idx}); print}'`);
    } else if (awk.mode === 'lower_col') {
      parts.push(`awk -F',' 'BEGIN{OFS=","} {$${idx}=tolower($${idx}); print}'`);
    } else if (awk.mode === 'reformat_fields') {
      parts.push(`awk -F',' '{gsub(/,/, "${awk.separator}"); print}'`);
    }
  }

  return parts.join(' |\n  ');
}
