import { Menu } from "lucide-react";

export default function Topbar({ title, subtitle, onMenu, right }) {
  return (
    <header className="sticky top-0 z-20 bg-paper/90 backdrop-blur border-b border-rule px-5 sm:px-8 py-4 flex items-center gap-3">
      <button
        onClick={onMenu}
        className="lg:hidden p-2 -ml-2 rounded-md hover:bg-paper-dim text-ink"
        aria-label="Open menu"
      >
        <Menu size={20} />
      </button>
      <div className="flex-1 min-w-0">
        <h1 className="font-display text-2xl text-ink truncate">{title}</h1>
        {subtitle && <p className="text-sm text-ink-soft/80 mt-0.5">{subtitle}</p>}
      </div>
      {right}
    </header>
  );
}
