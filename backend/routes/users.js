const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Review = require('../models/Review');
const auth = require('../middleware/auth');

// Get all users (optionally filtered by ?skill=)
router.get('/', async (req, res) => {
  try {
    const { skill } = req.query;
    let query = {};

    if (skill && skill.trim() !== '') {
      const regex = new RegExp(skill.trim(), 'i');
      query = {
        $or: [
          { skillsHave: { $elemMatch: regex } },
          { skillsWant: { $elemMatch: regex } },
          { name: regex }
        ]
      };
    }

    const users = await User.find(query).select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user by ID
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update user profile (including base64 photo)
router.put('/:id', auth, async (req, res) => {
  try {
    const { name, bio, skillsHave, skillsWant, photo } = req.body;

    const updateData = {
      name,
      bio,
      skillsHave: skillsHave ? skillsHave.split(',').map(s => s.trim()) : [],
      skillsWant: skillsWant ? skillsWant.split(',').map(s => s.trim()) : [],
    };

    if (photo) updateData.photo = photo;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    ).select('-password');

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get reviews for a user
router.get('/:id/reviews', async (req, res) => {
  try {
    const reviews = await Review.find({ revieweeId: req.params.id })
      .populate('reviewerId', 'name photo');
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;