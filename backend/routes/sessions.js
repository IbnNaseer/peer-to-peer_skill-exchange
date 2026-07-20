const express = require('express');
const router = express.Router();
const Session = require('../models/Session');
const Transaction = require('../models/Transaction');
const User = require('../models/User');
const auth = require('../middleware/auth');

// Create session request
router.post('/', auth, async (req, res) => {
  try {
    const { teacherId, skill, message } = req.body;
    const session = new Session({
      teacherId,
      learnerId: req.user.id,
      skill,
      message
    });
    await session.save();
    res.status(201).json(session);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get my sessions
router.get('/my', auth, async (req, res) => {
  try {
    const sessions = await Session.find({
      $or: [{ teacherId: req.user.id }, { learnerId: req.user.id }]
    })
    .populate('teacherId', 'name photo')
    .populate('learnerId', 'name photo');
    res.json(sessions);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Confirm session (Teacher sets date and link)
router.put('/:id/confirm', auth, async (req, res) => {
  try {
    const { meetingDate, meetingLink } = req.body;
    const session = await Session.findByIdAndUpdate(
      req.params.id,
      { status: 'confirmed', meetingDate, meetingLink },
      { returnDocument: 'after' }
    );
    res.json(session);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Complete session + transfer credits
router.put('/:id/complete', auth, async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);
    if (!session) return res.status(404).json({ message: 'Session not found' });

    // Prevent completing already completed sessions
    if (session.status === 'completed') {
      return res.status(400).json({ message: 'Session already completed' });
    }

    // Update session status
    session.status = 'completed';
    await session.save();

    // Deduct 1 credit from learner
    await User.findByIdAndUpdate(session.learnerId, { $inc: { credits: -1 } });

    // Add 1 credit to teacher
    await User.findByIdAndUpdate(session.teacherId, { $inc: { credits: 1 } });

    // Create transaction records
    await Transaction.create({
      fromUserId: session.learnerId,
      toUserId: session.teacherId,
      sessionId: session._id,
      amount: 1,
      type: 'spent'
    });

    await Transaction.create({
      fromUserId: session.learnerId,
      toUserId: session.teacherId,
      sessionId: session._id,
      amount: 1,
      type: 'earned'
    });

    res.json({ message: 'Session completed and credits transferred' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});
// Cancel session
router.put('/:id/cancel', auth, async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);
    if (!session) return res.status(404).json({ message: 'Session not found' });

    if (session.status === 'cancelled' || session.status === 'completed') {
      return res.status(400).json({ message: 'Session cannot be cancelled' });
    }

    const previousStatus = session.status;
    session.status = 'cancelled';
    await session.save();

    // If it was confirmed and the caller is the learner, perform credit penalty
    if (previousStatus === 'confirmed' && session.learnerId.toString() === req.user.id) {
      // Deduct 1 credit from learner
      await User.findByIdAndUpdate(session.learnerId, { $inc: { credits: -1 } });
      
      // Add 1 credit to teacher
      await User.findByIdAndUpdate(session.teacherId, { $inc: { credits: 1 } });
      
      // Create transaction records
      await Transaction.create({
        fromUserId: session.learnerId,
        toUserId: session.teacherId,
        sessionId: session._id,
        amount: 1,
        type: 'spent'
      });
      
      await Transaction.create({
        fromUserId: session.learnerId,
        toUserId: session.teacherId,
        sessionId: session._id,
        amount: 1,
        type: 'earned'
      });
    }

    res.json(session);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});
// Update meeting link
router.put('/:id/link', auth, async (req, res) => {
  try {
    const { meetingLink } = req.body;
    const session = await Session.findById(req.params.id);
    
    if (!session) return res.status(404).json({ message: 'Session not found' });
    
    if (session.teacherId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Only teacher can update the link' });
    }

    session.meetingLink = meetingLink;
    await session.save();
    
    res.json(session);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;