import { Star } from "lucide-react";

export default function StarRating({
  value = 0,
  onChange,
  readOnly = false,
  size = "md",
  name = "rating",
}) {
  const sizes = {
    sm: "h-4 w-4",
    md: "h-5 w-5",
    lg: "h-7 w-7",
  };
  const iconClass = sizes[size] || sizes.md;

  if (readOnly) {
    return (
      <div className="flex items-center gap-0.5" role="img" aria-label={`${value} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${iconClass} ${star <= Math.round(value) ? "fill-amber-400 text-amber-400" : "text-line"}`}
          />
        ))}
      </div>
    );
  }

  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium text-ink">Rating</legend>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => {
          const selected = star <= value;
          return (
            <label key={star} className="cursor-pointer rounded-lg p-1.5 has-focus-visible:outline-2 has-focus-visible:outline-accent">
              <input
                className="sr-only"
                type="radio"
                name={name}
                value={star}
                checked={value === star}
                onChange={() => onChange(star)}
              />
              <span className="sr-only">{star} star{star === 1 ? "" : "s"}</span>
              <Star
                className={`${iconClass} transition ${selected ? "fill-amber-400 text-amber-400" : "text-muted hover:text-amber-300"}`}
              />
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
