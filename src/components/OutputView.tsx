import type { CSSProperties } from "react";
import { help, list, type Output } from "@/lib/commands";
import { services, site } from "@/lib/site";
import Icon from "./Icon";
import Logo from "./Logo";
import Matrix from "./Matrix";
import Snake from "./Snake";
import Steps from "./Steps";

// `--i` staggers the CSS pop-in; views remount (via `key`) to replay it.
const at = (i: number) => ({ "--i": i }) as CSSProperties;

const workflow = [
  ["Request arrives", "A form, an email or a message"],
  ["It reaches the right person", "No forwarding by hand"],
  ["Approval in one tap", "From phone or laptop"],
  ["Records update themselves", "And everyone can see the status"],
] as const;

type Props = { output: Output; onRun?: (command: string) => void; onExit?: () => void };

export default function OutputView({ output, onRun, onExit }: Props) {
  return <div className="view">{content(output, onRun, onExit)}</div>;
}

function content(output: Output, onRun: Props["onRun"], onExit: Props["onExit"]) {
  switch (output.view) {
    case "welcome":
      return (
        <div className="logo-trigger flex h-full flex-col items-center justify-center gap-4 text-center">
          <Logo className="pop w-36" />
          <p className="pop text-muted" style={at(2)}>Run a command and see it here.</p>
        </div>
      );

    case "help":
      return (
        <div className="grid gap-4">
          {help.map((group, g) => (
            <div key={group.group} className="pop" style={at(g)}>
              <p className="mb-1 text-xs text-muted">{group.group}</p>
              {group.items.map(([command, text]) => (
                <button key={command} type="button" className="row" onClick={() => onRun?.(command)}>
                  <code className="w-28 shrink-0 text-left text-green">{command}</code>
                  <span className="text-left text-muted">{text}</span>
                </button>
              ))}
            </div>
          ))}
        </div>
      );

    case "files":
      return (
        <div>
          <p className="mb-3 flex items-center gap-2 font-mono text-xs text-muted">
            {output.path !== "~" && (
              <button type="button" className="chip" onClick={() => onRun?.("cd ..")}>← back</button>
            )}
            {output.path}
          </p>
          <ul className="grid grid-cols-3 gap-2">
            {list(output.path).map((entry, i) => (
              <li key={entry.name} className="pop" style={at(i)}>
                <button type="button" className="file-icon" onClick={() => onRun?.(`${entry.dir ? "cd" : "cat"} ${output.path}/${entry.name}`)}>
                  <Icon name={entry.dir ? "folder" : "file"} className={`size-9 ${entry.dir ? "text-gold" : "text-green"}`} />
                  <span>{entry.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      );

    case "file":
      return (
        <div className="pop">
          <p className="mb-3 flex items-center gap-2 font-mono text-sm text-green">
            <Icon name="file" className="size-4" />
            {output.name}
          </p>
          <p>{output.text}</p>
          <button type="button" className="chip mt-4" onClick={() => onRun?.("ls")}>← back to files</button>
        </div>
      );

    case "about":
      return (
        <dl className="grid gap-3">
          {[
            ["Company", site.name],
            ["Based in", "Mauritania"],
            ["How we work", "Remotely, with clients anywhere"],
            ["What we handle", "Apps, security, design and workflow"],
          ].map(([term, detail], i) => (
            <div key={term} className="pop border-b border-line pb-2" style={at(i)}>
              <dt className="text-xs text-muted">{term}</dt>
              <dd>{detail}</dd>
            </div>
          ))}
        </dl>
      );

    case "services":
      return (
        <ul className="grid gap-2">
          {services.map((s, i) => (
            <li key={s.view} className="pop" style={at(i)}>
              <button type="button" className="row card" onClick={() => onRun?.(s.command)}>
                <Icon name={s.view} className="size-5 text-green" />
                <span className="flex-1 text-left">{s.title}</span>
              </button>
            </li>
          ))}
        </ul>
      );

    case "apps":
      return (
        <div className="flex h-full items-center justify-center gap-3">
          <div className="pop card h-52 min-w-0 flex-1 p-3" style={at(0)}>
            <div className="mb-3 flex gap-1.5">
              <i className="dot" /><i className="dot" /><i className="dot" />
            </div>
            <div className="pop h-4 w-2/5 rounded bg-fg/80" style={at(2)} />
            <div className="pop mt-2 h-2 w-3/4 rounded bg-line-strong" style={at(3)} />
            <div className="pop mt-3 h-6 w-20 rounded-md bg-green" style={at(4)} />
            <div className="mt-3 grid grid-cols-3 gap-2">
              {[5, 6, 7].map((i) => (
                <div key={i} className="pop h-16 rounded-md border border-line bg-bg" style={at(i)} />
              ))}
            </div>
          </div>
          <div className="pop h-52 w-24 shrink-0 rounded-2xl border-2 border-line-strong bg-bg p-2" style={at(1)}>
            <div className="mx-auto mb-2 h-1 w-8 rounded-full bg-line-strong" />
            <div className="pop h-14 rounded-lg bg-gold/90" style={at(8)} />
            {[9, 10, 11].map((i) => (
              <div key={i} className="pop mt-1.5 h-6 rounded-md bg-raised" style={at(i)} />
            ))}
            <div className="pop mt-1.5 h-5 rounded-full bg-green" style={at(12)} />
          </div>
        </div>
      );

    case "security":
      return (
        <div>
          <p className="mb-2 text-xs text-muted">Sample report, not a scan of any real system</p>
          <ul className="grid gap-1.5 text-sm">
            {[
              ["Encrypted connections (HTTPS)", true],
              ["Software up to date", true],
              ["Backups can be restored", true],
              ["Admin login without two-step code", false],
              ["Unused accounts removed", true],
            ].map(([label, ok], i) => (
              <li key={String(label)} className="check-row card" style={at(i)}>
                <span className="check-slot">
                  <span className="check-wait" aria-hidden />
                  <Icon name={ok ? "check" : "alert"} className={`check-mark size-4 ${ok ? "text-green" : "text-gold"}`} />
                </span>
                <span className="flex-1">{label}</span>
                <span className={`check-mark text-xs ${ok ? "text-muted" : "text-gold"}`}>{ok ? "Pass" : "Fix"}</span>
              </li>
            ))}
          </ul>
        </div>
      );

    case "design":
      return (
        <div className="flex h-full flex-col justify-center gap-4">
          <div className="grid grid-cols-4 gap-2">
            {["bg-green", "bg-gold", "bg-fg", "bg-line-strong"].map((tone, i) => (
              <div key={tone} className={`pop h-12 rounded-lg ${tone}`} style={at(i)} />
            ))}
          </div>
          <p className="pop flex items-baseline gap-3" style={at(5)}>
            <span className="morph text-6xl leading-none">Aa</span>
            <span className="text-sm text-muted">One family, every weight and width</span>
          </p>
          <div className="flex flex-wrap gap-2">
            <span className="pop btn btn-primary btn-sm" style={at(6)}>Primary</span>
            <span className="pop btn btn-ghost btn-sm" style={at(7)}>Secondary</span>
            <span className="pop btn btn-sm border-gold text-gold" style={at(8)}>Highlight</span>
          </div>
        </div>
      );

    case "workflow":
      return <Steps items={workflow} />;

    case "contact":
      return (
        <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
          <p className="pop text-2xl font-semibold tracking-tight">Let’s solve it.</p>
          <p className="pop text-sm break-all text-muted" style={at(1)}>{site.email}</p>
          <a href="#contact" className="pop btn btn-primary btn-sm" style={at(2)}>Start a project</a>
        </div>
      );

    case "snake":
      return <Snake onExit={onExit} />;

    case "matrix":
      return <Matrix />;
  }
}
