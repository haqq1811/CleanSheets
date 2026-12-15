import { Hash } from 'lucide-react';
import { Panel } from './ui';
import { DATE_OUTPUT_FORMATS } from '../lib/convert';

// Column names that usually hold identifiers, where leading zeros matter.
const ID_LIKE = /(^|[^a-z])(id|phone|tel|mobile|code|sku|zip|postal|account|acct|ref|no|num|number|nin|bvn)([^a-z]|$)/i;

const selectCls =
  'rounded-lg bg-slate-900 border border-slate-700 px-2 py-1 text-xs text-slate-200 focus:outline-none focus:border-cyan-400';
const orderName = { dmy: 'day/month/year', mdy: 'month/day/year' };

function NumberOptions({ cfg, onChange }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-slate-300">
      <label className="inline-flex items-center gap-1.5 cursor-pointer">
        <input
          type="checkbox"
          checked={cfg.lenient}
          onChange={(e) => onChange({ lenient: e.target.checked })}
          className="rounded accent-cyan-400"
        />
        Ignore currency symbols &amp; thousands separators
      </label>
      <label className="inline-flex items-center gap-1.5">
        Decimal mark
        <select value={cfg.decimalSep} onChange={(e) => onChange({ decimalSep: e.target.value })} className={selectCls}>
          <option value=".">. (1,234.50)</option>
          <option value=",">, (1.234,50)</option>
        </select>
      </label>
      <label className="inline-flex items-center gap-1.5">
        Decimal places
        <input
          type="number"
          min="0"
          max="10"
          value={cfg.decimals}
          onChange={(e) => onChange({ decimals: e.target.value })}
          placeholder="keep"
          className={`${selectCls} w-16`}
        />
      </label>
    </div>
  );
}

function DateOptions({ cfg, onChange }) {
  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-slate-300">
        <label className="inline-flex items-center gap-1.5">
          Input order
          <select value={cfg.order} onChange={(e) => onChange({ order: e.target.value })} className={selectCls}>
            <option value="auto">Auto-detect from column</option>
            <option value="dmy">Day / Month / Year</option>
            <option value="mdy">Month / Day / Year</option>
          </select>
        </label>
        <label className="inline-flex items-center gap-1.5">
          Output format
          <select value={cfg.outputFormat} onChange={(e) => onChange({ outputFormat: e.target.value })} className={selectCls}>
            {Object.entries(DATE_OUTPUT_FORMATS).map(([id, f]) => (
              <option key={id} value={id}>
                {f.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="text-[10px] text-slate-500">Time of day is dropped. Two-digit years 00–69 become 20xx, 70–99 become 19xx.</p>
    </div>
  );
}

function Report({ report, type }) {
  if (!report) return null;
  const { converted, failed, failedExamples, leadingZerosLost, leadingZeroExample, order, orderNote } = report;
  return (
    <div className="space-y-1 text-[11px]">
      <div className="flex flex-wrap gap-x-3">
        <span className="text-emerald-300">{converted} converted</span>
        {failed > 0 && <span className="text-amber-300">{failed} left as text</span>}
      </div>
      {failedExamples.map((f) => (
        <div key={f.value} className="text-amber-200/90 font-mono truncate" title={`${f.value} — ${f.reason}`}>
          “{f.value}” — {f.reason}
        </div>
      ))}
      {leadingZerosLost > 0 && (
        <div className="text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded px-2 py-1">
          {leadingZerosLost} value{leadingZerosLost > 1 ? 's' : ''} lost leading zeros (for example “{leadingZeroExample.from}” became{' '}
          {leadingZeroExample.to}). If this is an ID or phone column, set it back to Text.
        </div>
      )}
      {type === 'date' && order && <div className="text-slate-400">Read as {orderName[order]}.</div>}
      {type === 'date' && orderNote === 'ambiguous' && (
        <div className="text-amber-300">Can’t tell day from month in this column. Choose Day / Month / Year or Month / Day / Year.</div>
      )}
      {type === 'date' && orderNote === 'conflict' && (
        <div className="text-amber-300">This column mixes both orders. Fix the data, or choose one order and the rest will be left as text.</div>
      )}
    </div>
  );
}

function ColumnRow({ header, cfg, report, onSetType, onChange }) {
  const type = cfg ? cfg.type : 'text';
  const idLike = ID_LIKE.test(header);
  return (
    <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-2.5 space-y-2">
      <div className="flex items-center gap-2">
        <span className="flex-1 min-w-0 truncate font-mono text-[11px] text-slate-300" title={header}>
          {header}
        </span>
        {idLike && (
          <span
            className="text-[10px] text-amber-300 bg-amber-500/10 border border-amber-500/30 px-1.5 rounded"
            title="Looks like an ID, phone or code column. Converting it to Number removes leading zeros."
          >
            ID-like
          </span>
        )}
        <select value={type} onChange={(e) => onSetType(header, e.target.value)} className={selectCls}>
          <option value="text">Text (as is)</option>
          <option value="number">Number</option>
          <option value="date">Date</option>
        </select>
      </div>
      {type === 'number' && <NumberOptions cfg={cfg} onChange={(patch) => onChange(header, patch)} />}
      {type === 'date' && <DateOptions cfg={cfg} onChange={(patch) => onChange(header, patch)} />}
      {type !== 'text' && <Report report={report} type={type} />}
    </div>
  );
}

export default function ConvertPanel({ headers, types, report, onSetType, onChange }) {
  const convertedCount = Object.keys(types).length;
  return (
    <Panel
      title="5. Convert Column Types"
      icon={Hash}
      iconClass="text-cyan-400"
      right={<span className="text-[11px] text-slate-400">{convertedCount} converted</span>}
    >
      <p className="text-[11px] text-slate-400">
        Every column stays plain text until you change it here. Each change shows up in the preview, and setting a column back to Text
        undoes it. XLSX export writes converted columns as real numbers and dates; CSV is always text.
      </p>
      {headers.length === 0 ? (
        <p className="text-xs text-slate-500">Load a file to see its columns.</p>
      ) : (
        <div className="max-h-96 overflow-y-auto pr-1 space-y-2">
          {headers.map((h) => (
            <ColumnRow key={h} header={h} cfg={types[h]} report={report[h]} onSetType={onSetType} onChange={onChange} />
          ))}
        </div>
      )}
    </Panel>
  );
}
