"use client";

import Lenis from "lenis";
import { gsap, reducedMotion, ScrollTrigger, useGSAP } from "@/lib/gsap";

let lenis: Lenis | null = null;

// Scroll to a section. The pinned process loop is jumped over, so passing it never feels stuck.
export function goTo(target: HTMLElement) {
  const offset = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
  const to = Math.max(0, target.getBoundingClientRect().top + window.scrollY - offset);
  if (!lenis) return window.scrollTo(0, to);

  const smooth = lenis;
  gsap.killTweensOf("main"); // a newer click wins over one still fading
  gsap.set("main", { clearProps: "opacity" });
  const loop = document.getElementById("process");
  const from = window.scrollY;
  const start = loop?.offsetTop ?? 0;
  const end = start + (loop?.offsetHeight ?? 0) - window.innerHeight;
  if (!loop || Math.min(from, to) >= end || Math.max(from, to) <= start) return smooth.scrollTo(to, { force: true });

  // Cut to just short of the destination under a quick fade, then glide in.
  gsap.to("main", {
    opacity: 0,
    duration: 0.18,
    overwrite: true,
    onComplete: () => {
      smooth.scrollTo(to - Math.sign(to - from) * window.innerHeight * 0.3, { immediate: true, force: true });
      ScrollTrigger.update();
      smooth.scrollTo(to, { duration: 0.9, force: true });
      gsap.to("main", { opacity: 1, duration: 0.35, clearProps: "opacity" });
    },
  });
}

// Lenis smooth scrolling, in-page links and every `data-reveal` element.
export default function SmoothScroll() {
  useGSAP(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const id = (e.target as Element).closest?.('a[href^="#"]')?.getAttribute("href")?.slice(1);
      const target = id && document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      history.pushState(null, "", `#${id}`);
      goTo(target);
      target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    };
    window.addEventListener("click", onClick);
    const unlisten = () => window.removeEventListener("click", onClick);

    if (reducedMotion()) return unlisten;

    lenis = new Lenis();
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (seconds: number) => lenis?.raf(seconds * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    gsap.set("[data-reveal]", { opacity: 0, y: 36 });
    ScrollTrigger.batch("[data-reveal]", {
      start: "top 90%",
      once: true,
      onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out", stagger: 0.09, overwrite: true }),
    });

    return () => {
      unlisten();
      gsap.ticker.remove(tick);
      lenis?.destroy();
      lenis = null;
    };
  });
  return null;
}
