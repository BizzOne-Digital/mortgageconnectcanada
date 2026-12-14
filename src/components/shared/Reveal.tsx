import type { ReactNode } from "react";

/**
 * Scroll-triggered entrance using CSS scroll-driven animations (no JavaScript).
 * Content is always rendered visible; supporting browsers fade it in as it enters the viewport,
 * others simply show it. Respects prefers-reduced-motion via globals.css.
 */
export function Reveal({ children, className = "" }: { children: ReactNode; delay?: number; className?: string; y?: number }) {
  return <div className={`reveal ${className}`}>{children}</div>;
}
