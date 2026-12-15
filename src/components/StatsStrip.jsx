export default function StatsStrip({ stats }) {
  const filtered = stats.grepFilteredOutCount + stats.awkFilteredOutCount + stats.sedDeletedRowsCount;
  const cards = [
    ['Input Rows', stats.totalInputRows, 'text-white'],
    ['Output Rows', stats.outputRows, 'text-emerald-400'],
    ['Cells Transformed', stats.transformedCellsCount, 'text-cyan-400'],
    ['Rows Filtered/Deleted', filtered, 'text-amber-400'],
  ];
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {cards.map(([label, value, color]) => (
        <div key={label} className="rounded-xl bg-slate-900 border border-slate-800 p-3">
          <div className="text-[11px] text-slate-400">{label}</div>
          <div className={`text-xl font-bold mt-0.5 ${color}`}>{value}</div>
        </div>
      ))}
    </div>
  );
}
