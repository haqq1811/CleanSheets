import { Search } from 'lucide-react';

export default function GrepRule({ rule, onChange, error }) {
  return (
    <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-3 space-y-2.5">
      <div className="flex items-center justify-between">
        <label className="inline-flex items-center gap-2 text-xs font-semibold text-amber-300 cursor-pointer">
          <input
            type="checkbox"
            checked={rule.enabled}
            onChange={(e) => onChange({ enabled: e.target.checked })}
            className="rounded accent-amber-400"
          />
          <Search className="w-3.5 h-3.5" />
          grep — Filter / Highlight Rows
        </label>
        <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={rule.invert}
            onChange={(e) => onChange({ invert: e.target.checked })}
            className="rounded accent-amber-400"
          />
          -v (invert match)
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <input
          type="text"
          value={rule.pattern}
          onChange={(e) => onChange({ pattern: e.target.value, ...(!rule.enabled && e.target.value ? { enabled: true } : {}) })}
          placeholder="Search pattern (e.g. PAID|pending)"
          className="sm:col-span-2 rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-1.5 text-xs font-mono text-slate-100 focus:outline-none focus:border-amber-400"
        />
        <label className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-1.5 text-xs text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={rule.ignoreCase}
            onChange={(e) => onChange({ ignoreCase: e.target.checked })}
            className="rounded accent-amber-400"
          />
          -i case-insensitive
        </label>
      </div>
      {error && <p className="text-[11px] text-rose-400 font-mono">{error}</p>}
    </div>
  );
}
