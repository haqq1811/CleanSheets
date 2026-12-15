import { useState } from 'react';
import { Copy, Check } from 'lucide-react';

export default function ShellPreview({ command }) {
  const [copied, setCopied] = useState(false);

  function copy() {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(command).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  }

  return (
    <div className="rounded-xl bg-slate-950 border border-slate-800 p-3">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[11px] font-mono text-slate-400">Equivalent Unix Pipeline Reference</span>
        <button type="button" onClick={copy} className="inline-flex items-center gap-1 text-[11px] text-slate-300 hover:text-white cursor-pointer">
          {copied ? (
            <>
              <Check className="w-3 h-3 text-emerald-400" />
              Copied
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              Copy
            </>
          )}
        </button>
      </div>
      <pre className="text-[11px] font-mono text-emerald-300/90 overflow-x-auto whitespace-pre-wrap leading-relaxed">{command}</pre>
    </div>
  );
}
