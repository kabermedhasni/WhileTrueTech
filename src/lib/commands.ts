import { services, site } from "./site.ts";

type Panel = "welcome" | "help" | "about" | "services" | "apps" | "security" | "design" | "workflow" | "contact" | "snake" | "matrix";

export type Output =
  | { view: Panel }
  | { view: "files"; path: string }
  | { view: "file"; name: string; text: string };

export const themes = { green: "#3fd787", gold: "#f4c35b", blue: "#5ab8ff", coral: "#ff8f70" };
export const places: Record<string, string> = {
  home: "top", services: "services", process: "process", problems: "problems", world: "remote", faq: "faq", contact: "contact",
};
const jokes = [
  "It works on my machine. So we shipped the machine.",
  "There are 10 kinds of people: those who read binary and those who do not.",
  "A query walks into a bar, sees two tables and asks: may I join you?",
];

export type Action =
  | { type: "clear" }
  | { type: "intro" }
  | { type: "theme"; value: string }
  | { type: "goto"; value: string };

export type Result = { lines: string[]; error?: boolean; cwd?: string; output?: Output; action?: Action };

export const help = [
  { group: "Explore", items: [["ls", "Look inside this folder"], ["cd apps", "Open a folder"], ["cat about.txt", "Read a file"], ["services", "What we do"], ["about", "Who we are"]] },
  { group: "Demos", items: [["build app", "Assemble a sample app"], ["scan", "Sample security check"], ["design", "Compose a sample style"], ["automate", "Run a sample workflow"]] },
  { group: "Play", items: [["snake", "Play a round"], ["matrix", "Follow the rain"], ["theme gold", "Repaint the site"], ["joke", "A very small one"]] },
  { group: "Go", items: [["goto world", "Jump to a section"], ["time", "Our local time"], ["contact", "Start a project"], ["clear", "Empty the screen"]] },
];

type Entry = { name: string; dir: boolean };

const rootFiles: Record<string, string> = {
  "about.txt": `${site.name}. A tech company from Mauritania, working remotely. Apps, security, design and workflow.`,
  "contact.txt": `Write to ${site.email}, or type: goto contact`,
};

export function list(path: string): Entry[] {
  if (path === "~") {
    return [
      ...services.map((s) => ({ name: s.view as string, dir: true })),
      ...Object.keys(rootFiles).map((name) => ({ name, dir: false })),
    ];
  }
  const folder = services.find((s) => `~/${s.view}` === path);
  return folder ? folder.points.map((p) => ({ name: p[1] as string, dir: false })) : [];
}

const isDir = (path: string) => path === "~" || services.some((s) => `~/${s.view}` === path);

// "apps", "..", "~/design" or "/" relative to the current folder.
function resolve(cwd: string, to: string) {
  const parts = to.startsWith("~") || to.startsWith("/") ? ["~"] : cwd.split("/");
  for (const part of to.replace(/^~/, "").split("/")) {
    if (part === "..") {
      if (parts.length > 1) parts.pop();
    } else if (part && part !== ".") parts.push(part);
  }
  return parts.join("/");
}

function readFile(path: string): string | undefined {
  const cut = path.lastIndexOf("/");
  const folder = path.slice(0, cut);
  const name = path.slice(cut + 1);
  if (folder === "~") return Object.hasOwn(rootFiles, name) ? rootFiles[name] : undefined;
  const service = services.find((s) => `~/${s.view}` === folder);
  return service?.points.find((p) => p[1] === name)?.[2];
}

const listing = (path: string) => list(path).map((e) => (e.dir ? `${e.name}/` : e.name)).join("  ");
const fail = (...lines: string[]): Result => ({ lines, error: true });

