export const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatPrice(value) {
  const amount = Number(value) || 0;
  return inr.format(amount);
}

export function formatDate(value) {
  if (!value) {
    return "";
  }
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function listingAlt(listing) {
  if (!listing) {
    return "Vacation listing";
  }
  return `${listing.title} in ${listing.location}, ${listing.country}`;
}
