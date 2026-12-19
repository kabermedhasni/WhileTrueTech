"use client";

import { useEffect, useRef, type CSSProperties } from "react";

// A timeline that lights up one step at a time, each time it comes into view.
export default function Steps({ items }: { items: readonly (readonly [string, string])[] }) {
  const ref = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const list = ref.current!;
    const watcher = new IntersectionObserver(([entry]) => list.classList.toggle("run", entry.isIntersecting), { threshold: 0.25 });
    watcher.observe(list);
    return () => watcher.disconnect();
  }, []);

  return (
    <ol ref={ref} className="steps">
      {items.map(([title, detail], i) => (
        <li key={title} style={{ "--i": i } as CSSProperties}>
          <span className="step-node" aria-hidden />
          <span className="step-line" aria-hidden />
          <p className="step-title">{title}</p>
          <p className="step-detail">{detail}</p>
        </li>
      ))}
    </ol>
  );
}
