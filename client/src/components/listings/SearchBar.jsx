import { Search, X } from "lucide-react";

export default function SearchBar({ value, onChange, onSubmit }) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(value);
      }}
      className="flex items-center gap-2 rounded-full border border-line bg-surface p-1.5 pl-5 shadow-soft focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/25"
      role="search"
    >
      <Search className="h-5 w-5 shrink-0 text-muted" />
      <label htmlFor="hero-search" className="sr-only">
        Search destinations
      </label>
      <input
        id="hero-search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Title, city, or country"
        className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted"
      />
      {value ? (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            onChange("");
            onSubmit("");
          }}
          className="flex h-11 w-9 shrink-0 items-center justify-center text-muted hover:text-ink"
        >
          <X className="h-4 w-4" />
        </button>
      ) : null}
      <button type="submit" className="btn btn-primary shrink-0">
        Search
      </button>
    </form>
  );
}
