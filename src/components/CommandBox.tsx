"use client";

import { useState } from "react";
import { openTerminal } from "@/lib/events";
import Icon from "./Icon";

const commands = ["build app", "snake", "scan", "matrix", "design", "theme gold"];

// A live entry to the floating terminal: the suggestion changes each time its line fades out.
export default function CommandBox() {
  const [i, setI] = useState(0);
  return (
    <button type="button" className="command-box" onClick={() => openTerminal(commands[i])} aria-label={`Run "${commands[i]}" in the terminal`}>
      <span className="text-muted">$</span>
      <span key={i} className="command-text" onAnimationEnd={() => setI((i + 1) % commands.length)}>
        {commands[i]}
      </span>
      <span className="command-run">
        <Icon name="play" className="size-4" />
      </span>
    </button>
  );
}
