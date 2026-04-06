const Review = require('../models/Review');
const Restaurant = require('../models/Restaurant');

exports.createReview = async (req, res) => {
  try {
    const review = new Review(req.body);
    await review.save();

    // Update restaurant average rating
    const reviews = await Review.find({ restaurantId: req.body.restaurantId });
    const avgRating = reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length;
    await Restaurant.findByIdAndUpdate(req.body.restaurantId, { rating: avgRating.toFixed(1) });

    res.status(201).json(review);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.getReviewsByRestaurant = async (req, res) => {
  try {
    const reviews = await Review.find({ restaurantId: req.params.restaurantId })
      .populate('userId', 'name photo')
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
