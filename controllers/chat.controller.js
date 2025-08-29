// controllers/chatController.js
import ChatMessage from '../models/ChatMessage.model.js';
import Investment from '../models/Investment.model.js';
import InvestmentParticipation from '../models/InvestmentParticipation.model.js';
import User from '../models/user.model.js';
import { getSocketIO } from '../utils/socket.js';

// Investor fetches financers
export const getMyFinancers = async (req, res) => {
  try {
    const participations = await InvestmentParticipation.find({
      investor_id: req.userId, status: 'Approved'
    }).populate('investment_id');

    const financerIds = [...new Set(participations.map(p => p.investment_id.financer_id.toString()))];
    const financers = await User.find({ _id: { $in: financerIds }, role: 'financer' }).select('-password');

    res.json({ success: true, data: financers });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Financer fetches investors
export const getMyInvestors = async (req, res) => {
  try {
    const myInvestments = await Investment.find({ financer_id: req.userId }).select('_id');
    const invIds = myInvestments.map(i => i._id);

    const participations = await InvestmentParticipation.find({
      investment_id: { $in: invIds }, status: 'Approved'
    }).populate('investor_id');

    const investors = [...new Map(participations.map(p => [p.investor_id._id.toString(), p.investor_id])).values()];

    res.json({ success: true, data: investors });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Send a message
export const sendMessage = async (req, res) => {
  try {
    const { receiver_id, message } = req.body;
    const chat = await ChatMessage.create({
      sender_id: req.userId,
      receiver_id,
      message
    });

    const roomId = [req.userId, receiver_id].sort().join('_');
    const io = req.io || getSocketIO(); // safe fallback
    io.to(roomId).emit('receiveMessage', chat);
    res.status(201).json({ success: true, data: chat });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get conversation between two users
export const getChatWithUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const messages = await ChatMessage.find({
      $or: [
        { sender_id: req.userId, receiver_id: userId },
        { sender_id: userId, receiver_id: req.userId }
      ]
    }).sort({ createdAt: 1 });

    res.json({ success: true, data: messages });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Thread list with unread count
export const getChatThreads = async (req, res) => {
  try {
    const userId = req.userId;
    const msgs = await ChatMessage.find({
      $or: [{ sender_id: userId }, { receiver_id: userId }]
    });

    const map = new Map();

    msgs.forEach(m => {
      const otherId = m.sender_id.toString() === userId
        ? m.receiver_id.toString()
        : m.sender_id.toString();

      if (!map.has(otherId)) {
        map.set(otherId, {
          userId: otherId,
          lastMessage: m.message,
          lastAt: m.createdAt,
          unread: 0
        });
      }

      if (!m.is_read && m.receiver_id.toString() === userId) {
        map.get(otherId).unread++;
      }
    });

    res.json({ success: true, data: Array.from(map.values()) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Mark messages as read
export const markMessagesAsRead = async (req, res) => {
  try {
    const { userId } = req.params;
    await ChatMessage.updateMany(
      { sender_id: userId, receiver_id: req.userId, is_read: false },
      { $set: { is_read: true } }
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
