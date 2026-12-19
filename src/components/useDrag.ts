import { useRef, type PointerEvent } from "react";

// Drag a floating window by its title bar. Uses the CSS `translate` property, so no re-renders.
export function useDrag() {
  const offset = useRef({ x: 0, y: 0 });

  return function onPointerDown(e: PointerEvent<HTMLElement>) {
    if ((e.target as Element).closest("button") || window.matchMedia("(max-width: 40rem)").matches) return;
    const handle = e.currentTarget;
    const frame = handle.parentElement!;
    const box = frame.getBoundingClientRect();
    const from = { x: e.clientX - offset.current.x, y: e.clientY - offset.current.y };
    // How far it may travel while its title bar stays on screen.
    const min = { x: offset.current.x - box.left - box.width + 120, y: offset.current.y - box.top };
    const max = { x: offset.current.x + window.innerWidth - box.left - 120, y: offset.current.y + window.innerHeight - box.top - 48 };
    const clamp = (v: number, low: number, high: number) => Math.min(Math.max(v, low), high);

    const move = (event: globalThis.PointerEvent) => {
      offset.current = { x: clamp(event.clientX - from.x, min.x, max.x), y: clamp(event.clientY - from.y, min.y, max.y) };
      frame.style.translate = `${offset.current.x}px ${offset.current.y}px`;
    };
    const stop = () => {
      handle.removeEventListener("pointermove", move);
      handle.removeEventListener("pointerup", stop);
      handle.removeEventListener("pointercancel", stop);
    };
    handle.setPointerCapture(e.pointerId);
    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", stop);
    handle.addEventListener("pointercancel", stop);
  };
}
