import express from 'express';
import { getFinancerDashboardStats } from '../controllers/financerDashboard.controller.js';
import authMiddleware from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/stats', authMiddleware, getFinancerDashboardStats);

export default router;
