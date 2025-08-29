import Ticket from '../models/Ticket.model.js';
import Investment from '../models/Investment.model.js';
import sendNotification from '../utils/sendNotification.js';

// 1. Create Ticket (Investor only)
export const createTicket = async (req, res) => {
  try {
    const { investment_id, reason, title, description, priority = 'Medium' } = req.body;

    if (!investment_id || !reason || !title || !description) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const investment = await Investment.findById(investment_id);
    if (!investment) return res.status(404).json({ error: 'Investment not found' });

    const financer_id = investment.financer_id;

    const ticket = await Ticket.create({
      investor_id: req.userId,
      financer_id,
      investment_id,
      reason,
      title,
      description,
      priority,
    });

    res.status(201).json({ success: true, data: ticket });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 2. Add Reply (Investor or Financer)
export const replyToTicket = async (req, res) => {
  try {
    const { id } = req.params;
    const { message, attachments } = req.body;

    const ticket = await Ticket.findById(id);
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });

    ticket.replies.push({
      sender: req.userId,
      message,
      attachments
    });

    await ticket.save();
    res.json({ success: true, data: ticket });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 3. Reopen Ticket
export const reopenTicket = async (req, res) => {
  try {
    const { id } = req.params;

    const ticket = await Ticket.findById(id);
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });

    if (ticket.status === 'Closed') {
      ticket.status = 'Reopened';
      ticket.reopened_at = new Date();
      await ticket.save();
      return res.json({ success: true, data: ticket });
    }

    res.status(400).json({ error: 'Ticket is not closed' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 4. Update Status (Financer or Admin)
export const updateTicketStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['Open', 'InProgress', 'Resolved', 'Closed', 'Reopened'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const ticket = await Ticket.findById(id);
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });

    ticket.status = status;
    if (status === 'Closed') ticket.closed_at = new Date();
    if (status === 'Reopened') ticket.reopened_at = new Date();

    await ticket.save();

    // Send notification to the investor
    await sendNotification(ticket.investor_id, {
      type: 'ticket',
      title: `Ticket ${status}`,
      message: `Your support ticket "${ticket.title}" has been marked as ${status}.`
    });

    res.json({ success: true, data: ticket });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 5. Get Tickets for Investor
export const getTicketsForInvestor = async (req, res) => {
  try {
    const tickets = await Ticket.find({ investor_id: req.userId })
      .populate('investment_id', 'investment_title')
      .populate('financer_id', 'name email');

    res.json({ success: true, data: tickets });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 6. Get Tickets for Financer
export const getTicketsForFinancer = async (req, res) => {
  try {
    const tickets = await Ticket.find({ financer_id: req.userId })
      .populate('investment_id', 'investment_title')
      .populate('investor_id', 'name email');

    res.json({ success: true, data: tickets });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
