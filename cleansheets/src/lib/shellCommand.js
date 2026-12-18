/** Human-readable sed equivalent of the active sed rule (reference only, not exact). */
export function buildShellCommand({ rules, fileName }) {
  const { sed } = rules;
  const parts = [`cat "${fileName || 'dataset'}.csv"`];
  if (sed.enabled && sed.pattern) {
    parts.push(
      sed.deleteRows
        ? `sed -E '/${sed.pattern}/d'`
        : `sed -E 's/${sed.pattern}/${sed.replacement}/${sed.global ? 'g' : ''}'`
    );
  }
  return parts.join(' |\n  ');
}
