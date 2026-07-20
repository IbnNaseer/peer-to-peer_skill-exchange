const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const auth = require('../middleware/auth');

// Get current credit balance
router.get('/my', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('credits');
    res.json({ credits: user.credits });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get transaction history
router.get('/history', auth, async (req, res) => {
  try {
    const transactions = await Transaction.find({
      $or: [{ fromUserId: req.user.id }, { toUserId: req.user.id }]
    })
    .populate('fromUserId', 'name')
    .populate('toUserId', 'name')
    .sort({ createdAt: -1 });
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;