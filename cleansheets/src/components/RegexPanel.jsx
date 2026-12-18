import { Replace } from 'lucide-react';
import { Panel, Label, inputCls, ColumnOptions } from './ui';
import { REGEX_PRESETS } from '../data/regexPresets';

export default function RegexPanel({ rule, onChange, headers, error }) {
  return (
    <Panel
      title="3. Regex Rule Builder"
      icon={Replace}
      right={
        <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={rule.enabled}
            onChange={(e) => onChange({ enabled: e.target.checked })}
            className="rounded accent-emerald-400"
          />
          Active
        </label>
      }
    >
      <div>
        <div className="text-[11px] text-slate-400 mb-1.5">One-click regex presets:</div>
        <div className="flex flex-wrap gap-1.5">
          {REGEX_PRESETS.map((p) => (
            <button
              key={p.name}
              type="button"
              title={p.desc}
              onClick={() => onChange({ enabled: true, pattern: p.pattern, replacement: p.replacement, flags: p.flags })}
              className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-slate-800/90 hover:bg-emerald-500/20 hover:text-emerald-200 hover:border-emerald-500/40 text-slate-300 border border-slate-700 transition cursor-pointer"
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <div className="sm:col-span-2">
          <Label>Regex Pattern</Label>
          <input
            type="text"
            value={rule.pattern}
            onChange={(e) => onChange({ pattern: e.target.value })}
            placeholder="e.g. \s+ or ^.*?(\d+).*$"
            className={`${inputCls()} font-mono text-emerald-300`}
          />
        </div>
        <div>
          <Label>Flags (g, i, m)</Label>
          <input
            type="text"
            value={rule.flags}
            onChange={(e) => onChange({ flags: e.target.value })}
            placeholder="gi"
            className={`${inputCls()} font-mono text-amber-300`}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div>
          <Label>Replacement ($1, $2 supported)</Label>
          <input
            type="text"
            value={rule.replacement}
            onChange={(e) => onChange({ replacement: e.target.value })}
            placeholder="Replacement text or $1"
            className={`${inputCls()} font-mono`}
          />
        </div>
        <div>
          <Label>Target Column</Label>
          <select value={rule.targetCol} onChange={(e) => onChange({ targetCol: e.target.value })} className={inputCls()}>
            <ColumnOptions headers={headers} allLabel="All Columns" />
          </select>
        </div>
      </div>

      {error && (
        <p className="text-xs text-rose-400 font-mono bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2">
          Regex error: {error}
        </p>
      )}
    </Panel>
  );
}
