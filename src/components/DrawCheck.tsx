/** Booking confirmation mark: a circle and check drawn in by hand with a
 *  pure-CSS stroke animation on mount (.draw-* classes in globals.css).
 *  Renders complete (static) under prefers-reduced-motion. */
export default function DrawCheck({ size = 76, className = "" }: { size?: number; className?: string }) {
  const circle = "M36 6 a30 30 0 1 1 -0.01 0";
  const tick = "M23 37.5 L32 46.5 L50 27";

  return (
    <svg width={size} height={size} viewBox="0 0 72 72" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d={circle} pathLength={1} className="draw-path draw-circle" />
      <path d={tick} pathLength={1} className="draw-path draw-tick" />
    </svg>
  );
}
