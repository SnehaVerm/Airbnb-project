const mongoose = require("mongoose");
const Review = require("./review");
const { required } = require("joi");

const listingSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: String,
  image: {
    url: String,
    filename: String,
  },
  price: Number,
  location: String,
  country: String,
  reviews: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Review",
    },
  ],
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  geometry:{
    type : {
    type : String,//don't do `{location :{type:String}}
    enum : ['Point'],//location type must be 'Ponit'
    required: true
  
  },
  coordinates :{
    type :[Number],
    required:true
  }
},


});
listingSchema.post("findOneAndDelete", async function (listing) {
  if (listing) {
    await Review.deleteMany({
      _id: {
        $in: listing.reviews,
      },
    });
  }
});
const Listing = mongoose.model("Listing", listingSchema);

module.exports = Listing;