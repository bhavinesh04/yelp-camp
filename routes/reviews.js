const express = require('express');
const router = express.Router({mergeParams : true});
const Campground = require('../models/campground');
const Review = require('../models/review');
const  Reviews = require('../controllers/reviews');
// const { reviewSchema } = require('../schemas');
const { validateReview,isLoggedIn, isReviewAuthor } = require('../middleware');
const catchAsync = require('../utils/catchAsync');
const review = require('../models/review');


// ✅ Create a new review
router.post('/',isLoggedIn, validateReview, catchAsync(Reviews.createReview));

// ✅ Delete a review (only author can actually delete)
router.delete('/:reviewId', isLoggedIn,isReviewAuthor, catchAsync(Reviews.deleteReview));

module.exports = router;
