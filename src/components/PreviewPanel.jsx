import { useMemo, useState } from 'react';
import { Diff } from 'lucide-react';
import { MAX_PREVIEW_ROWS } from '../config';
import DiffTable from './tables/DiffTable';
import CleanedTable from './tables/CleanedTable';
import SideBySideTable from './tables/SideBySideTable';

const MODES = [
  ['diff', 'Before → After Diff'],
  ['side-by-side', 'Side-by-Side'],
  ['cleaned', 'Cleaned Only'],
];

export default function PreviewPanel({
  items,
  headers,
  outputHeaders,
  datasetTitle,
  outputName,
  sourceFormat,
  activeSheet,
  grepRule,
  grepRegex,
  onReset,
}) {
  const [mode, setMode] = useState('diff');
  const [highlight, setHighlight] = useState(true);

  const grepActive = grepRule.enabled && Boolean(grepRule.pattern);

  // Global copy of the compiled grep regex, used only for <mark> highlighting.
  const hl = useMemo(() => {
    if (!highlight || !grepActive || !grepRegex) return null;
    const flags = grepRegex.flags.includes('g') ? grepRegex.flags : `${grepRegex.flags}g`;
    return new RegExp(grepRegex.source, flags);
  }, [highlight, grepActive, grepRegex]);

  const visible = items.length > MAX_PREVIEW_ROWS ? items.slice(0, MAX_PREVIEW_ROWS) : items;
  const tableProps = { items: visible, headers, outputHeaders, hl };

  return (
    <div className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden shadow-sm">
      <div className="p-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <Diff className="w-4 h-4 text-emerald-400" />
              Live Preview — {datasetTitle}
            </h2>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-cyan-300 border border-slate-700">
              {outputName || 'cleaned_data'}.{sourceFormat === 'xlsx' ? 'xlsx/csv' : 'csv'}
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Updates live on every keystroke, regex preset, grep filter, or column rename.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="inline-flex rounded-lg bg-slate-950 p-1 border border-slate-800">
            {MODES.map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setMode(id)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition cursor-pointer ${
                  mode === id ? 'bg-emerald-500 text-slate-950 font-semibold' : 'text-slate-400 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {grepActive && (
            <label className="inline-flex items-center gap-1.5 text-xs text-amber-300 bg-amber-500/10 border border-amber-500/30 px-2.5 py-1 rounded-lg cursor-pointer">
              <input
                type="checkbox"
                checked={highlight}
                onChange={(e) => setHighlight(e.target.checked)}
                className="rounded accent-amber-400"
              />
              Highlight grep
            </label>
          )}
        </div>
      </div>

      <div className="overflow-x-auto max-h-[540px]">
        {items.length === 0 ? (
          <div className="p-10 text-center text-slate-400 text-sm">
            No rows match your current filter rules. Try toggling off a filter or clicking{' '}
            <button type="button" onClick={onReset} className="text-emerald-400 underline cursor-pointer">
              Reset Rules
            </button>
            .
          </div>
        ) : mode === 'cleaned' ? (
          <CleanedTable {...tableProps} />
        ) : mode === 'side-by-side' ? (
          <SideBySideTable {...tableProps} activeSheet={activeSheet} outputName={outputName} />
        ) : (
          <DiffTable {...tableProps} />
        )}
      </div>

      {items.length > MAX_PREVIEW_ROWS && (
        <div className="px-4 py-2 border-t border-slate-800 text-[11px] text-slate-400">
          Showing the first {MAX_PREVIEW_ROWS} of {items.length} rows. Export includes all {items.length}.
        </div>
      )}
    </div>
  );
}
