import { useRef, useState } from 'react';
import { Upload, FileSpreadsheet, FileText, Layers } from 'lucide-react';
import { Panel, Label, inputCls } from './ui';
import { SAMPLE_DATASETS } from '../data/samples';

export default function SourcePanel({
  xlsxReady,
  sheets,
  sheetNames,
  activeSheet,
  delimiter,
  onFile,
  onSample,
  onSheetSwitch,
  onDelimiter,
  canAutoDetect,
  onAutoDetect,
}) {
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  return (
    <Panel
      title="1. Data Source & Sample Datasets"
      icon={Upload}
      right={<span className="text-[11px] text-slate-400">{xlsxReady ? 'XLSX + CSV Ready' : 'Loading XLSX...'}</span>}
    >
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          const dropped = e.dataTransfer.files?.[0];
          if (dropped) onFile(dropped);
        }}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition ${
          isDragging ? 'border-emerald-400 bg-emerald-500/10' : 'border-slate-700 hover:border-slate-500 bg-slate-950/60'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,.tsv,.txt,.xlsx,.xls"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onFile(file);
            e.target.value = '';
          }}
        />
        <p className="text-xs sm:text-sm font-medium text-slate-200">
          Drop a <span className="text-emerald-300 font-mono">.csv</span>,{' '}
          <span className="text-emerald-300 font-mono">.tsv</span>, or{' '}
          <span className="text-cyan-300 font-mono">.xlsx</span> file here, or click to browse
        </p>
        <p className="text-[11px] text-slate-400 mt-1">Processed locally in your browser memory—nothing leaves your device.</p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] text-slate-400">Try sample:</span>
        {Object.values(SAMPLE_DATASETS).map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => onSample(s.id)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition cursor-pointer"
          >
            {s.fileType === 'xlsx' ? (
              <FileSpreadsheet className="w-3.5 h-3.5 text-cyan-400" />
            ) : (
              <FileText className="w-3.5 h-3.5 text-emerald-400" />
            )}
            {s.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
        <div>
          <Label>
            <span className="inline-flex items-center gap-1">
              <Layers className="w-3 h-3 text-cyan-400" />
              Active Sheet ({sheetNames.length})
            </span>
          </Label>
          <select value={activeSheet} onChange={(e) => onSheetSwitch(e.target.value)} className={inputCls()}>
            {sheetNames.map((name) => (
              <option key={name} value={name}>
                {name} ({sheets[name]?.rows?.length || 0} rows)
              </option>
            ))}
          </select>
        </div>

        <div>
          <Label>CSV Delimiter</Label>
          <div className="flex gap-1.5">
            <select value={delimiter} onChange={(e) => onDelimiter(e.target.value)} className={`${inputCls()} min-w-0`}>
              <option value=",">Comma (,)</option>
              <option value=";">Semicolon (;)</option>
              <option value={'\t'}>Tab (\t)</option>
              <option value="|">Pipe (|)</option>
            </select>
            <button
              type="button"
              onClick={onAutoDetect}
              disabled={!canAutoDetect}
              title="Re-detect the delimiter from the uploaded file"
              className="shrink-0 px-2.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 border border-slate-700 transition cursor-pointer"
            >
              Auto
            </button>
          </div>
        </div>
      </div>
    </Panel>
  );
}
