"use client";

import { useEffect, useRef } from "react";
import { gsap, reducedMotion } from "@/lib/gsap";

// A white dot that trails the mouse across the whole site and stretches when the mouse is fast.
// Only for devices with a real mouse; phones and tablets never get it.
export default function Follower() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const dot = ref.current!;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches || reducedMotion()) return;
    const target = { x: 0, y: 0 };
    const at = { x: 0, y: 0 };
    let shown = false;
    let angle = 0;
    let stretch = 0;

    const tick = (_time: number, delta: number) => {
      // The same trailing feel at any frame rate.
      const ease = 1 - Math.pow(0.8, delta / 16.7);
      const dx = (target.x - at.x) * ease;
      const dy = (target.y - at.y) * ease;
      at.x += dx;
      at.y += dy;
      const speed = Math.hypot(dx, dy) / delta; // pixels per millisecond
      if (speed > 0.05) angle = Math.atan2(dy, dx);
      stretch += (Math.min(speed / 3, 1.4) - stretch) * 0.35;
      dot.style.transform = `translate(${at.x}px, ${at.y}px) rotate(${angle}rad) scale(${1 + stretch}, ${1 - stretch * 0.4})`;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      target.x = e.clientX;
      target.y = e.clientY;
      // Appear under the pointer, not by flying in from the corner.
      if (!shown) Object.assign(at, target);
      shown = true;
      dot.classList.add("on");
      // Anything showing the pointer cursor counts as clickable.
      dot.classList.toggle("over", getComputedStyle(e.target as Element).cursor === "pointer");
    };
    const hide = () => {
      shown = false;
      dot.classList.remove("on");
    };
    gsap.ticker.add(tick);
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", hide);
    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", hide);
    };
  }, []);

  return (
    <span ref={ref} className="follower" aria-hidden>
      <i />
    </span>
  );
}
