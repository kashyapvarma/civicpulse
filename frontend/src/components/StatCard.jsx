export default function StatCard({ label, value, accent = false }) {
  return (
    <div
      className={`rounded-xl border p-4 sm:p-5 ${
        accent ? "bg-ink text-paper border-ink" : "bg-white border-line"
      }`}
    >
      <div className={`font-display text-3xl sm:text-4xl font-bold ${accent ? "text-amber" : "text-ink"}`}>
        {value}
      </div>
      <div className={`text-sm mt-1 ${accent ? "text-paper/70" : "text-slate"}`}>{label}</div>
    </div>
  );
}
