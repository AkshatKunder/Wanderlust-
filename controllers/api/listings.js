const Listing = require("../../models/listing");
const ExpressError = require("../../utils/ExpressError");
const { publicListing } = require("../../utils/serialize");
const { matchesCategory } = require("../../utils/categories");
const { sendData } = require("../../utils/sendJson");

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function uploadedFile(req) {
  if (req.file) {
    return req.file;
  }
  if (!req.files) {
    return null;
  }
  return req.files.image?.[0] || req.files["listing[image]"]?.[0] || null;
}

module.exports.index = async (req, res) => {
  const listings = await Listing.find({})
    .populate("owner", "username email")
    .populate("reviews", "rating");

  const query = (req.query.q || "").trim();
  const category = (req.query.category || "").trim();

  let filtered = listings;
  if (query) {
    const rx = new RegExp(escapeRegex(query), "i");
    filtered = filtered.filter(
      (listing) =>
        rx.test(listing.title || "") ||
        rx.test(listing.location || "") ||
        rx.test(listing.country || "")
    );
  }

  if (category) {
    filtered = filtered.filter((listing) => matchesCategory(listing, category));
  }

  if (category === "trending") {
    filtered = [...filtered].sort((a, b) => (b.reviews?.length || 0) - (a.reviews?.length || 0));
  }

  sendData(res, filtered.map((listing) => publicListing(listing)));
};

module.exports.show = async (req, res) => {
  const listing = await Listing.findById(req.params.id)
    .populate({
      path: "reviews",
      populate: { path: "author", select: "username email" },
    })
    .populate("owner", "username email");

  if (!listing) {
    throw new ExpressError(404, "Listing not found.");
  }

  sendData(res, publicListing(listing, { includeReviews: true }));
};

module.exports.create = async (req, res) => {
  const file = uploadedFile(req);
  if (!file) {
    throw new ExpressError(400, "Please upload a listing image.");
  }

  const listing = new Listing(req.body.listing);
  listing.image = { url: file.path, filename: file.filename };
  listing.owner = req.user._id;
  await listing.save();

  const populated = await Listing.findById(listing._id)
    .populate("owner", "username email")
    .populate("reviews", "rating");

  sendData(res, publicListing(populated, { includeReviews: true }), 201);
};

module.exports.update = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing }, { new: true });
  if (!listing) {
    throw new ExpressError(404, "Listing not found.");
  }

  const file = uploadedFile(req);
  if (file) {
    listing.image = { url: file.path, filename: file.filename };
    await listing.save();
  }

  const populated = await Listing.findById(listing._id)
    .populate({
      path: "reviews",
      populate: { path: "author", select: "username email" },
    })
    .populate("owner", "username email");

  sendData(res, publicListing(populated, { includeReviews: true }));
};

module.exports.destroy = async (req, res) => {
  const listing = await Listing.findByIdAndDelete(req.params.id);
  if (!listing) {
    throw new ExpressError(404, "Listing not found.");
  }
  sendData(res, { id: String(listing._id) });
};
