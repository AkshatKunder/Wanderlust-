const express = require("express");
const router = express.Router();
const WrapAsync = require('../utils/WrapAsync.js');
const Listing = require('../models/listing.js');

const   {listingSchema ,reviewSchema} = require("../schema.js");
const {isloggedin, isOwner, validateListing} = require("../expressMiddleware.js");
const listingController = require("../controllers/listing.js");
const {storage} = require("../cloudConfig.js"); 
const mullter = require('multer');
const upload = mullter({storage});




router.get('/new', isloggedin, listingController.renderNewForm);

router.route('/')
.get(WrapAsync(listingController.index))
.post(
    isloggedin,
    validateListing,
    upload.single('listing[image]'),
    WrapAsync(listingController.createListing)
    
);

    

router.route('/:id')
.get(WrapAsync(listingController.showListing))
.put(
    isloggedin,
    isOwner,
    upload.single('listing[image]'),
    validateListing,
    WrapAsync(listingController.updateListing)
)
.delete(
    isloggedin,
    isOwner,
    WrapAsync(listingController.deleteListing)
);


router.get('/:id/edit', 
    isloggedin,
    isOwner,
    WrapAsync(listingController.renderEditForm));


module.exports = router ;
