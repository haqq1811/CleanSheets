import Highlight from './Highlight';

export default function DiffTable({ items, headers, outputHeaders, hl }) {
  return (
    <table className="w-full text-left border-collapse text-xs">
      <thead className="bg-slate-950/90 sticky top-0 z-10 border-b border-slate-800">
        <tr>
          <th className="py-2.5 px-3 font-mono text-[11px] text-slate-500 w-12">Row</th>
          {outputHeaders.map((col, idx) => {
            const rawCol = headers[idx];
            return (
              <th key={col} className="py-2.5 px-3 font-semibold text-slate-200 whitespace-nowrap">
                <div className="flex items-center gap-1.5">
                  <span>{col}</span>
                  {rawCol !== col && (
                    <span className="text-[10px] font-mono text-cyan-300 bg-cyan-500/15 px-1.5 rounded">was {rawCol}</span>
                  )}
                </div>
              </th>
            );
          })}
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-800/70">
        {items.map((item) => (
          <tr key={item._rowIndex} className="hover:bg-slate-800/35 transition align-top">
            <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500">{item._rowIndex + 1}</td>
            {outputHeaders.map((col, cIdx) => {
              const before = String(item.rawRow[headers[cIdx]] ?? '');
              const after = String(item.cleanedRow[col] ?? '');
              return (
                <td key={col} className="py-2 px-3 font-mono whitespace-nowrap">
                  {before !== after ? (
                    <div className="space-y-1">
                      <div className="text-[11px] line-through text-rose-400/80 bg-rose-500/10 px-1.5 py-0.5 rounded">
                        {before || '(empty)'}
                      </div>
                      <div className="text-xs text-emerald-200 bg-emerald-500/15 border border-emerald-500/25 px-1.5 py-0.5 rounded font-medium">
                        {after ? <Highlight text={after} regex={hl} /> : '(empty)'}
                      </div>
                    </div>
                  ) : (
                    <span className="text-slate-300">
                      <Highlight text={after} regex={hl} />
                    </span>
                  )}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
