const express = require('express');
const router = express.Router();
const Session = require('../models/Session');
const Transaction = require('../models/Transaction');
const User = require('../models/User');
const auth = require('../middleware/auth');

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

router.put('/:id/complete', auth, async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);
    if (!session) return res.status(404).json({ message: 'Session not found' });

    if (session.status === 'completed') {
      return res.status(400).json({ message: 'Session already completed' });
    }

    session.status = 'completed';
    await session.save();

    await User.findByIdAndUpdate(session.learnerId, { $inc: { credits: -1 } });
    await User.findByIdAndUpdate(session.teacherId, { $inc: { credits: 1 } });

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

    if (previousStatus === 'confirmed' && session.learnerId.toString() === req.user.id) {
      await User.findByIdAndUpdate(session.learnerId, { $inc: { credits: -1 } });
      await User.findByIdAndUpdate(session.teacherId, { $inc: { credits: 1 } });
      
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