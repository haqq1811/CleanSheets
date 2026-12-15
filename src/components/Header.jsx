import { Sparkles, RotateCcw, Download, FileSpreadsheet } from 'lucide-react';
import { APP_NAME } from '../config';

export default function Header({ xlsxReady, onReset, onExportCsv, onExportXlsx }) {
  return (
    <header className="border-b border-slate-800/90 bg-slate-900/80 backdrop-blur sticky top-0 z-20">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center text-slate-950 shadow-lg shadow-emerald-500/15">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white">{APP_NAME}</h1>
              <span className="text-[11px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                100% Serverless
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Live CSV &amp; XLSX preview, capture-group regex, interactive grep / sed / awk, and instant rename &amp; export
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Rules
          </button>
          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition shadow-sm cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export .CSV
          </button>
          <button
            type="button"
            onClick={onExportXlsx}
            disabled={!xlsxReady}
            title={xlsxReady ? 'Export as XLSX' : 'Loading SheetJS...'}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 text-slate-950 transition shadow-sm cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            Export .XLSX
          </button>
        </div>
      </div>
    </header>
  );
}
