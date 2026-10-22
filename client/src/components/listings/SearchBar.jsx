import { Search } from "lucide-react";

export default function SearchBar({ value, onChange, onSubmit, compact = false }) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit?.(value);
      }}
      className={`flex items-center gap-2 rounded-full border border-line bg-white ${compact ? "px-3 py-1.5" : "px-4 py-2 shadow-sm"}`}
      role="search"
    >
      <Search className="h-4 w-4 shrink-0 text-muted" />
      <label htmlFor={compact ? "nav-search" : "hero-search"} className="sr-only">
        Search destinations
      </label>
      <input
        id={compact ? "nav-search" : "hero-search"}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search title, city, or country"
        className="w-full bg-transparent text-sm outline-none placeholder:text-muted"
      />
    </form>
  );
}
