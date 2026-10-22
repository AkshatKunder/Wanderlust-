const CATEGORIES = [
  { id: "trending", label: "Trending" },
  { id: "rooms", label: "Rooms", keywords: ["room", "loft", "apartment", "studio", "penthouse", "brownstone"] },
  { id: "cities", label: "Cities", keywords: ["city", "downtown", "urban", "boston", "miami", "new york", "los angeles", "dubai"] },
  { id: "mountains", label: "Mountains", keywords: ["mountain", "aspen", "banff", "rockies", "highlands", "himalaya"] },
  { id: "pools", label: "Pools", keywords: ["pool", "infinity"] },
  { id: "camping", label: "Camping", keywords: ["camp", "treehouse", "cabin", "retreat"] },
  { id: "boats", label: "Boats", keywords: ["boat", "sail", "overwater", "island", "maldives"] },
  { id: "beach", label: "Beach", keywords: ["beach", "ocean", "sea", "coast", "bungalow", "malibu", "bali", "cancun"] },
  { id: "castles", label: "Castles", keywords: ["castle", "villa", "palace", "historic"] },
  { id: "tropical", label: "Tropical", keywords: ["tropical", "palm", "phuket", "fiji", "costa rica"] },
];

const CATEGORY_IDS = CATEGORIES.map((category) => category.id);

function listingText(listing) {
  return [listing.title, listing.description, listing.location, listing.country, listing.category]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function inferCategory(listing) {
  if (listing.category && CATEGORY_IDS.includes(listing.category) && listing.category !== "trending") {
    return listing.category;
  }

  const haystack = listingText(listing);
  const match = CATEGORIES.find(
    (category) => category.keywords && category.keywords.some((keyword) => haystack.includes(keyword))
  );
  return match ? match.id : "rooms";
}

function matchesCategory(listing, categoryId) {
  if (!categoryId || categoryId === "trending") {
    return true;
  }

  if (listing.category === categoryId) {
    return true;
  }

  const category = CATEGORIES.find((item) => item.id === categoryId);
  if (!category?.keywords) {
    return false;
  }

  const haystack = listingText(listing);
  return category.keywords.some((keyword) => haystack.includes(keyword));
}

module.exports = {
  CATEGORIES,
  CATEGORY_IDS,
  inferCategory,
  matchesCategory,
};
