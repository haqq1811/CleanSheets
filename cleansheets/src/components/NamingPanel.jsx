import { Edit3, Columns, ArrowRight } from 'lucide-react';
import { Panel, Label, inputCls, ColumnOptions } from './ui';

export default function NamingPanel({
  title,
  outputName,
  onTitle,
  onOutputName,
  headers,
  affix,
  onAffix,
  renames,
  onRename,
  onClearRenames,
}) {
  return (
    <Panel title="2. Live Output Name & Column Renaming" icon={Edit3} iconClass="text-cyan-400">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <Label>Dataset Label</Label>
          <input
            type="text"
            value={title}
            onChange={(e) => onTitle(e.target.value)}
            placeholder="e.g., Q4 Orders"
            className={inputCls('cyan')}
          />
        </div>
        <div>
          <Label>Export File Name (without extension)</Label>
          <input
            type="text"
            value={outputName}
            onChange={(e) => onOutputName(e.target.value)}
            placeholder="cleaned_output"
            className={`${inputCls('emerald')} font-mono text-emerald-300`}
          />
        </div>
      </div>

      <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3 space-y-2">
        <div className="text-[11px] font-medium text-slate-300 flex items-center justify-between">
          <span>Wrap Cell Values (Live Prefix / Suffix)</span>
          <span className="text-[10px] text-slate-500">Applies to non-empty cells</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <select value={affix.column} onChange={(e) => onAffix({ column: e.target.value })} className={inputCls('cyan')}>
            <ColumnOptions headers={headers} allLabel="All Columns" />
          </select>
          <input
            type="text"
            value={affix.prefix}
            onChange={(e) => onAffix({ prefix: e.target.value })}
            placeholder="Prefix (e.g. ID-)"
            className={inputCls('cyan')}
          />
          <input
            type="text"
            value={affix.suffix}
            onChange={(e) => onAffix({ suffix: e.target.value })}
            placeholder="Suffix (e.g. _OK)"
            className={inputCls('cyan')}
          />
        </div>
      </div>

      {headers.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-slate-400 flex items-center gap-1">
              <Columns className="w-3 h-3 text-cyan-400" />
              Rename Columns Live
            </span>
            {Object.keys(renames).length > 0 && (
              <button type="button" onClick={onClearRenames} className="text-[11px] text-cyan-400 hover:underline cursor-pointer">
                Clear renames
              </button>
            )}
          </div>
          <div className="max-h-40 overflow-y-auto pr-1 space-y-1.5">
            {headers.map((h) => (
              <div key={h} className="flex items-center gap-2 text-xs">
                <span
                  className="w-2/5 truncate font-mono text-[11px] text-slate-400 bg-slate-950 border border-slate-800 rounded px-2 py-1"
                  title={h}
                >
                  {h}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                <input
                  type="text"
                  value={renames[h] ?? ''}
                  onChange={(e) => onRename(h, e.target.value)}
                  placeholder={h}
                  className="w-3/5 rounded bg-slate-950 border border-slate-700 px-2.5 py-1 text-xs font-mono text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </Panel>
  );
}
