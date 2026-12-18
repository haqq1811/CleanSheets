import { Eye } from 'lucide-react';
import { RAW_PREVIEW_CHARS } from '../config';

export default function RawSourceViewer({ sheetName, text }) {
  const truncated = text.length > RAW_PREVIEW_CHARS;
  return (
    <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 space-y-2.5">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
          <Eye className="w-3.5 h-3.5 text-cyan-400" />
          Raw Source Text Buffer ({sheetName})
        </h3>
        <span className="text-[11px] text-slate-500">
          {truncated ? `First ${RAW_PREVIEW_CHARS.toLocaleString()} characters` : 'Read-only snapshot of active sheet'}
        </span>
      </div>
      <textarea
        readOnly
        rows={5}
        value={truncated ? text.slice(0, RAW_PREVIEW_CHARS) : text}
        className="w-full rounded-xl bg-slate-950 border border-slate-800 p-3 font-mono text-[11px] text-slate-400 focus:outline-none"
      />
    </div>
  );
}
