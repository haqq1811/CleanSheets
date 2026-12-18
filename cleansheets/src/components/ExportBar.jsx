import { Download, FileSpreadsheet } from 'lucide-react';

export default function ExportBar({ rowCount, xlsxReady, note, onExportCsv, onExportXlsx }) {
  return (
    <footer className="border-t border-slate-800/90 bg-slate-900/80">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center gap-3">
        <span className="text-xs text-slate-400 mr-auto">
          Ready to export {rowCount} row{rowCount === 1 ? '' : 's'}
        </span>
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
      {note && (
        <div
          className={`max-w-[1600px] mx-auto px-4 sm:px-6 pb-3 text-xs ${
            note.type === 'error' ? 'text-rose-300' : 'text-emerald-300'
          }`}
        >
          {note.message}
        </div>
      )}
    </footer>
  );
}
