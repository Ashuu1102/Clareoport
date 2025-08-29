import express from 'express';
import {getPortfolioOverviewStats} from '../controllers/portfolio.controller.js';
import {getPortfolioComparisonStats} from '../controllers/portfolioComparison.controller.js';
import authMiddleware from '../middlewares/authMiddleware.js';

const router = express.Router();
router.use(authMiddleware);

// 1. Get Portfolio Overview Stats
router.get('/overview', getPortfolioOverviewStats);

// 2. Get Portfolio Comparison Stats
router.get('/comparison', getPortfolioComparisonStats);

export default router;