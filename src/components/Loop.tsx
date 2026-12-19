"use client";

import { useRef, useState } from "react";
import { gsap, reducedMotion, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { CENTER, VIEWBOX } from "@/lib/logo";

// `at` is the fraction of the path where each station sits; `x`/`y` its point on CENTER.
const steps = [
  { name: "Listen", call: "listen()", text: "You describe the problem in plain words. We ask until we both see the same thing.", x: 176, y: 540, lx: 228, ly: 552, at: 0.22 },
  { name: "Plan", call: "plan()", text: "We propose a first step: what it includes and what can wait.", x: 500, y: 497, lx: 385, ly: 560, at: 0.47 },
  { name: "Build", call: "build()", text: "We work in small pieces you can see and try, so changes come early.", x: 906, y: 535, lx: 800, ly: 548, at: 0.77 },
  { name: "Check", call: "check()", text: "We test against the original problem. Not solved yet? The loop runs again.", x: 603, y: 462, lx: 640, ly: 473, at: 0.99 },
];

export default function Loop() {
  const root = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);
  const [reached, setReached] = useState(steps.length);

  useGSAP(
    () => {
      if (reducedMotion()) return;
      const path = root.current!.querySelector<SVGPathElement>(".loop-draw")!;
      const dot = root.current!.querySelector<SVGGElement>(".loop-dot")!;
      const length = path.getTotalLength();

      const paint = (p: number) => {
        path.style.strokeDashoffset = String(1 - p);
        const at = path.getPointAtLength(p * length);
        dot.setAttribute("transform", `translate(${at.x} ${at.y})`);
        setStep(p < 0.32 ? 0 : p < 0.57 ? 1 : p < 0.87 ? 2 : 3);
        setReached(steps.filter((s) => p >= s.at - 0.02).length);
      };
      paint(0);
      const state = { p: 0 };
      gsap.to(state, {
        p: 1,
        ease: "none",
        onUpdate: () => paint(state.p),
        scrollTrigger: { trigger: root.current, start: "top 20%", end: "bottom bottom", scrub: 0.5 },
      });
      // Content above can change height; recalculate once fonts and layout settle.
      ScrollTrigger.refresh();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="process" className="loop">
      <div className="loop-pin">
        <div className="wrap w-full">
          <h2 className="title">How we work: a loop, not a line.</h2>
          <div className="mt-6 grid grid-cols-1 items-center gap-6 lg:mt-12 lg:grid-cols-[1.35fr_1fr] lg:gap-14">
            <svg viewBox={VIEWBOX} className="w-full overflow-visible" role="img" aria-label="A loop through listen, plan, build and check">
              <path d={CENTER} className="loop-base" />
              <path d={CENTER} className="loop-draw" pathLength={1} />
              {steps.map((s, i) => (
                <g key={s.name} className={i < reached ? "station on" : "station"}>
                  <circle cx={s.x} cy={s.y} r="17" />
                  <text x={s.lx} y={s.ly}>{s.name}</text>
                </g>
              ))}
              <g className="loop-dot" transform="translate(603 462)">
                <circle r="34" className="opacity-25" />
                <circle r="13" />
              </g>
            </svg>

            <div className="window p-4 font-mono text-sm sm:p-6">
              <p><span className="text-gold">while</span> (problem.exists) {"{"}</p>
              <ol>
                {steps.map((s, i) => (
                  <li key={s.name} className={i === step ? "step on" : "step"}>
                    <span className="text-green">{s.call}</span>
                    <p>{s.text}</p>
                  </li>
                ))}
              </ol>
              <p>{"}"}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
