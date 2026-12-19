"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { complete, run, themes, type Action, type Output } from "@/lib/commands";
import { on, openTerminal, themeChanged } from "@/lib/events";
import { reducedMotion } from "@/lib/gsap";
import Icon from "./Icon";
import OutputView from "./OutputView";
import { goTo } from "./SmoothScroll";
import { useDrag } from "./useDrag";

type Line = { text: string; tone: "input" | "ok" | "error" | "note"; cwd?: string };

const chips = ["help", "ls", "snake", "matrix", "build app", "scan", "theme blue"];
const welcome: Line[] = [{ text: "Hi. Type help, or tap a command below.", tone: "note" }];
const tones = { input: "text-fg", ok: "text-green", error: "text-[#ff8d7e]", note: "text-muted" };

// The floating terminal and its output window. Opened from anywhere with openTerminal().
export default function Shell() {
  const [open, setOpen] = useState(false);
  const [big, setBig] = useState(false);
  const [lines, setLines] = useState<Line[]>(welcome);
  const [value, setValue] = useState("");
  const [cwd, setCwd] = useState("~");
  const [output, setOutput] = useState<Output | null>(null);
  const [running, setRunning] = useState<string | null>(null);
  const [front, setFront] = useState<"terminal" | "output">("terminal");
  const history = useRef<string[]>([]);
  const position = useRef(0);
  const timer = useRef<number>(undefined);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const dragTerminal = useDrag();
  const dragOutput = useDrag();
  // The listener below is registered once; this keeps it calling the latest submit.
  const submitRef = useRef<(raw: string) => void>(() => {});

  const focusInput = () => {
    // Not on touch screens: it would throw the keyboard up over the output.
    if (window.matchMedia("(pointer: fine)").matches) input.current?.focus({ preventScroll: true });
  };

  function act(action: Action) {
    if (action.type === "clear") {
      setLines([]);
      setOutput(null);
    } else if (action.type === "intro") {
      window.location.search = "?intro"; // full reload replays the intro
    } else if (action.type === "theme") {
      const paint = () => {
        document.documentElement.style.setProperty("--accent", themes[action.value as keyof typeof themes]);
        themeChanged();
      };
      // A cross-fade of the whole page, 3D included; browsers without it just switch.
      if (document.startViewTransition && !reducedMotion()) document.startViewTransition(paint);
      else paint();
    } else {
      const target = document.getElementById(action.value);
      if (target) goTo(target);
      if (window.matchMedia("(max-width: 40rem)").matches) setOpen(false);
    }
  }

  function submit(raw: string) {
    const result = run(raw, cwd);
    if (!result) return;
    history.current.push(raw);
    position.current = history.current.length;
    setValue("");
    window.clearTimeout(timer.current);
    setRunning(null);

    const echo: Line = { text: raw, tone: "input", cwd };
    const printed = result.lines.map((text): Line => ({ text, tone: result.error ? "error" : "ok" }));
    if (result.cwd) setCwd(result.cwd);

    if (!result.output) {
      setLines((all) => [...all, echo, ...printed]);
      if (result.action) act(result.action);
      return;
    }

    const next = result.output;
    setLines((all) => [...all, echo]);
    setRunning(raw);
    setOutput(next);
    setFront("output");
    timer.current = window.setTimeout(
      () => {
        setRunning(null);
        setLines((all) => [...all, ...printed]);
      },
      reducedMotion() ? 0 : 650,
    );
  }

  useEffect(() => {
    submitRef.current = submit;
  });
  useEffect(() => {
    const stop = on<string | undefined>("terminal", (command) => {
      setOpen(true);
      setFront("terminal");
      if (command) submitRef.current(command);
      window.setTimeout(focusInput, 50);
    });
    return () => {
      stop();
      window.clearTimeout(timer.current);
    };
  }, []);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [lines, running, open]);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    submit(value);
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const next = position.current + (e.key === "ArrowUp" ? -1 : 1);
      position.current = Math.max(0, Math.min(history.current.length, next));
      setValue(history.current[position.current] ?? "");
    }
    if (e.key === "Tab" && !e.shiftKey) {
      const match = complete(value, cwd);
      // Only swallow Tab when it completes something, so keyboard users can move on.
      if (match && match !== value) {
        e.preventDefault();
        setValue(match);
      }
    }
  }

  if (!open) {
    return (
      <button type="button" className="launcher" onClick={() => openTerminal()} aria-label="Open the terminal">
        <Icon name="prompt" className="size-5 text-green" />
        <span className="launcher-label">Terminal</span>
      </button>
    );
  }

  return (
    <div onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <section
        aria-label="Terminal"
        className={`floating shell ${big ? "big" : ""} ${front === "terminal" ? "front" : ""}`}
        onPointerDown={() => setFront("terminal")}
      >
        <div className="titlebar drag" onPointerDown={dragTerminal}>
          <button type="button" className="light bg-[#ff6b5e]" aria-label="Close terminal" onClick={() => setOpen(false)}>
            <Icon name="close" className="size-2.5" />
          </button>
          <button type="button" className="light bg-gold" aria-label="Minimise terminal" onClick={() => setOpen(false)}>
            <Icon name="minus" className="size-2.5" />
          </button>
          <button type="button" className="light bg-[#3fd787]" aria-label={big ? "Smaller terminal" : "Bigger terminal"} aria-pressed={big} onClick={() => setBig(!big)}>
            <Icon name="expand" className="size-2.5" />
          </button>
          <span className="ml-1 truncate">visitor@whiletruetech: {cwd}</span>
        </div>

        <div ref={log} className="min-h-0 flex-1 overflow-y-auto px-4 py-3 font-mono text-[0.8rem] leading-6" data-lenis-prevent role="log" aria-live="polite" onClick={() => !window.getSelection()?.toString() && focusInput()}>
          {lines.map((line, i) => (
            <p key={i} className={`break-words whitespace-pre-wrap ${tones[line.tone]}`}>
              {line.tone === "input" && <span className="mr-2 text-green">{line.cwd} ❯</span>}
              {line.text}
            </p>
          ))}
          {running && (
            <p className="text-muted">
              <span className="spinner" /> running {running}
            </p>
          )}
        </div>

        <form onSubmit={onSubmit} className="prompt flex items-center gap-2 border-t border-line px-3 font-mono">
          <span className="text-green" aria-hidden>❯</span>
          <input
            ref={input}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKeyDown}
            aria-label="Type a command"
            placeholder="type a command"
            className="min-w-0 flex-1 bg-transparent py-2.5 text-base outline-none placeholder:text-muted/70 sm:text-sm"
            autoCapitalize="none"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            maxLength={80}
          />
          <button type="submit" className="chip">run</button>
        </form>
        <div className="chips" data-lenis-prevent>
          {chips.map((c) => (
            <button key={c} type="button" className="chip" onClick={() => submit(c)}>
              {c}
            </button>
          ))}
        </div>
      </section>

      {output && (
        <section
          aria-label="Output"
          className={`floating output-window ${big ? "big" : ""} ${front === "output" ? "front" : ""}`}
          onPointerDown={() => setFront("output")}
        >
          <div className="titlebar drag" onPointerDown={dragOutput}>
            <span className={running ? "text-gold" : "text-green"}>●</span>
            <span className="flex-1">{running ? "working" : "output"}</span>
            <button type="button" className="grid size-8 cursor-pointer place-items-center rounded-md hover:bg-raised" aria-label="Close output" onClick={() => setOutput(null)}>
              <Icon name="close" className="size-4" />
            </button>
          </div>
          {running && <span className="loadbar" />}
          <div className="min-h-0 flex-1 overflow-y-auto p-3" data-lenis-prevent>
            {running ? (
              <div className="grid gap-3" aria-hidden>
                {["w-2/3", "w-full", "w-5/6", "w-1/2"].map((w) => (
                  <span key={w} className={`skeleton ${w}`} />
                ))}
              </div>
            ) : (
              <OutputView key={JSON.stringify(output)} output={output} onRun={submit} onExit={focusInput} />
            )}
          </div>
        </section>
      )}
    </div>
  );
}
