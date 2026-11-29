const express = require("express");
const router = express.Router();
const WrapAsync = require("../../utils/WrapAsync");
const listingController = require("../../controllers/api/listings");
const reviewController = require("../../controllers/api/reviews");
const { storage } = require("../../cloudConfig");
const multer = require("multer");
const {
  isApiLoggedIn,
  isApiOwner,
  isApiReviewAuthor,
  normalizeListingBody,
  validateApiListing,
  validateApiReview,
} = require("../../expressMiddleware");

const upload = multer({ storage });
const listingImage = upload.fields([
  { name: "image", maxCount: 1 },
  { name: "listing[image]", maxCount: 1 },
]);

router
  .route("/")
  .get(WrapAsync(listingController.index))
  .post(
    isApiLoggedIn,
    listingImage,
    normalizeListingBody,
    validateApiListing,
    WrapAsync(listingController.create)
  );

router
  .route("/:id")
  .get(WrapAsync(listingController.show))
  .patch(
    isApiLoggedIn,
    WrapAsync(isApiOwner),
    listingImage,
    normalizeListingBody,
    validateApiListing,
    WrapAsync(listingController.update)
  )
  .delete(isApiLoggedIn, WrapAsync(isApiOwner), WrapAsync(listingController.destroy));

router.post(
  "/:id/reviews",
  isApiLoggedIn,
  validateApiReview,
  WrapAsync(reviewController.create)
);

router.delete(
  "/:id/reviews/:reviewId",
  isApiLoggedIn,
  WrapAsync(isApiReviewAuthor),
  WrapAsync(reviewController.destroy)
);

module.exports = router;
