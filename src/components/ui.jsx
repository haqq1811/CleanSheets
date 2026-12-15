// Tiny shared primitives. Class names are written out in full so Tailwind can see them.
const FOCUS = {
  emerald: 'focus:border-emerald-400',
  cyan: 'focus:border-cyan-400',
  amber: 'focus:border-amber-400',
};

export const inputCls = (accent = 'emerald') =>
  `w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-1.5 text-xs text-slate-100 focus:outline-none ${FOCUS[accent]}`;

export function Panel({ title, icon: Icon, iconClass = 'text-emerald-400', right, children }) {
  return (
    <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 space-y-3.5 shadow-sm">
      {(title || right) && (
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
            {Icon && <Icon className={`w-4 h-4 ${iconClass}`} />}
            {title}
          </h2>
          {right}
        </div>
      )}
      {children}
    </div>
  );
}

export function Label({ children }) {
  return <label className="block text-[11px] font-medium text-slate-400 mb-1">{children}</label>;
}

export function ColumnOptions({ headers, allLabel }) {
  return (
    <>
      {allLabel && <option value="__ALL__">{allLabel}</option>}
      {headers.map((h) => (
        <option key={h} value={h}>
          {h}
        </option>
      ))}
    </>
  );
}
