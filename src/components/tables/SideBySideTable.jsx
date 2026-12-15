import Highlight from './Highlight';

export default function SideBySideTable({ items, headers, outputHeaders, hl, activeSheet, outputName }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-800">
      <div>
        <div className="px-3 py-2 bg-slate-950/90 border-b border-slate-800 text-[11px] font-semibold uppercase tracking-wider text-rose-300">
          Raw Input ({activeSheet})
        </div>
        <table className="w-full text-left border-collapse text-xs">
          <thead className="bg-slate-950/60 border-b border-slate-800">
            <tr>
              {headers.map((h) => (
                <th key={h} className="py-2 px-2.5 font-medium text-slate-400 whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {items.map((item) => (
              <tr key={item._rowIndex} className="hover:bg-slate-800/30">
                {headers.map((h) => (
                  <td key={h} className="py-2 px-2.5 font-mono text-slate-400 whitespace-nowrap">
                    {item.rawRow[h] ?? ''}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div>
        <div className="px-3 py-2 bg-slate-950/90 border-b border-slate-800 text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
          Cleaned Output ({outputName || 'cleaned_data'})
        </div>
        <table className="w-full text-left border-collapse text-xs">
          <thead className="bg-slate-950/60 border-b border-slate-800">
            <tr>
              {outputHeaders.map((h) => (
                <th key={h} className="py-2 px-2.5 font-medium text-emerald-300 whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {items.map((item) => (
              <tr key={item._rowIndex} className="hover:bg-slate-800/30">
                {outputHeaders.map((h, cIdx) => (
                  <td
                    key={h}
                    className={`py-2 px-2.5 font-mono whitespace-nowrap ${
                      item.changedCols.has(headers[cIdx]) ? 'bg-emerald-500/15 text-emerald-200' : 'text-slate-200'
                    }`}
                  >
                    <Highlight text={item.cleanedRow[h] ?? ''} regex={hl} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
