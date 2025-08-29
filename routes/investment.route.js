import express from 'express';
import {
  createInvestment,
  uploadInvestmentDocuments,
  updateInvestment,
  deleteInvestment,
  changeInvestmentStatus,
  listInvestments,
  showInterestInInvestmentController,
  updateInvestmentROIController,
  getMyActiveInvestmentsController,
  getTopInvestments
} from '../controllers/investment.controller.js';

import upload from '../middlewares/upload.middleware.js'; // multer setup
import authMiddleware from '../middlewares/authMiddleware.js';

const router = express.Router();

// Auth protected routes (optional — uncomment if needed)
router.use(authMiddleware);

//  Add new investment
router.post('/', createInvestment);

//  Upload documents for an investment
router.post('/upload-documents', upload.array('documents'), uploadInvestmentDocuments);

//  Update an investment
router.patch('/:id', updateInvestment);

//  Delete investment + its documents
router.delete('/:id', deleteInvestment);

//  Change investment status
router.patch('/:id/status', changeInvestmentStatus);

//  Get all investments (with pagination, filters, search)
router.get('/', listInvestments);

// update investment ROI
router.patch('/:investmentId/roi', updateInvestmentROIController);

// Show interest in an investment
router.post('/:investmentId/interest', showInterestInInvestmentController);

// Get my active investments (for investors)
router.get('/recent-allocations', getMyActiveInvestmentsController);

// get top 2 investments by ROI
router.get('/top', authMiddleware, getTopInvestments);

export default router;
