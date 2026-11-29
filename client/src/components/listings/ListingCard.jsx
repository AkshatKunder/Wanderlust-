import { Link } from "react-router-dom";
import { MapPin, Star } from "lucide-react";
import { CATEGORIES } from "../../data/categories";
import { formatPrice, listingAlt } from "../../utils/format";
import Photo from "../ui/Photo";

export default function ListingCard({ listing }) {
  const category = CATEGORIES.find((item) => item.id === listing.category)?.label;

  return (
    <Link
      to={`/listings/${listing.id}`}
      className="panel group flex animate-rise flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-lift"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <Photo
          src={listing.image?.url}
          alt={listingAlt(listing)}
          width={640}
          className="h-full w-full transition duration-500 group-hover:scale-105"
        />
        {category ? (
          <span className="absolute left-3 top-3 rounded-full bg-black/65 px-3 py-1 text-xs font-semibold text-white">
            {category}
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="line-clamp-2 min-w-0 font-semibold leading-snug break-words">{listing.title}</h3>
          {listing.reviewCount > 0 ? (
            <span
              className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold"
              aria-label={`Rated ${listing.avgRating} out of 5`}
            >
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {listing.avgRating}
            </span>
          ) : (
            <span className="shrink-0 rounded-full bg-sand px-2 py-0.5 text-xs font-semibold text-accent">New</span>
          )}
        </div>
        <p className="flex items-center gap-1 text-sm text-muted">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{listing.location}, {listing.country}</span>
        </p>
        <p className="mt-auto pt-2">
          <span className="text-lg font-bold">{formatPrice(listing.price)}</span>
          <span className="text-sm text-muted"> / night</span>
        </p>
      </div>
    </Link>
  );
}
