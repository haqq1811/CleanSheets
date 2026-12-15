import { ColumnOptions } from '../ui';
import { resolveAwkColumn } from '../../lib/pipeline';

export default function AwkRule({ rule, onChange, headers }) {
  const column = resolveAwkColumn(rule, headers);
  return (
    <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-3 space-y-2.5">
      <div className="flex items-center justify-between">
        <label className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-300 cursor-pointer">
          <input
            type="checkbox"
            checked={rule.enabled}
            onChange={(e) => onChange({ enabled: e.target.checked })}
            className="rounded accent-cyan-400"
          />
          awk — Field &amp; Record Operations
        </label>
        <span className="text-[10px] font-mono text-slate-500">$1..$NF</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <select
          value={rule.mode}
          onChange={(e) => onChange({ mode: e.target.value })}
          className="rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
        >
          <option value="upper_col">toupper() on column</option>
          <option value="lower_col">tolower() on column</option>
          <option value="filter_expr">Filter rows containing text</option>
          <option value="reformat_fields">Merge row fields into column</option>
        </select>

        <select
          value={column}
          onChange={(e) => onChange({ column: e.target.value })}
          className="rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
        >
          <ColumnOptions headers={headers} allLabel={rule.mode === 'filter_expr' ? 'Any column ($0)' : null} />
        </select>
      </div>

      {rule.mode === 'filter_expr' && (
        <input
          type="text"
          value={rule.filterContains}
          onChange={(e) => onChange({ filterContains: e.target.value })}
          placeholder="Keep rows containing substring (case-insensitive)..."
          className="w-full rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
        />
      )}

      {rule.mode === 'reformat_fields' && (
        <input
          type="text"
          value={rule.separator}
          onChange={(e) => onChange({ separator: e.target.value })}
          placeholder="Field separator e.g. | or /"
          className="w-full rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-1.5 text-xs font-mono text-slate-100 focus:outline-none focus:border-cyan-400"
        />
      )}
    </div>
  );
}
