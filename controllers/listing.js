const Listing = require("../models/listing.js");

const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");

const mapToken = process.env.MAP_Token;

const geocodingClient = mbxGeocoding({
    accessToken: mapToken
});

module.exports.index = async (req, res) => {
    const allListings = await Listing.find({});
    res.render("listings/index.ejs", { allListings });
};

module.exports.renderNewForm = (req, res) => {
    res.render("listings/new.ejs");
};

module.exports.show = async (req, res) => {
    let { id } = req.params;

    const listing = await Listing.findById(id)
        .populate({
            path: "reviews",
            populate: { path: "author" }
        })
        .populate({ path: "owner" });

    if (!listing) {
        req.flash("error", "Listing you requested does not exist!");
        return res.redirect("/listings");
    }

    res.render("listings/show.ejs", { listing });
};

// Create listing
module.exports.create = async (req, res) => {

    let response = await geocodingClient.forwardGeocode({
        query: `${req.body.listing.location}, ${req.body.listing.country}`,
        limit: 1
    }).send();

    if (!response.body.features.length) {
        req.flash("error", "Location not found!");
        return res.redirect("/listings/new");
    }

    let newListing = new Listing(req.body.listing);

    newListing.owner = req.user._id;

    if (req.file) {
        newListing.image = {
            url: req.file.path,
            filename: req.file.filename
        };
    }

    // Save Mapbox coordinates
    newListing.geometry = response.body.features[0].geometry;

    let savedListing = await newListing.save();

    console.log(savedListing);

    req.flash("success", "New Listing Created!");
    res.redirect("/listings");
};

// Edit listing
module.exports.editListing = async (req, res) => {

    let { id } = req.params;

    const listing = await Listing.findById(id);

    if (!listing) {
        req.flash("error", "Listing does not exist!");
        return res.redirect("/listings");
    }

    let orginalImageurl = listing.image?.url || "";

    if (orginalImageurl.includes("res.cloudinary.com")) {
        orginalImageurl = orginalImageurl.replace(
            "/upload/",
            "/upload/w_250,c_fill,q_auto,f_auto/"
        );
    }

    res.render("listings/edit.ejs", {
        listing,
        orginalImageurl
    });
};

// Update listing
module.exports.updateListing = async (req, res) => {

    let { id } = req.params;

    let listing = await Listing.findByIdAndUpdate(id, {
        ...req.body.listing
    });

    if (typeof req.file !== "undefined") {
        listing.image = {
            url: req.file.path,
            filename: req.file.filename
        };
    }

    await listing.save();

    req.flash("success", "Listing updated successfully!");
    res.redirect(`/listings/${id}`);
};

// Delete listing
module.exports.deleteListing = async (req, res) => {

    let { id } = req.params;

    let deleted = await Listing.findByIdAndDelete(id);

    console.log(deleted);

    req.flash("success", "Listing deleted successfully!");
    res.redirect("/listings");
};