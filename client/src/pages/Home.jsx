import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Plus } from "lucide-react";
import { api } from "../services/api";
import { CATEGORIES } from "../data/categories";
import { listingAlt } from "../utils/format";
import { usePageTitle } from "../hooks/usePageTitle";
import CategoryChips from "../components/listings/CategoryChips";
import ListingCard from "../components/listings/ListingCard";
import ListingSkeleton from "../components/listings/ListingSkeleton";
import SearchBar from "../components/listings/SearchBar";
import EmptyState from "../components/ui/EmptyState";
import ErrorState from "../components/ui/ErrorState";
import Photo from "../components/ui/Photo";

const SORTS = {
  price_asc: (a, b) => a.price - b.price,
  price_desc: (a, b) => b.price - a.price,
  rating: (a, b) => b.avgRating - a.avgRating,
};

export default function Home() {
  usePageTitle();
  const [params, setParams] = useSearchParams();
  const q = params.get("q") || "";
  const category = params.get("category") || "trending";
  const sort = params.get("sort") || "";
  const [search, setSearch] = useState(q);
  const [listings, setListings] = useState([]);
  const [hero, setHero] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setSearch(q);
  }, [q]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    api
      .getListings({ q, category })
      .then((data) => {
        if (!cancelled) {
          setListings(data);
          // Keep the first photo so the hero does not change while filtering.
          setHero((current) => current || data.find((listing) => listing.image?.url) || null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [q, category, attempt]);

  function updateParams(next) {
    const merged = new URLSearchParams(params);
    Object.entries(next).forEach(([key, value]) => {
      if (value) {
        merged.set(key, value);
      } else {
        merged.delete(key);
      }
    });
    setParams(merged, { preventScrollReset: true });
  }

  const sorted = SORTS[sort] ? [...listings].sort(SORTS[sort]) : listings;
  const filtered = Boolean(q) || category !== "trending";
  const label = CATEGORIES.find((item) => item.id === category)?.label;
  const heading = q ? `Results for “${q}”` : filtered && label ? `${label} stays` : "Explore stays";

  return (
    <div className="space-y-7">
      <section className="grid overflow-hidden rounded-[2rem] bg-sand md:grid-cols-[1.1fr_0.9fr]">
        <div className="flex min-w-0 flex-col justify-center px-5 py-9 md:px-10 md:py-16">
          <h1 className="text-4xl font-bold leading-[1.08] tracking-tight md:text-5xl">
            Distinctive homes for slower travel
          </h1>
          <p className="mt-4 max-w-md text-lg text-muted">
            Find a place worth staying in, and hosts who would love to have you.
          </p>
          <div className="mt-7 max-w-lg">
            <SearchBar value={search} onChange={setSearch} onSubmit={(value) => updateParams({ q: value.trim() })} />
          </div>
        </div>
        <div className="relative hidden min-h-96 md:block">
          {hero ? (
            <Link to={`/listings/${hero.id}`} className="group absolute inset-0 -outline-offset-4">
              <Photo src={hero.image.url} alt={listingAlt(hero)} width={1200} eager className="h-full w-full" />
              <span className="absolute bottom-5 left-5 right-5 truncate rounded-2xl bg-black/65 px-4 py-3 text-sm font-semibold text-white transition group-hover:bg-black/80">
                {hero.title}
                <span className="font-normal"> in {hero.location}</span>
              </span>
            </Link>
          ) : loading ? (
            <div className="absolute inset-0 animate-pulse bg-line" />
          ) : null}
        </div>
      </section>

      <CategoryChips value={category} onChange={(id) => updateParams({ category: id === "trending" ? "" : id })} />

      <section aria-busy={loading}>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-2xl font-bold tracking-tight break-words">{heading}</h2>
            <p className="text-sm text-muted" aria-live="polite">
              {loading ? "Loading stays..." : error ? "" : `${listings.length} ${listings.length === 1 ? "stay" : "stays"}`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {filtered ? (
              <button type="button" className="btn btn-ghost" onClick={() => updateParams({ q: "", category: "" })}>
                Clear filters
              </button>
            ) : null}
            <select
              aria-label="Sort stays"
              value={SORTS[sort] ? sort : ""}
              onChange={(event) => updateParams({ sort: event.target.value })}
              className="min-h-11 rounded-full border border-line bg-surface px-4 text-sm font-semibold"
            >
              <option value="">Recommended</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
              <option value="rating">Top rated</option>
            </select>
          </div>
        </div>

        {loading ? <ListingSkeleton /> : null}
        {!loading && error ? <ErrorState message={error} onRetry={() => setAttempt((count) => count + 1)} /> : null}
        {!loading && !error && listings.length === 0 ? (
          <EmptyState
            title={filtered ? "No stays match that search" : "No stays yet"}
            message={filtered ? "Try another destination, or browse a different category." : "Be the first to share a place."}
            action={
              filtered ? (
                <button type="button" className="btn btn-primary" onClick={() => updateParams({ q: "", category: "" })}>
                  Show all stays
                </button>
              ) : (
                <Link to="/listings/new" className="btn btn-primary">
                  <Plus className="h-4 w-4" />
                  Add a listing
                </Link>
              )
            }
          />
        ) : null}
        {!loading && !error && listings.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {sorted.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        ) : null}
      </section>
    </div>
  );
}
