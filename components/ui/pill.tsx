type PillVariant = "idle" | "rec" | "play" | "proc";

interface PillProps {
  variant: PillVariant;
  text: string;
  showDot?: boolean;
  dotBlink?: boolean;
}

const variantStyles: Record<PillVariant, string> = {
  idle: "bg-[var(--bg4)] text-[var(--text3)]",
  rec: "bg-[var(--red-bg)] text-[var(--red)] border border-[var(--red)]/25",
  play: "bg-[var(--green-bg)] text-[var(--green)] border border-[var(--green)]/25",
  proc: "bg-[var(--amber-bg)] text-[var(--amber)] border border-[var(--amber)]/25",
};

export function Pill({ variant, text, showDot, dotBlink }: PillProps) {
  return (
    <div className={`
      inline-flex items-center gap-1.5 
      font-mono text-[11px] font-medium
      px-2.5 py-1 rounded-full
      ${variantStyles[variant]}
    `}>
      {showDot && (
        <div className={`w-1.5 h-1.5 rounded-full bg-current ${dotBlink ? "animate-blink" : ""}`} />
      )}
      <span>{text}</span>
    </div>
  );
}
