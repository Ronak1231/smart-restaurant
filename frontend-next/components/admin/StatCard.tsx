export default function StatCard({
  label,
  value,
  accent = "ink",
}: {
  label: string;
  value: string | number;
  accent?: "ink" | "saffron" | "chili" | "sage";
}) {
  const accentClass = {
    ink: "text-ink",
    saffron: "text-saffron",
    chili: "text-chili",
    sage: "text-sage",
  }[accent];

  return (
    <div className="border border-clay/15 rounded-card bg-white/40 px-5 py-4">
      <p className="font-mono text-[11px] uppercase tracking-[0.15em] text-clay/70">
        {label}
      </p>
      <p className={`font-display text-3xl mt-1.5 ${accentClass}`}>{value}</p>
    </div>
  );
}
