"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { CENTER, CHEVRON, CURSOR, LOOP, VIEWBOX } from "@/lib/logo";

// Only the logo: it draws itself, then flies into the navigation.
// Visible only when the inline script in layout.tsx has set `intro-on` on <html>.
export default function Intro() {
  const root = useRef<HTMLDivElement>(null);
  const skip = useRef<() => void>(() => {});

  useGSAP(
    () => {
      const html = document.documentElement;
      if (!html.classList.contains("intro-on")) return;
      window.clearTimeout((window as { introTimer?: number }).introTimer);

      const q = gsap.utils.selector(root.current!);
      const stroke = root.current!.querySelector<SVGPathElement>(".i-stroke")!;
      const state = { p: 0 };
      const paint = () => {
        stroke.style.strokeDashoffset = String(1 - state.p);
        // The pen starts with no width, so the first round tip grows from nothing.
        stroke.style.strokeWidth = String(112 * Math.min(1, state.p / 0.12));
      };

      // Where the big mark has to land: on top of the small one in the navigation.
      const landing = () => {
        const from = q(".i-fly")[0].getBoundingClientRect();
        const to = document.querySelector("[data-nav-logo] svg")!.getBoundingClientRect();
        return {
          x: to.left + to.width / 2 - (from.left + from.width / 2),
          y: to.top + to.height / 2 - (from.top + from.height / 2),
          scale: to.width / from.width,
        };
      };
      let target = { x: 0, y: 0, scale: 0.1 };

      const tl = gsap.timeline({
        onComplete: () => {
          html.classList.remove("intro-on", "intro-hold");
          sessionStorage.setItem("wtt-intro", "seen");
          if (location.search === "?intro") history.replaceState(null, "", location.pathname);
        },
      });

      tl.set(q(".i-chevron, .i-cursor"), { opacity: 0 })
        .to(state, { p: 1, duration: 1.5, ease: "power2.inOut", onStart: paint, onUpdate: paint }, 0.15)
        .to(q(".i-chevron, .i-cursor"), { opacity: 1, duration: 0.55, ease: "power1.inOut" }, 1.6)
        .call(() => {
          target = landing();
          html.classList.remove("intro-hold");
        }, [], 2.4)
        .to(q(".i-fly"), { x: () => target.x, y: () => target.y, scale: () => target.scale, duration: 0.85, ease: "expo.inOut" }, 2.41)
        .to(q(".i-veil"), { opacity: 0, duration: 0.7, ease: "power2.inOut" }, 2.6);

      skip.current = () => tl.timeScale(6);
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape" || e.key === "Enter") skip.current();
      };
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
    },
    { scope: root },
  );

  return (
    <div ref={root} className="intro" data-lenis-prevent onClick={() => skip.current()} aria-hidden>
      <span className="i-veil" />
      <svg viewBox={VIEWBOX} className="i-fly">
        <mask id="intro-draw" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1080">
          <path className="i-stroke" d={CENTER} pathLength={1} />
        </mask>
        <path d={LOOP} mask="url(#intro-draw)" />
        <path className="i-chevron" d={CHEVRON} />
        <path className="i-cursor" d={CURSOR} />
      </svg>
    </div>
  );
}
