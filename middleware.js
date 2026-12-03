const Listing = require("./models/listing.js");


const {listingSchema , reviewSchema } = require("./schema.js");
const ExpressError = require("./utils/ExpressError.js");



module.exports.isLoggedIn = (req, res, next) => {

    console.log("URL:", req.originalUrl);
    console.log("Login Status:", req.isAuthenticated());

    if (!req.isAuthenticated()) {
        req.session.redirectUrl = req.originalUrl;
        req.flash("error", "You must be logged in!");
        return res.redirect("/login");
    }

    next();
};


const Review = require("./models/review.js");

module.exports.isReviewOwner = async (req, res, next) => {
    try {
        let { id, reviewId } = req.params;
        let review = await Review.findById(reviewId);

        if (!review) {
            req.flash("error", "Review does not exist!");
            return res.redirect(`/listings/${id}`);
        }

        if (!review.author || !review.author.equals(req.user._id)) {
            req.flash("error", "You are not the owner of this review!");
            return res.redirect(`/listings/${id}`);
        }

        next();
    } catch (err) {
        next(err);
    }
};
module.exports.saveRedirectUrl = (req, res, next) => {
    if(req.session.redirectUrl)
    {
        res.locals.redirectUrl = req.session.redirectUrl;
    }
    next();
};
module.exports.isOwner = async (req, res, next) => {
    try {
        let { id } = req.params;
        let listing = await Listing.findById(id);

        if (!listing.owner || !listing.owner.equals(req.user._id)) {
            req.flash("error", "You are not the owner of this listing!");
            return res.redirect(`/listings/${id}`);
        }

        next();
    } catch (err) {
        next(err);
    }
};

module.exports.validateListing = (req, res, next) => {
    
        let{ error} = listingSchema.validate(req.body);
    
       if(error)
       {
        // comined error details
        let errMsg = error.details.map((el)=>el.message).join(",");
        throw new ExpressError(400,errMsg);
       }else{
        next();
       }
    };

   module.exports.validateReview = (req,res,next)=>
    {
        let{ error} = reviewSchema.validate(req.body);
    
       if(error)
       {
        // comined error details
        let errMsg = error.details.map((el)=>el.message).join(",");
        throw new ExpressError(400,errMsg);
       }else{
        next();
       }
    };
    