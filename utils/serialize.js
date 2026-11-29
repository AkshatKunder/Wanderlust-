const { inferCategory } = require("./categories");

function publicUser(user) {
  if (!user) {
    return null;
  }

  return {
    id: String(user._id),
    username: user.username,
  };
}

// Includes private fields; only send this to the user it describes.
function currentUser(user) {
  return user ? { ...publicUser(user), email: user.email || null } : null;
}

function publicReview(review) {
  return {
    id: String(review._id),
    comment: review.comment,
    rating: review.rating,
    createdAt: review.createAt || review.createdAt || null,
    author: publicUser(review.author),
  };
}

function reviewStats(reviews = []) {
  const ratings = reviews
    .map((review) => Number(review.rating))
    .filter((rating) => Number.isFinite(rating) && rating > 0);
  const reviewCount = ratings.length;
  const avgRating = reviewCount
    ? Math.round((ratings.reduce((sum, rating) => sum + rating, 0) / reviewCount) * 10) / 10
    : 0;

  return { avgRating, reviewCount };
}

function publicListing(listing, { includeReviews = false } = {}) {
  const reviews = listing.reviews || [];
  const populatedReviews = reviews.filter((review) => review && typeof review === "object" && review.rating !== undefined);
  const { avgRating, reviewCount } = reviewStats(populatedReviews);

  const payload = {
    id: String(listing._id),
    title: listing.title,
    description: listing.description,
    image: listing.image
      ? { url: listing.image.url }
      : { url: "" },
    price: listing.price,
    location: listing.location,
    country: listing.country,
    category: listing.category || inferCategory(listing),
    owner: publicUser(listing.owner),
    avgRating,
    reviewCount,
  };

  if (includeReviews) {
    payload.reviews = populatedReviews.map(publicReview);
  }

  return payload;
}

module.exports = {
  publicUser,
  currentUser,
  publicReview,
  publicListing,
  reviewStats,
};
