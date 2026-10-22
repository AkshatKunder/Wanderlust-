import { Link } from "react-router-dom";
import { MapPin, Star } from "lucide-react";
import { formatPrice, listingAlt } from "../../utils/format";

export default function ListingCard({ listing }) {
  return (
    <Link
      to={`/listings/${listing.id}`}
      className="group overflow-hidden rounded-3xl bg-card shadow-[0_8px_30px_rgba(28,25,23,0.06)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_36px_rgba(28,25,23,0.1)]"
    >
      <div className="relative h-52 overflow-hidden">
        <img
          src={listing.image?.url}
          alt={listingAlt(listing)}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
      </div>
      <div className="space-y-2 p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-semibold leading-snug text-ink">{listing.title}</h3>
          {listing.reviewCount > 0 ? (
            <span className="inline-flex shrink-0 items-center gap-1 text-sm text-ink">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {listing.avgRating}
            </span>
          ) : (
            <span className="shrink-0 text-xs text-muted">New</span>
          )}
        </div>
        <p className="flex items-center gap-1 text-sm text-muted">
          <MapPin className="h-3.5 w-3.5" />
          {listing.location}, {listing.country}
        </p>
        <p className="text-sm text-ink">
          <span className="font-semibold">{formatPrice(listing.price)}</span>
          <span className="text-muted"> / night</span>
        </p>
      </div>
    </Link>
  );
}
