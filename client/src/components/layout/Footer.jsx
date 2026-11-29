import { Link } from "react-router-dom";
import { Compass } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-12 border-t border-line bg-surface">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-8 text-sm text-muted md:flex-row md:items-center lg:px-6">
        <div className="md:mr-auto">
          <p className="flex items-center gap-2 font-semibold text-ink">
            <Compass className="h-4 w-4 text-accent" />
            Wanderlust
          </p>
          <p className="mt-1">Find stays that feel like a story, not a template.</p>
        </div>
        <nav aria-label="Footer" className="flex gap-5 font-medium">
          <Link to="/" className="hover:text-ink">Explore</Link>
          <Link to="/listings/new" className="hover:text-ink">Add a listing</Link>
        </nav>
        <p>© 2026 Wanderlust</p>
      </div>
    </footer>
  );
}
