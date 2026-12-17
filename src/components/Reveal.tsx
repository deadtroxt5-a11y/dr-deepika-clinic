import type { ReactNode } from "react";

/** Neutral by design: the redesign allows only the specified motion moments,
 *  so this renders children in a plain div (same API as before). */
export default function Reveal({ children, className = "" }: { children: ReactNode; className?: string; delay?: number }) {
  return <div className={className}>{children}</div>;
}
