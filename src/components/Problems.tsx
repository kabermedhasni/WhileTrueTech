"use client";

import { useEffect, useRef, useState } from "react";
import { askAbout } from "@/lib/events";
import { reducedMotion } from "@/lib/gsap";
import { goTo } from "./SmoothScroll";
import Steps from "./Steps";

const problems = [
  {
    ask: "We need an app",
    steps: [
      ["Agree on one job", "What the first version must do, and what can wait."],
      ["Click through the screens", "You try the design before any code is written."],
      ["Build and test", "On real phones, in pieces you can see."],
      ["Release", "Then improve it with what people actually do."],
    ],
  },
  {
    ask: "Our website is slow or dated",
    steps: [
      ["Measure it", "What is slow, and what visitors cannot find."],
      ["Redesign what matters", "Start with the pages that bring people in."],
      ["Rebuild it light", "Fast on modest phones and laptops too."],
    ],
  },
  {
    ask: "We think we were hacked",
    steps: [
      ["Lock down accounts", "New passwords and two-step sign-in."],
      ["Keep the evidence", "Do not wipe anything yet."],
      ["Find the way in", "Trace what was touched and how."],
      ["Close the gap", "Fix the weakness, then check again."],
      ["Watch for a return", "Alerts on the places they used."],
    ],
  },
  {
    ask: "Too much manual work",
    steps: [
      ["Map the task", "As it really happens today."],
      ["Automate the worst part", "The most repetitive step first."],
      ["Hand it over", "With clear instructions for your team."],
    ],
  },
  {
    ask: "Something else",
    steps: [
      ["Describe it in your words", "No technical brief needed."],
      ["Get a straight answer", "Whether we can help, and where we would start."],
    ],
  },
] as const;

export default function Problems() {
  const content = useRef<HTMLDivElement>(null);
  const timer = useRef<number>(undefined);
  const [picked, setPicked] = useState(0);
  const [shown, setShown] = useState(0);
  const [height, setHeight] = useState<number>();
  const problem = problems[shown];

  // The box follows the height of whatever is inside it.
  useEffect(() => {
    const watcher = new ResizeObserver(([entry]) => setHeight(entry.borderBoxSize[0].blockSize + 2));
    watcher.observe(content.current!);
    return () => {
      watcher.disconnect();
      window.clearTimeout(timer.current);
    };
  }, []);

  // Fade the old answer out, then swap it.
  function pick(i: number) {
    setPicked(i);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setShown(i), reducedMotion() ? 0 : 220);
  }

  return (
    <section id="problems" className="section relative">
      <div className="wrap grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-16">
        <div data-reveal>
          <h2 className="title">What’s stuck?</h2>
          <p className="lede mt-4">Pick the closest one and see how we would start.</p>
          <div className="mt-8 grid gap-2">
            {problems.map((p, i) => (
              <button key={p.ask} type="button" className="pick" aria-pressed={picked === i} onClick={() => pick(i)}>
                {p.ask}
                <span className="shrink-0 font-mono text-xs text-muted">{p.steps.length} steps</span>
              </button>
            ))}
          </div>
        </div>
        <div className="window resize-box self-start" style={{ height }} data-reveal>
          <div ref={content} className={`swap p-6 sm:p-8 ${picked === shown ? "" : "out"}`} aria-live="polite">
            <p className="mb-6 font-mono text-sm text-muted">first moves: {problem.ask.toLowerCase()}</p>
            <Steps key={shown} items={problem.steps} />
            <button
              type="button"
              className="btn btn-primary mt-8"
              onClick={() => {
                askAbout(problem.ask);
                goTo(document.getElementById("contact")!);
              }}
            >
              Tell us about yours
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
