"use client";

import { useState } from "react";
import { openTerminal } from "@/lib/events";
import Icon from "./Icon";
import Logo from "./Logo";

const links = [
  ["Services", "#services"],
  ["Process", "#process"],
  ["Problems", "#problems"],
  ["World", "#remote"],
  ["FAQ", "#faq"],
];

export default function Nav() {
  const [open, setOpen] = useState(false);

  const terminal = (className: string) => (
    <button
      type="button"
      className={className}
      onClick={() => {
        setOpen(false);
        openTerminal();
      }}
    >
      Terminal
    </button>
  );

  return (
    <header className="nav" onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <div className="wrap flex h-16 items-center justify-between gap-3">
        <a href="#top" className="logo-trigger flex items-center gap-2.5 py-2" aria-label="WhileTrueTech, back to top">
          <span data-nav-logo>
            <Logo className="h-6 sm:h-7" />
          </span>
          <span className="font-semibold tracking-tight">WhileTrueTech</span>
        </a>
        <nav aria-label="Main" className="hidden gap-7 text-sm text-muted md:flex">
          {links.map(([label, href]) => (
            <a key={href} href={href} className="py-2 hover:text-fg">{label}</a>
          ))}
          {terminal("cursor-pointer py-2 hover:text-fg")}
        </nav>
        <div className="flex items-center gap-2">
          <a href="#contact" className="btn btn-primary btn-sm max-sm:hidden">Start a project</a>
          <button type="button" className="grid size-11 place-items-center md:hidden" aria-expanded={open} aria-controls="menu" aria-label="Menu" onClick={() => setOpen(!open)}>
            <Icon name={open ? "close" : "menu"} className="size-6" />
          </button>
        </div>
      </div>
      {open && (
        <nav id="menu" aria-label="Main" className="absolute inset-x-0 top-full grid border-y border-line bg-bg px-5 pb-4 md:hidden">
          {[...links, ["Start a project", "#contact"]].map(([label, href]) => (
            <a key={href} href={href} className="py-3 text-lg" onClick={() => setOpen(false)}>{label}</a>
          ))}
          {terminal("cursor-pointer py-3 text-left text-lg")}
        </nav>
      )}
    </header>
  );
}
