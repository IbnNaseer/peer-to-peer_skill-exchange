const express = require('express');
const router = express.Router();
const Review = require('../models/Review');
const User = require('../models/User');
const auth = require('../middleware/auth');

// Submit review
router.post('/', auth, async (req, res) => {
  try {
    const { sessionId, revieweeId, rating, comment } = req.body;

    const review = new Review({
      sessionId,
      reviewerId: req.user.id,
      revieweeId,
      rating,
      comment
    });

    await review.save();

    // Update user average rating
    const reviews = await Review.find({ revieweeId });
    const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    await User.findByIdAndUpdate(revieweeId, { rating: avgRating.toFixed(1) });

    res.status(201).json(review);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get reviews for a user
router.get('/:userId', async (req, res) => {
  try {
    const reviews = await Review.find({ revieweeId: req.params.userId })
      .populate('reviewerId', 'name photo');
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;