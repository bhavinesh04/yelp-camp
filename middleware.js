const { campgroundSchema, reviewSchema } = require('./schemas');
const ExpressError = require('./utils/ExpressError');
const Campground = require('./models/campground');
const Review = require('./models/review');


// ------------------------------------------------------
// ✅ Campground validation middleware
// ------------------------------------------------------
module.exports.validateCampground = (req, res, next) => {
  const { error } = campgroundSchema.validate(req.body);
  if (error) {
    const msg = error.details.map(el => el.message).join(',');
    throw new ExpressError(msg, 400);
  }
  next();
};


// ------------------------------------------------------
// ✅ Review validation middleware
// ------------------------------------------------------
module.exports.validateReview = (req, res, next) => {
  const { error } = reviewSchema.validate(req.body);
  if (error) {
    const msg = error.details.map(el => el.message).join(',');
    throw new ExpressError(msg, 400);
  }
  next();
};


// ------------------------------------------------------
// ✅ Check if user is logged in
// ------------------------------------------------------
module.exports.isLoggedIn = (req, res, next) => {
  if (!req.isAuthenticated()) {
    req.session.returnTo = req.originalUrl;
    req.flash('error', 'You must be signed in first!');
    return res.redirect('/login');
  }
  next();
};


// ------------------------------------------------------
// ✅ Save "returnTo" redirect path
// ------------------------------------------------------
module.exports.storeReturnTo = (req, res, next) => {
  if (req.session.returnTo) {
    res.locals.returnTo = req.session.returnTo;
  }
  next();
};


// ------------------------------------------------------
// ✅ Check if the current user is the campground author
// ------------------------------------------------------
module.exports.isAuthor = async (req, res, next) => {
  const { id } = req.params;
  const campground = await Campground.findById(id);

  if (!campground) {
    req.flash('error', 'Campground not found!');
    return res.redirect('/campgrounds');
  }

  if (!campground.author.equals(req.user._id)) {
    req.flash('error', 'You do NOT have permission to do that!');
    return res.redirect(`/campgrounds/${id}`);
  }

  next();
};


// ------------------------------------------------------
// ✅ Check if current user is the review author
// ------------------------------------------------------
module.exports.isReviewAuthor = async (req, res, next) => {
  const { id, reviewId } = req.params;
  const review = await Review.findById(reviewId);

  if (!review) {
    req.flash('error', 'Review not found!');
    return res.redirect(`/campgrounds/${id}`);
  }

  if (!review.author.equals(req.user._id)) {
    req.flash('error', 'You do NOT have permission to delete this review!');
    return res.redirect(`/campgrounds/${id}`);
  }

  next();
};
