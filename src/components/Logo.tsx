import { useId } from "react";
import { CENTER, CHEVRON, CURSOR, LOOP, VIEWBOX } from "@/lib/logo";

// Put `logo-trigger` on a parent: hover or keyboard focus runs a light around the loop.
export default function Logo({ className = "" }: { className?: string }) {
  const clip = useId();
  return (
    <svg viewBox={VIEWBOX} className={`logo ${className}`} aria-hidden>
      <clipPath id={clip}>
        <path d={LOOP} />
      </clipPath>
      <path d={LOOP} />
      <g clipPath={`url(#${clip})`}>
        <path className="logo-run" d={CENTER} pathLength={100} />
      </g>
      <path className="logo-chevron" d={CHEVRON} />
      <path className="logo-cursor" d={CURSOR} />
    </svg>
  );
}
