import { AlertTriangle, CheckCircle2 } from 'lucide-react';

export default function StatusBanner({ banner, libError, onDismiss }) {
  if (!banner && !libError) return null;
  return (
    <div className="max-w-[1600px] w-full mx-auto px-4 sm:px-6 pt-3 space-y-2">
      {libError && (
        <div className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs">
          <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400" />
          {libError}
        </div>
      )}
      {banner && (
        <div
          className={`flex items-center justify-between gap-2 px-3.5 py-2 rounded-lg text-xs border ${
            banner.type === 'error'
              ? 'bg-rose-500/10 border-rose-500/30 text-rose-200'
              : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
          }`}
        >
          <span className="flex items-center gap-2">
            {banner.type === 'error' ? (
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            )}
            {banner.message}
          </span>
          <button type="button" onClick={onDismiss} className="text-slate-400 hover:text-white text-xs px-1 cursor-pointer">
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
