import { cn } from "@/lib/cn";

const bars = [100, 62, 38, 24, 16, 11, 8, 6, 5, 4];

/** Purely illustrative picture of "a few high-value ideas first". It does not represent measured data. */
export function ParetoDiagram({ className, onDark }: { className?: string; onDark?: boolean }) {
  const barWidth = 24;
  const gap = 8;
  const width = bars.length * (barWidth + gap);
  return (
    <figure className={cn("w-full", className)}>
      <svg viewBox={`0 0 ${width} 150`} role="img" aria-label="Illustration: a few high-value ideas, highlighted in blue, are learned first; many smaller topics follow." className="w-full">
        {bars.map((h, i) => {
          const x = i * (barWidth + gap);
          const height = (h / 100) * 128;
          const core = i < 2;
          return (
            <rect
              key={i}
              x={x}
              y={136 - height}
              width={barWidth}
              height={height}
              rx={3}
              fill={core ? "#1877F2" : onDark ? "#3C5A8A" : "#C9D6E8"}
            />
          );
        })}
        <path
          d={`M ${barWidth / 2} ${136 - 128} C ${width * 0.3} ${136 - 115}, ${width * 0.45} ${136 - 120}, ${width - barWidth / 2} ${136 - 118}`}
          fill="none"
          stroke={onDark ? "#9EC5FF" : "#102A50"}
          strokeWidth={1.6}
          strokeDasharray="3 4"
        />
        <line x1="0" x2={width} y1="136.5" y2="136.5" stroke={onDark ? "#3C5A8A" : "#C9D6E8"} />
      </svg>
      <figcaption className={cn("mt-3 text-xs", onDark ? "text-blue-200" : "text-ink-soft")}>
        Illustration of the learning philosophy only. It is not measured data.
      </figcaption>
    </figure>
  );
}
