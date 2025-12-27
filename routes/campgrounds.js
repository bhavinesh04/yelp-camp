const express = require('express');
const router = express.Router();
const campgrounds = require('../controllers/campgrounds');
const Campground = require('../models/campground');
const Review = require('../models/review');
const { validateReview } = require('../middleware');
const catchAsync = require('../utils/catchAsync');
const ExpressError= require('../utils/ExpressError');
const {isLoggedIn,isAuthor,validateCampground}= require('../middleware');
const Joi = require('joi');
const multer  = require('multer');
const { storage } = require('../cloudinary')
const upload = multer({ storage });

// ✅ Joi Validation Schema
const campgroundValidationSchema = Joi.object({
  campground: Joi.object({
    title: Joi.string().required(),
    price: Joi.number().min(0).required(),
    image: Joi.string().required(),
    location: Joi.string().required(),
    description: Joi.string().required()
  }).required()
});

router.route('/')
//   // ✅ Show all campgrounds
  .get( catchAsync(campgrounds.index))
  // ✅ Create new campground
  .post(isLoggedIn, validateCampground, upload.array('images'), catchAsync(campgrounds.createCampground));
 


    // ✅ New campground form
router.get('/new', isLoggedIn,campgrounds.renderNewForm );
 

router.route('/:id')
// ✅ Show specific campground
  .get( catchAsync(campgrounds.showCampground))
// ✅ Update campground
  .put(isLoggedIn,isAuthor,upload.array('images'), validateCampground, catchAsync(campgrounds.updateCampground))
// ✅ Delete campground
  .delete(isLoggedIn,isAuthor, catchAsync(campgrounds.deleteCampground));

  
// ✅ Edit form
  router.get('/:id/edit', isLoggedIn, isAuthor, catchAsync(campgrounds.editCampground));


// router.post('/', validateReview, catchAsync(async(req, res)=>{
//   console.log(req.params);
//     const campground = await Campground.findById(req.params.id);
//     const review = new Review(req.body.reveiw);
//     campground.reviews.push(review);
//     await review.save();
//     await campground.save();
//     res.redirect(`campgrounds/${id}`);
// }))



module.exports = router;
 