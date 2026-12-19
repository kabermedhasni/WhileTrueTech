"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { SIZE, start, step, turn, type Point } from "@/lib/snake";

const keys: Record<string, Point> = {
  ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
  w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0],
};

export default function Snake({ onExit }: { onExit?: () => void }) {
  const [game, setGame] = useState(start);
  const [playing, setPlaying] = useState(false); // waits for the first move
  const board = useRef<HTMLDivElement>(null);
  const touch = useRef<Point>([0, 0]);

  useEffect(() => board.current?.focus({ preventScroll: true }), []);
  useEffect(() => {
    if (!playing || game.dead) return;
    const id = window.setInterval(() => setGame((g) => step(g)), 160);
    return () => window.clearInterval(id);
  }, [playing, game.dead]);

  const steer = (dir: Point) => {
    setPlaying(true);
    setGame((g) => turn(g, dir));
  };
  const restart = () => {
    setGame(start());
    setPlaying(false);
    board.current?.focus({ preventScroll: true });
  };
  function onKeyDown(e: KeyboardEvent) {
    const dir = keys[e.key];
    if (dir) {
      e.preventDefault();
      steer(dir);
    } else if (e.key === "Escape") {
      e.stopPropagation();
      onExit?.();
    }
  }
  function onPointerUp(e: PointerEvent) {
    const dx = e.clientX - touch.current[0];
    const dy = e.clientY - touch.current[1];
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
    steer(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]);
  }

  const cells = new Map(game.body.map(([x, y], i) => [`${x},${y}`, i ? "body" : "head"]));
  cells.set(`${game.food[0]},${game.food[1]}`, "food");

  return (
    <div className="flex h-full flex-col items-center gap-2">
      <p className="flex w-full justify-between font-mono text-xs text-muted" role="status">
        <span>score {game.body.length - 3}</span>
        <span>{game.dead ? "game over" : playing ? "swipe or arrows" : "press an arrow to start"}</span>
      </p>
      <div
        ref={board}
        tabIndex={0}
        aria-label="Snake board. Steer with the arrow keys."
        className="snake"
        style={{ gridTemplateColumns: `repeat(${SIZE}, 1fr)` }}
        onKeyDown={onKeyDown}
        onBlur={() => setPlaying(false)}
        onPointerDown={(e) => (touch.current = [e.clientX, e.clientY])}
        onPointerUp={onPointerUp}
      >
        {Array.from({ length: SIZE * SIZE }, (_, i) => (
          <i key={i} className={cells.get(`${i % SIZE},${Math.floor(i / SIZE)}`)} />
        ))}
      </div>
      {game.dead ? (
        <button type="button" className="chip" onClick={restart}>play again</button>
      ) : (
        <div className="flex gap-1 sm:hidden">
          {([["←", [-1, 0]], ["↑", [0, -1]], ["↓", [0, 1]], ["→", [1, 0]]] as [string, Point][]).map(([label, dir]) => (
            <button key={label} type="button" className="chip w-12" aria-label={`Turn ${label}`} onClick={() => steer(dir)}>{label}</button>
          ))}
        </div>
      )}
    </div>
  );
}
