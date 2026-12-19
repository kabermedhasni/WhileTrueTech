"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import type { GlobeHandle, Picked } from "@/lib/globe-scene";
import { reducedMotion } from "@/lib/gsap";
import Icon from "./Icon";
import { lazyScene } from "./lazyScene";

export default function Globe() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const globe = useRef<GlobeHandle | null>(null);
  const [hover, setHover] = useState<string>();
  const [picked, setPicked] = useState<Picked>();

  useEffect(
    () =>
      lazyScene(
        canvas.current!,
        async () =>
          (await import("@/lib/globe-scene")).createGlobe(canvas.current!, {
            label: label.current!,
            still: reducedMotion(),
            onHover: setHover,
            onPick: setPicked,
          }),
        (scene) => (globe.current = scene),
      ),
    [],
  );

  function onKeyDown(e: KeyboardEvent) {
    const turns: Record<string, [number, number]> = { ArrowLeft: [-0.2, 0], ArrowRight: [0.2, 0], ArrowUp: [0, -0.15], ArrowDown: [0, 0.15] };
    if (turns[e.key]) globe.current?.turn(...turns[e.key]);
    else if (e.key === "+" || e.key === "=") globe.current?.zoom(-0.4);
    else if (e.key === "-") globe.current?.zoom(0.4);
    else return;
    e.preventDefault();
  }

  const info = picked
    ? `${picked.name ?? "Open sea"}: about ${picked.km.toLocaleString("en")} km from us`
    : (hover ?? "Drag to turn. Tap anywhere to measure the distance to us.");

  return (
    <div className="globe">
      <div className="globe-view">
        <canvas ref={canvas} tabIndex={0} onKeyDown={onKeyDown} aria-label="Globe with Nouakchott marked. Drag or use the arrow keys to turn it, plus and minus to zoom." />
        <span ref={label} className="globe-label">Nouakchott · we are here</span>
        <div className="globe-controls">
          <button type="button" aria-label="Zoom in" onClick={() => globe.current?.zoom(-0.5)}><Icon name="plus" /></button>
          <button type="button" aria-label="Zoom out" onClick={() => globe.current?.zoom(0.5)}><Icon name="minus" /></button>
          <button type="button" aria-label="Turn back to Nouakchott" onClick={() => globe.current?.home()}><Icon name="home" /></button>
        </div>
      </div>
      <p className="mt-2 min-h-6 text-center text-sm text-muted" role="status">{info}</p>
    </div>
  );
}
