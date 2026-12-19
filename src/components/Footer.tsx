import { site } from "@/lib/site";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="border-t border-line py-12">
      <div className="wrap flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
        <div className="logo-trigger">
          <Logo className="h-14" />
          <p className="mt-4 text-xl font-semibold tracking-tight">{site.name}</p>
          <p className="text-muted">Mauritania. Working remotely.</p>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
          <a href="#services" className="py-2 hover:text-fg">Services</a>
          <a href="#contact" className="py-2 hover:text-fg">Contact</a>
          <a href="?intro" className="py-2 hover:text-fg">Replay intro</a>
          <span className="py-2">© 2026 {site.name}</span>
        </div>
      </div>
    </footer>
  );
}
