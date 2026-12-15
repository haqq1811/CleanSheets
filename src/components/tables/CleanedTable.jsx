import Highlight from './Highlight';

export default function CleanedTable({ items, headers, outputHeaders, hl }) {
  return (
    <table className="w-full text-left border-collapse text-xs">
      <thead className="bg-slate-950/90 sticky top-0 z-10 border-b border-slate-800">
        <tr>
          <th className="py-2.5 px-3 font-mono text-[11px] text-slate-500 w-12">#</th>
          {outputHeaders.map((col) => (
            <th key={col} className="py-2.5 px-3 font-semibold text-emerald-300 whitespace-nowrap">
              {col}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-800/70">
        {items.map((item, idx) => (
          <tr key={item._rowIndex} className="hover:bg-slate-800/40 transition">
            <td className="py-2 px-3 font-mono text-[11px] text-slate-500">{idx + 1}</td>
            {outputHeaders.map((col, cIdx) => {
              const changed = item.changedCols.has(headers[cIdx]);
              return (
                <td
                  key={col}
                  className={`py-2 px-3 font-mono whitespace-nowrap ${
                    changed ? 'bg-emerald-500/15 text-emerald-200 font-medium' : 'text-slate-200'
                  }`}
                >
                  <Highlight text={item.cleanedRow[col] ?? ''} regex={hl} />
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
