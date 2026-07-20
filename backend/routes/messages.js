const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const Session = require('../models/Session');
const auth = require('../middleware/auth');

// Get all messages for a specific session
router.get('/:sessionId', auth, async (req, res) => {
  try {
    const { sessionId } = req.params;

    // Optional: verify the user is part of the session
    const session = await Session.findById(sessionId);
    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }
    
    if (session.teacherId.toString() !== req.user.id && session.learnerId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to view these messages' });
    }

    const messages = await Message.find({ sessionId })
      .populate('senderId', 'name photo')
      .sort({ createdAt: 1 }); // Oldest first

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Post a new message to a session
router.post('/:sessionId', auth, async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { content, fileUrl } = req.body;

    const session = await Session.findById(sessionId);
    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    if (session.teacherId.toString() !== req.user.id && session.learnerId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to post messages here' });
    }

    if (!content && !fileUrl) {
      return res.status(400).json({ message: 'Message must have content or a file' });
    }

    const message = new Message({
      sessionId,
      senderId: req.user.id,
      content,
      fileUrl
    });

    await message.save();

    // Populate sender info before returning so frontend can display it immediately
    await message.populate('senderId', 'name photo');

    res.status(201).json(message);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
