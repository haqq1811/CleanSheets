/** Wraps every match of a (global) regex in <mark>. Renders plain text when regex is null. */
export default function Highlight({ text, regex }) {
  const str = String(text ?? '');
  if (!regex) return str;

  const parts = [];
  let last = 0;
  let guard = 0;
  for (const m of str.matchAll(regex)) {
    if (guard++ >= 100) break;
    if (m[0].length === 0) continue;
    if (m.index > last) parts.push(str.slice(last, m.index));
    parts.push(
      <mark key={`${m.index}-${guard}`} className="bg-amber-300/90 text-slate-950 px-0.5 rounded font-medium">
        {m[0]}
      </mark>
    );
    last = m.index + m[0].length;
  }
  if (last < str.length) parts.push(str.slice(last));
  return parts.length > 0 ? <>{parts}</> : str;
}
