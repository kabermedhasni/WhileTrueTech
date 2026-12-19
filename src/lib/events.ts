// Small window events that let separate parts of the page talk to each other.

const emit = (name: string, detail?: unknown) => window.dispatchEvent(new CustomEvent(name, { detail }));

export const openTerminal = (command?: string) => emit("wtt:terminal", command);
export const themeChanged = () => emit("wtt:theme");
export const askAbout = (problem: string) => emit("wtt:problem", problem);

export function on<T>(name: "terminal" | "theme" | "problem", handle: (detail: T) => void) {
  const listener = (e: Event) => handle((e as CustomEvent<T>).detail);
  window.addEventListener(`wtt:${name}`, listener);
  return () => window.removeEventListener(`wtt:${name}`, listener);
}
