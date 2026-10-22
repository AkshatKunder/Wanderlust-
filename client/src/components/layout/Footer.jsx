import { Compass } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-sand/70">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-sm text-muted md:flex-row md:items-center md:justify-between lg:px-6">
        <div className="flex items-center gap-2 font-medium text-ink">
          <Compass className="h-4 w-4 text-accent" />
          Wanderlust
        </div>
        <p>Find stays that feel like a story, not a template.</p>
        <p>© 2026 Wanderlust</p>
      </div>
    </footer>
  );
}
