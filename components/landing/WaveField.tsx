/**
 * Decorative flowing-line background (Swish-inspired), drawn in the brand teal.
 * Pure SVG + CSS, no JS: each strand is a smooth wave that drifts slowly.
 */
const STRANDS = 26;
const WIDTH = 2400;
const HEIGHT = 900;

function strandPath(i: number) {
  const baseY = 120 + i * 24;
  const amp = 90 + (i % 5) * 18;
  const phase = i * 0.32;
  const points: string[] = [];
  for (let x = 0; x <= WIDTH; x += 60) {
    const t = (x / WIDTH) * Math.PI * 2;
    const y =
      baseY +
      Math.sin(t * 1.5 + phase) * amp +
      Math.sin(t * 0.7 - phase * 1.7) * amp * 0.6;
    points.push(`${x === 0 ? "M" : "L"}${x},${y.toFixed(1)}`);
  }
  return points.join(" ");
}

const PATHS = Array.from({ length: STRANDS }, (_, i) => strandPath(i));

export default function WaveField({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      style={{
        maskImage:
          "radial-gradient(ellipse 80% 70% at 50% 45%, #000 30%, transparent 85%)",
        WebkitMaskImage:
          "radial-gradient(ellipse 80% 70% at 50% 45%, #000 30%, transparent 85%)",
      }}
    >
      <svg
        className="wavefield absolute left-0 top-0 h-full"
        style={{ width: "200%" }}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="wf-stroke" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="var(--wave-stroke)" stopOpacity="0.2" />
            <stop offset="50%" stopColor="var(--wave-stroke)" stopOpacity="1" />
            <stop offset="100%" stopColor="var(--wave-stroke)" stopOpacity="0.2" />
          </linearGradient>
        </defs>
        {PATHS.map((d, i) => (
          <path
            key={i}
            className="wavefield-strand"
            style={{
              animationDuration: `${7 + (i % 5) * 1.6}s`,
              animationDelay: `${-(i * 0.45).toFixed(2)}s`,
            }}
            d={d}
            fill="none"
            stroke="url(#wf-stroke)"
            strokeWidth={i % 4 === 0 ? 1.4 : 0.8}
            opacity={0.25 + ((i * 37) % 60) / 100}
          />
        ))}
      </svg>
      <style>{`
        @keyframes wavefield-drift {
          from { transform: translateX(0); }
          to { transform: translateX(-25%); }
        }
        @keyframes wavefield-bob {
          0%, 100% { transform: translateY(-28px); }
          50% { transform: translateY(28px); }
        }
        .wavefield { animation: wavefield-drift 60s ease-in-out infinite alternate; }
        .wavefield-strand {
          animation-name: wavefield-bob;
          animation-timing-function: ease-in-out;
          animation-iteration-count: infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .wavefield, .wavefield-strand { animation: none; }
        }
      `}</style>
    </div>
  );
}
