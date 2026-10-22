const Review = require("../../models/reviews");
const Listing = require("../../models/listing");
const ExpressError = require("../../utils/ExpressError");
const { publicListing } = require("../../utils/serialize");
const { sendData } = require("../../utils/sendJson");

async function populatedListing(id) {
  return Listing.findById(id)
    .populate({
      path: "reviews",
      populate: { path: "author", select: "username email" },
    })
    .populate("owner", "username email");
}

module.exports.create = async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) {
    throw new ExpressError(404, "Listing not found.");
  }

  const review = new Review(req.body.review);
  review.author = req.user._id;
  listing.reviews.push(review);
  await review.save();
  await listing.save();

  const populated = await populatedListing(listing._id);
  sendData(res, publicListing(populated, { includeReviews: true }), 201);
};

module.exports.destroy = async (req, res) => {
  const { id, reviewId } = req.params;
  const listing = await Listing.findById(id);
  if (!listing) {
    throw new ExpressError(404, "Listing not found.");
  }

  await Listing.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });
  await Review.findByIdAndDelete(reviewId);

  const populated = await populatedListing(id);
  sendData(res, publicListing(populated, { includeReviews: true }));
};
