import express from 'express';
import { getMyNotifications, markNotificationAsRead, markAllNotificationsAsRead } from '../controllers/Notification.controller.js';
import authMiddleware from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(authMiddleware);

router.get('/', getMyNotifications);
router.patch('/:notificationId/read', markNotificationAsRead);
router.patch('/mark-all-read', markAllNotificationsAsRead);


export default router;
