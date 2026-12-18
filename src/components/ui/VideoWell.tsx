import Image from "next/image";

export interface Box {
  x: number; y: number; w: number; h: number; label: string;
}

/**
 * A camera frame. Square corners like a real monitor wall; lime only for what the AI sees.
 * Points and boxes are fractions of the frame (0 to 1), as the backend stores them.
 */
export function VideoWell({
  src, alt, name, sourceRef, time, live = true, label, boxes = [], zone, zoneAlert = false, priority = false, sizes = "(min-width: 1024px) 50vw, 100vw", compact = false,
}: {
  src: string;
  alt: string;
  name: string;
  sourceRef?: string;
  time?: string;
  live?: boolean;
  /** Replaces the LIVE / OFFLINE tag, e.g. "SNAPSHOT" or "BLOCKED". */
  label?: string;
  boxes?: Box[];
  zone?: [number, number][];
  zoneAlert?: boolean;
  priority?: boolean;
  sizes?: string;
  compact?: boolean;
}) {
  return (
    <figure className="relative aspect-video overflow-hidden bg-night text-white">
      <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden>
        {zone && (
          <polygon
            points={zone.map(([x, y]) => `${x * 100},${y * 100}`).join(" ")}
            fill={zoneAlert ? "rgba(210,58,50,0.28)" : "rgba(200,240,60,0.14)"}
            stroke={zoneAlert ? "#d23a32" : "#c8f03c"}
            strokeWidth={0.4}
            vectorEffect="non-scaling-stroke"
          />
        )}
        {boxes.map((b, i) => (
          <rect key={i} x={b.x * 100} y={b.y * 100} width={b.w * 100} height={b.h * 100}
            fill="none" stroke="#c8f03c" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
      {boxes.map((b, i) => (
        <span key={i} className="absolute -translate-y-full bg-signal px-1 font-mono text-[11px] leading-4 text-signal-ink"
          style={{ left: `${b.x * 100}%`, top: `${b.y * 100}%` }}>
          {b.label}
        </span>
      ))}
      <figcaption className={`absolute inset-x-0 top-0 flex items-start justify-between bg-linear-to-b from-night/70 to-transparent ${compact ? "p-2" : "p-3"}`}>
        <span className="flex items-center gap-2 text-sm font-medium">
          {label ? (
            <span className="bg-white/20 px-1.5 font-mono text-[11px] leading-4">{label}</span>
          ) : live ? (
            <span className="inline-flex items-center gap-1 bg-[#c0322b] px-1.5 font-mono text-[11px] leading-4 tracking-wide">
              <span className="size-1.5 rounded-full bg-white" aria-hidden /> LIVE
            </span>
          ) : (
            <span className="bg-white/20 px-1.5 font-mono text-[11px] leading-4">OFFLINE</span>
          )}
          {name}
        </span>
        {time && <span className="font-mono text-xs text-white/85">{time}</span>}
      </figcaption>
      {sourceRef && !compact && (
        <span className="absolute right-3 bottom-2 font-mono text-[11px] text-white/90">{sourceRef}</span>
      )}
    </figure>
  );
}

/** Detection boxes for the demo walkway photo. */
export const WALKWAY_BOXES: Box[] = [
  { x: 0.615, y: 0.41, w: 0.115, h: 0.55, label: "person 88%" },
  { x: 0.236, y: 0.385, w: 0.033, h: 0.1, label: "person 47%" },
];
