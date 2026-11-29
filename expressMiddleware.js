const Listing = require("./models/listing");
const Review = require("./models/reviews");
const ExpressError = require('./utils/ExpressError.js');
const   {listingSchema ,reviewSchema} = require("./schema.js");
const { sendError } = require("./utils/sendJson.js");


module.exports.isloggedin = (req, res, next)=>{
      
      if(!req.isAuthenticated())
    {
        //redirect url
        req.session.redirectUrl = req.originalUrl;
        req.flash("error", "you must log in!");
         return res.redirect("/login");
    }
    next();
    
}


module.exports.saveRedirectUrl = (req , res, next) => {
  if(req.session.redirectUrl){
    res.locals.redirectUrl = req.session.redirectUrl;

  }
  next();
  
}

module.exports.isOwner =  async(req, res ,next) =>{
    let {id} = req.params;
    let listing = await Listing.findById(id);
    if(!listing.owner._id.equals(res.locals.currUser._id)){
        req.flash("error", "you dont have permission to edit");
        return res.redirect(`/listings/${id}`);
    }
    next();
}


module.exports.validateListing = (req, res, next) => {
    let { error } = listingSchema.validate(req.body);
    if (error) {
        let errMsg = error.details.map((el) => el.message).join(",");
        throw new ExpressError(400, errMsg);
    } else {
        next();
    }
};



module.exports.validateReview = (req, res, next) => {
    let { error } = reviewSchema.validate(req.body);
    if (error) {
        let errMsg = error.details.map((el) => el.message).join(",");
        throw new ExpressError(400, errMsg);
    } else {
        next();
    }
};


module.exports.isReviewAuthor =  async(req, res ,next) =>{
    let {id,  reviewID } = req.params;
    let review = await Review.findById(reviewID);
    if(!review.author._id.equals(res.locals.currUser._id)){
        req.flash("error", "you dont have permission to edit");
        return res.redirect(`/listings/${id}`);
    }
    next();
}

function ownerId(doc) {
    if (!doc) {
        return null;
    }
    return doc._id || doc;
}

module.exports.isApiLoggedIn = (req, res, next) => {
    if (!req.isAuthenticated()) {
        return sendError(res, 401, "You must be logged in to continue.");
    }
    next();
};

module.exports.isApiOwner = async (req, res, next) => {
    const { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
        return sendError(res, 404, "Listing not found.");
    }
    if (!listing.owner || !ownerId(listing.owner).equals(req.user._id)) {
        return sendError(res, 403, "You do not have permission to change this listing.");
    }
    req.listing = listing;
    next();
};

module.exports.isApiReviewAuthor = async (req, res, next) => {
    const { id, reviewId, reviewID } = req.params;
    const review = await Review.findById(reviewId || reviewID);
    if (!review) {
        return sendError(res, 404, "Review not found.");
    }
    if (!review.author || !ownerId(review.author).equals(req.user._id)) {
        return sendError(res, 403, "You do not have permission to delete this review.");
    }
    req.review = review;
    req.listingId = id;
    next();
};

module.exports.normalizeListingBody = (req, res, next) => {
    if (!req.body) {
        req.body = {};
    }
    if (!req.body.listing) {
        req.body.listing = {
            title: req.body.title,
            description: req.body.description,
            price: req.body.price,
            country: req.body.country,
            location: req.body.location,
            category: req.body.category,
        };
    }
    // multipart fields arrive flat; drop the originals so validation sees only "listing".
    req.body = { listing: req.body.listing };
    if (req.body.listing.category === "") {
        delete req.body.listing.category;
    }
    next();
};

module.exports.validateApiListing = (req, res, next) => {
    const { error } = listingSchema.validate(req.body);
    if (error) {
        const errMsg = error.details.map((el) => el.message).join(", ");
        return sendError(res, 400, errMsg);
    }
    next();
};

module.exports.validateApiReview = (req, res, next) => {
    const { error } = reviewSchema.validate(req.body);
    if (error) {
        const errMsg = error.details.map((el) => el.message).join(", ");
        return sendError(res, 400, errMsg);
    }
    next();
};

