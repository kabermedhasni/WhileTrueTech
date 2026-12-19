import { on } from "@/lib/events";

type Scene = { setVisible(visible: boolean): void; recolor(): void; dispose(): void };

// Builds a WebGL scene ahead of time, while the page is idle, so scrolling to it never stalls.
// (Building it on arrival froze the first scroll.) It only animates while on screen.
export function lazyScene<T extends Scene>(canvas: HTMLCanvasElement, create: () => Promise<T>, ready: (scene: T | null) => void) {
  let scene: T | null = null;
  let loading = false;
  let visible = false;
  let gone = false;
  let timer = 0;

  async function build() {
    if (loading || gone) return;
    loading = true;
    try {
      const built = await create();
      if (gone) return built.dispose();
      scene = built;
      ready(scene);
      scene.setVisible(visible);
    } catch (error) {
      // No WebGL: the page works without the decoration.
      console.warn("3D view unavailable", error);
      canvas.parentElement!.dataset.failed = "true";
    }
  }

  const watcher = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (visible) build();
      scene?.setVisible(visible);
    },
    { rootMargin: "150px" },
  );
  watcher.observe(canvas);

  // Not during the intro, which must stay smooth.
  const warm = () => {
    if (document.documentElement.classList.contains("intro-on")) timer = window.setTimeout(warm, 300);
    else if (window.requestIdleCallback) window.requestIdleCallback(build, { timeout: 3000 });
    else build();
  };
  timer = window.setTimeout(warm, 600);
  const unlisten = on("theme", () => scene?.recolor());

  return () => {
    gone = true;
    window.clearTimeout(timer);
    watcher.disconnect();
    unlisten();
    scene?.dispose();
    ready(null);
  };
}
