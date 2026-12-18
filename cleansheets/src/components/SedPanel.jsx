import { Terminal } from 'lucide-react';
import { Panel, ColumnOptions } from './ui';
import ShellPreview from './ShellPreview';

export default function SedPanel({ rule, onChange, headers, error, shellCommand }) {
  return (
    <Panel
      title="4. sed — Substitute / Delete Rows"
      icon={Terminal}
      iconClass="text-amber-400"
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
      <div className="flex items-center gap-4 text-[11px] text-slate-300">
        <label className="inline-flex items-center gap-1 cursor-pointer">
          <input
            type="checkbox"
            checked={rule.global}
            onChange={(e) => onChange({ global: e.target.checked })}
            className="rounded accent-emerald-400"
          />
          /g global
        </label>
        <label className="inline-flex items-center gap-1 cursor-pointer">
          <input
            type="checkbox"
            checked={rule.deleteRows}
            onChange={(e) => onChange({ deleteRows: e.target.checked })}
            className="rounded accent-rose-400"
          />
          /d delete matching rows
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <input
          type="text"
          value={rule.pattern}
          onChange={(e) => onChange({ pattern: e.target.value })}
          placeholder="sed pattern"
          className="rounded-lg bg-slate-950 border border-slate-700 px-2.5 py-1.5 text-xs font-mono text-emerald-200 focus:outline-none focus:border-emerald-400"
        />
        <input
          type="text"
          value={rule.replacement}
          onChange={(e) => onChange({ replacement: e.target.value })}
          disabled={rule.deleteRows}
          placeholder={rule.deleteRows ? '(row deleted)' : 'replacement'}
          className="rounded-lg bg-slate-950 border border-slate-700 px-2.5 py-1.5 text-xs font-mono text-slate-100 disabled:opacity-40 focus:outline-none focus:border-emerald-400"
        />
        <select
          value={rule.targetCol}
          onChange={(e) => onChange({ targetCol: e.target.value })}
          className="rounded-lg bg-slate-950 border border-slate-700 px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-400"
        >
          <ColumnOptions headers={headers} allLabel="All fields" />
        </select>
      </div>
      {error && <p className="text-[11px] text-rose-400 font-mono">{error}</p>}

      <ShellPreview command={shellCommand} />
    </Panel>
  );
}
