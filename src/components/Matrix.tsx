"use client";

import { useEffect, useRef } from "react";

const glyphs = "01<>_/{}()=;+*";

export default function Matrix() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const cell = 14;
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
    const drops = Array.from({ length: Math.ceil(canvas.width / cell) }, () => Math.random() * -30);
    const color = getComputedStyle(canvas).color;
    const draw = () => {
      ctx.fillStyle = "rgb(5 8 7 / 0.18)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = color;
      ctx.font = `${cell}px monospace`;
      drops.forEach((y, i) => {
        ctx.fillText(glyphs[Math.floor(Math.random() * glyphs.length)], i * cell, y * cell);
        drops[i] = y * cell > canvas.height && Math.random() > 0.96 ? 0 : y + 1;
      });
    };
    const id = window.setInterval(draw, 60);
    return () => window.clearInterval(id);
  }, []);

  return <canvas ref={ref} className="h-full w-full rounded-lg bg-bg text-green" aria-label="Digital rain" />;
}
