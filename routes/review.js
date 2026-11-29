
const express = require("express");
const router = express.Router({ mergeParams: true });
const WrapAsync = require("../utils/WrapAsync.js");
const { validateReview, isloggedin, isReviewAuthor } = require("../expressMiddleware.js");
const reviewController = require("../controllers/review.js");

// Create review route
router.post("/", 
    isloggedin,
    validateReview, 
    WrapAsync(reviewController.createReview)
);

// Delete review route
router.delete("/:reviewID",
    isloggedin,
    isReviewAuthor,
    WrapAsync(reviewController.deleteReview)
);

module.exports = router;