export function run(input: string, cwd = "~", now = new Date()): Result | null {
  const text = input.trim().toLowerCase().replace(/\s+/g, " ");
  if (!text) return null;
  const [word, ...rest] = text.split(" ");
  const arg = rest.join(" ");
  const show = (view: Panel, ...lines: string[]): Result => ({ lines, output: { view } });

  switch (text) {
    case "help": case "?": return show("help", "Commands are in the output window. Click one to run it.");
    case "about": case "whoami": return show("about", `${site.name}: a remote tech company from Mauritania.`);
    case "services": return show("services", "apps/  security/  design/  workflow/");
    case "build app": case "build": return show("apps", "layout ready", "screens wired", "sample app assembled");
    case "scan": case "secure": return show("security", "sample check finished: 1 item needs attention");
    case "design": return show("design", "colour, type and controls composed");
    case "automate": return show("workflow", "sample workflow running");
    case "contact": case "hire": return show("contact", "Tell us the problem.");
    case "snake": return show("snake", "Arrows or WASD to steer. Esc to come back here.");
    case "matrix": return show("matrix", "wake up, visitor...");
    case "pwd": return { lines: [cwd] };
    case "joke": return { lines: [jokes[now.getUTCSeconds() % jokes.length]] };
    case "time": return { lines: [`Nouakchott: ${now.toISOString().slice(11, 16)}`] };
    case "tree":
      return { lines: ["~", ...list("~").flatMap((e) => (e.dir ? [`  ${e.name}/`, ...list(`~/${e.name}`).map((f) => `    ${f.name}`)] : [`  ${e.name}`]))] };
    case "clear": return { lines: [], action: { type: "clear" } };
    case "intro": return { lines: [], action: { type: "intro" } };
  }

  if (word === "sudo") return { lines: ["No password needed. You are already our guest of honour."] };
  if (word === "ls") {
    const path = resolve(cwd, arg || ".");
    if (!isDir(path)) return fail(`ls: no such folder: ${arg}`);
    return { lines: [listing(path)], output: { view: "files", path } };
  }
  if (word === "cd") {
    const path = resolve(cwd, arg || "~");
    if (!isDir(path)) return fail(`cd: no such folder: ${arg}`);
    return { lines: [listing(path)], cwd: path, output: { view: "files", path } };
  }
  if (word === "cat" || word === "open") {
    const path = resolve(cwd, arg);
    const body = arg ? readFile(path) : undefined;
    if (body) return { lines: [body], output: { view: "file", name: path.slice(path.lastIndexOf("/") + 1), text: body } };
    if (word === "open" && arg && isDir(path)) return { lines: [listing(path)], cwd: path, output: { view: "files", path } };
    return fail(`${word}: no such file: ${arg || "(nothing)"}`, "Type ls to see what is here.");
  }
  if (word === "theme") {
    if (!Object.hasOwn(themes, arg)) return fail(`Pick a colour: ${Object.keys(themes).join(", ")}`);
    return { lines: [`The site is now ${arg}.`], action: { type: "theme", value: arg } };
  }
  if (word === "goto") {
    if (!Object.hasOwn(places, arg)) return fail(`Places: ${Object.keys(places).join(", ")}`);
    return { lines: [`Heading to ${arg}.`], action: { type: "goto", value: places[arg] } };
  }
  return fail(`command not found: ${text}`, "Type help to see what works.");
}

export function complete(input: string, cwd = "~"): string | undefined {
  const text = input.trimStart().toLowerCase();
  if (!text) return undefined;
  const [word, ...rest] = text.split(" ");
  if (rest.length) {
    const options: Record<string, string[]> = {
      cd: list(cwd).filter((e) => e.dir).map((e) => e.name),
      ls: list(cwd).filter((e) => e.dir).map((e) => e.name),
      cat: list(cwd).filter((e) => !e.dir).map((e) => e.name),
      theme: Object.keys(themes),
      goto: Object.keys(places),
    };
    const match = options[word]?.find((o) => o.startsWith(rest.join(" ")));
    if (match) return `${word} ${match}`;
  }
  const names = ["help", "ls", "cd ", "cat ", "services", "about", "build app", "scan", "design", "automate", "snake", "matrix", "theme ", "goto ", "joke", "time", "tree", "pwd", "contact", "clear", "intro"];
  return names.find((n) => n.startsWith(text));
}
