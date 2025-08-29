// routes/chatRoutes.js
import express from 'express';
import authMiddleware from '../middlewares/authMiddleware.js';
import {
  getMyFinancers,
  getMyInvestors,
  sendMessage,
  getChatWithUser,
  getChatThreads,
  markMessagesAsRead
} from '../controllers/chat.controller.js';

const router = express.Router();

router.use(authMiddleware);

router.get('/my-financers', getMyFinancers);
router.get('/my-investors', getMyInvestors);
router.post('/send', sendMessage);
router.get('/conversation/:userId', getChatWithUser);
router.get('/threads', getChatThreads);
router.patch('/mark-read/:userId', markMessagesAsRead);

export default router;
