import express from 'express';
import {
    createTicket,
    replyToTicket,
    reopenTicket,
    updateTicketStatus,
    getTicketsForInvestor,
    getTicketsForFinancer
    } from '../controllers/ticket.controller.js';
import authMiddleware from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(authMiddleware);

// Investor-only routes
router.post('/', createTicket);
router.get('/investor', getTicketsForInvestor);
router.patch('/:id/reopen', reopenTicket);

// Shared
router.post('/:id/reply', replyToTicket);
router.patch('/:id/status', updateTicketStatus);

// Financer-only
router.get('/financer', getTicketsForFinancer);

export default router;