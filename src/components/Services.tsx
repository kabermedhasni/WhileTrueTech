"use client";

import { useRef, useState, type CSSProperties } from "react";
import { openTerminal } from "@/lib/events";
import { gsap, reducedMotion, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { services } from "@/lib/site";
import Icon from "./Icon";
import OutputView from "./OutputView";

export default function Services() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>(".svc").forEach((el, i) => {
        ScrollTrigger.create({ trigger: el, start: "top 55%", end: "bottom 55%", onToggle: (self) => self.isActive && setActive(i) });
      });
      // The marker on the rail travels down and back up with the scroll.
      if (!reducedMotion()) {
        gsap.fromTo(".rail-thumb", { yPercent: 0 }, { yPercent: 300, ease: "none", scrollTrigger: { trigger: ".svc-list", start: "top 55%", end: "bottom 55%", scrub: 0.4 } });
      }
    },
    { scope: root },
  );

  return (
    <section ref={root} id="services" className="section services">
      <div className="wrap relative">
        <header data-reveal className="max-w-2xl">
          <h2 className="title">One team for the whole problem.</h2>
          <p className="lede mt-4">Most problems do not stay in one box. Ours do not have to be passed between four suppliers.</p>
        </header>

        <div className="mt-12 lg:grid lg:grid-cols-2 lg:gap-16">
          <div className="svc-list relative grid grid-cols-1 gap-5 lg:gap-0">
            <span className="rail" aria-hidden>
              <span className="rail-thumb" style={{ "--active": active } as CSSProperties} />
            </span>
            {services.map((s, i) => (
              <article key={s.view} className={`svc ${active === i ? "is-active" : ""}`} data-reveal>
                <Icon name={s.view} className="size-8 text-green" />
                <h3 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">{s.title}</h3>
                <p className="mt-3 max-w-md text-muted">{s.body}</p>
                <ul className="mt-5 grid gap-2">
                  {s.points.map(([point]) => (
                    <li key={point} className="flex items-center gap-2.5">
                      <Icon name="check" className="size-4 text-green" />
                      {point}
                    </li>
                  ))}
                </ul>
                <button type="button" className="chip mt-5 self-start" onClick={() => openTerminal(s.command)}>
                  ❯ {s.command}
                </button>
                <div className="window mt-6 h-[21rem] overflow-hidden p-4 lg:hidden">
                  <OutputView output={{ view: s.view }} />
                </div>
              </article>
            ))}
          </div>

          <div className="hidden lg:block">
            <div className="window sticky top-28 flex h-[28rem] flex-col">
              <div className="titlebar">{services[active].title}</div>
              <div className="min-h-0 flex-1 p-6">
                <OutputView key={active} output={{ view: services[active].view }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
