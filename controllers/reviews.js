const Campground = require('../models/campground');
const Review = require('../models/review');

module.exports.createReview = async (req, res) => {
  try {
    const campground = await Campground.findById(req.params.id);
    if (!campground) {
      return res.status(404).send('Campground not found');
    }

    const review = new Review(req.body.review);
    campground.reviews.push(review);
    review.author = req.user._id;
    await review.save();
    await campground.save();

    req.flash('success', 'created new Review');
    res.redirect(`/campgrounds/${campground._id}`);
  } catch (err) {
    console.error(err);
    res.status(500).send('Something went wrong while creating the review');
  }
}


module.exports.deleteReview = async (req, res) => {
  const { id, reviewId } = req.params;

  const review = await Review.findById(reviewId);
  if (!review) {
    req.flash('error', 'Review not found');
    return res.redirect(`/campgrounds/${id}`);
  }

  // 🚫 Permission check: Only review author can delete
  if (!review.author.equals(req.user._id)) {
    req.flash('error', 'You do not have permission to delete this review');
    return res.redirect(`/campgrounds/${id}`);
  }

  // ✅ If author matches, delete from both collections
  await Campground.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });
  await Review.findByIdAndDelete(reviewId);

  req.flash('success', 'Successfully deleted review!');
  res.redirect(`/campgrounds/${id}`);
}