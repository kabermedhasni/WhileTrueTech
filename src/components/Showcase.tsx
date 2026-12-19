"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap, reducedMotion, useGSAP } from "@/lib/gsap";
import { Board, Mobile, Security, Store } from "./Screens";

const screens = [
  { name: "Web store", Screen: Store },
  { name: "Mobile app", Screen: Mobile },
  { name: "Security", Screen: Security },
  { name: "Workflow", Screen: Board },
];

export default function Showcase() {
  const root = useRef<HTMLDivElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const [{ active, previous, back }, setView] = useState({ active: 0, previous: -1, back: false });
  const [visible, setVisible] = useState(false);
  const [pill, setPill] = useState({ x: 0, width: 0 });

  const show = (next: number, backwards: boolean) =>
    setView((view) => (next === view.active ? view : { active: next, previous: view.active, back: backwards }));

  // The white pill glides to the selected tab.
  useLayoutEffect(() => {
    const measure = () => {
      const tab = tabs.current!.querySelectorAll("button")[active];
      setPill({ x: tab.offsetLeft, width: tab.offsetWidth });
    };
    const watcher = new ResizeObserver(measure);
    watcher.observe(tabs.current!);
    measure();
    return () => watcher.disconnect();
  }, [active]);

  // Tabs only advance while the screen is actually on view.
  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.3 });
    watcher.observe(root.current!);
    return () => watcher.disconnect();
  }, []);

  useGSAP(
    () => {
      if (reducedMotion()) return;
      // Leaning back, it straightens up as you scroll.
      gsap.fromTo(
        ".screen",
        { rotateX: 24, scale: 0.88, transformPerspective: 1500, transformOrigin: "50% 0%" },
        { rotateX: 0, scale: 1, ease: "none", scrollTrigger: { trigger: ".stage", start: "top 85%", end: "top 15%", scrub: 0.5 } },
      );
    },
    { scope: root },
  );

  return (
    <div ref={root} className={`showcase ${visible ? "" : "is-paused"}`}>
      <div ref={tabs} className="tabs" role="tablist" aria-label="Concept screens">
        <span className="tab-pill" style={{ translate: `${pill.x}px`, width: pill.width }} aria-hidden />
        {screens.map((s, i) => (
          <button key={s.name} type="button" role="tab" aria-selected={active === i} aria-controls="showcase-screen" className="tab" onClick={() => show(i, i < active)}>
            {s.name}
            {active === i && <span className="tab-progress" onAnimationEnd={() => show((i + 1) % screens.length, false)} />}
          </button>
        ))}
      </div>
      <div className="wrap">
        <div className="stage">
          <div className="screen" data-dir={back ? "back" : "next"} id="showcase-screen" role="tabpanel" aria-label={screens[active].name}>
            {screens.map(({ name, Screen }, i) => (
              <div key={name} className="shot" data-state={i === active ? "on" : i === previous ? "off" : "idle"} data-turned={previous >= 0 || undefined} aria-hidden>
                <div className="shot-inner">
                  <Screen />
                </div>
              </div>
            ))}
          </div>
        </div>
        <p className="mt-4 text-center text-sm text-muted">Concept screens we designed to show what is possible, not client work.</p>
      </div>
    </div>
  );
}
