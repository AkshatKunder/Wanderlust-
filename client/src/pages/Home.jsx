import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../services/api";
import CategoryChips from "../components/listings/CategoryChips";
import ListingCard from "../components/listings/ListingCard";
import ListingSkeleton from "../components/listings/ListingSkeleton";
import SearchBar from "../components/listings/SearchBar";
import EmptyState from "../components/ui/EmptyState";
import ErrorState from "../components/ui/ErrorState";

export default function Home() {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") || "";
  const category = params.get("category") || "trending";
  const [search, setSearch] = useState(q);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
  }, [q, category]);

  function updateParams(next) {
    const merged = new URLSearchParams(params);
    Object.entries(next).forEach(([key, value]) => {
      if (value) {
        merged.set(key, value);
      } else {
        merged.delete(key);
      }
    });
    setParams(merged);
  }

  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-[2rem] bg-sand px-6 py-10 md:px-10 md:py-14">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-muted">Wanderlust stays</p>
        <h1 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-ink md:text-4xl">
          Distinctive homes for slower travel
        </h1>
        <p className="mt-3 max-w-xl text-muted">
          Browse hand-picked cottages, city lofts, mountain cabins, and seaside villas. Search by title, city, or country.
        </p>
        <div className="mt-6 max-w-xl">
          <SearchBar
            value={search}
            onChange={setSearch}
            onSubmit={(value) => updateParams({ q: value.trim() })}
          />
        </div>
      </section>

      <CategoryChips value={category} onChange={(id) => updateParams({ category: id === "trending" ? "" : id })} />

      {loading ? <ListingSkeleton /> : null}
      {!loading && error ? <ErrorState message={error} onRetry={() => updateParams({ q, category })} /> : null}
      {!loading && !error && listings.length === 0 ? (
        <EmptyState
          title="No stays match that search"
          message="Try another destination, or browse a different category."
        />
      ) : null}
      {!loading && !error && listings.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {listings.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      ) : null}
    </div>
  );
}
