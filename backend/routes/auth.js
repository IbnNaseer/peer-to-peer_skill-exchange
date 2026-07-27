const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, skillsHave, skillsWant } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      name,
      email,
      password: hashedPassword,
      skillsHave: skillsHave ? skillsHave.split(',').map(s => s.trim()) : [],
      skillsWant: skillsWant ? skillsWant.split(',').map(s => s.trim()) : []
    });

    await user.save();

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({
      token,
      user: {
        _id: user._id,
        id: user._id,
        name: user.name,
        email: user.email,
        credits: user.credits,
        skillsHave: user.skillsHave,
        skillsWant: user.skillsWant,
        bio: user.bio,
        rating: user.rating,
        photo: user.photo
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.json({
      token,
      user: {
        _id: user._id,
        id: user._id,
        name: user.name,
        email: user.email,
        credits: user.credits,
        skillsHave: user.skillsHave,
        skillsWant: user.skillsWant,
        bio: user.bio,
        rating: user.rating,
        photo: user.photo
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.post('/social-login', async (req, res) => {
  try {
    const { provider } = req.body;

    const isGoogle = provider === 'google';
    const email = isGoogle ? 'google.user@skillexchange.com' : 'github.user@skillexchange.com';
    const defaultName = isGoogle ? 'Google User' : 'GitHub Developer';

    let user = await User.findOne({ email });

    if (!user) {
      const hashedPassword = await bcrypt.hash('SocialAuthPass2026!', 10);
      user = new User({
        name: defaultName,
        email,
        password: hashedPassword,
        bio: isGoogle ? 'Signed in via Google Workspace.' : 'Open source contributor signed in via GitHub.',
        skillsHave: isGoogle ? ['Web Development', 'UI Design'] : ['Python', 'Git & DevOps'],
        skillsWant: isGoogle ? ['Data Science', 'Spanish'] : ['React.js', 'Public Speaking'],
        credits: 5,
        rating: 4.8
      });
      await user.save();
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.json({
      token,
      user: {
        _id: user._id,
        id: user._id,
        name: user.name,
        email: user.email,
        credits: user.credits,
        skillsHave: user.skillsHave,
        skillsWant: user.skillsWant,
        bio: user.bio,
        rating: user.rating,
        photo: user.photo
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Social authentication failed', error: error.message });
  }
});

router.get('/me', require('../middleware/auth'), async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;