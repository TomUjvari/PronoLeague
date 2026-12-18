const ITEMS = [
  { value: "3", label: "Score exact" },
  { value: "1", label: "Bonne issue" },
  { value: "0", label: "Mauvaise issue" },
];

/** The 3 / 1 / 0 barème as three printed tiles. */
export function ScoreScale({ className = "" }: { className?: string }) {
  return (
    <div className={`grid grid-cols-3 gap-2 ${className}`}>
      {ITEMS.map((item) => (
        <div
          key={item.value}
          className="rounded-[7px] border-[1.5px] border-ink bg-paper px-3 pb-2 pt-2"
        >
          <span className="block font-display text-[1.65rem] leading-none text-blue">{item.value}</span>
          <span className="mt-1 block text-[0.6875rem] font-bold uppercase tracking-[0.04em] text-muted">
            {item.label}
          </span>
        </div>
      ))}
    </div>
  );
}
