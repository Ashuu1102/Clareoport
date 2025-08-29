import express from 'express';
import {
    getInvestorInvestmentDropdownController,
    recordFundReceivedController,
    uploadFundReportsController,
    getFundAllocationHistoryController,
    getInvestmentDocumentsForInvestor,
    investorUploadDocumentController
} from '../controllers/fundAllocation.controller.js';
import authMiddleware from '../middlewares/authMiddleware.js';
import upload from '../middlewares/upload.middleware.js';

const router = express.Router();

// 1. Get dropdown of investor + investment for a financer
router.get('/dropdown', authMiddleware, getInvestorInvestmentDropdownController);

//  2. Record Fund Received (Single file - receipt)
router.post(
  '/record-fund',
  authMiddleware,
  upload.single('receipt'), // field name in form
  recordFundReceivedController
);

//  3. Upload Reports (Multiple named files)
router.post(
  '/upload-reports',
  authMiddleware,
  upload.fields([
    { name: 'fund_allocation_report', maxCount: 1 },
    { name: 'company_profit_report', maxCount: 1 },
    { name: 'balance_sheet', maxCount: 1 }
  ]),
  uploadFundReportsController
);

// 4. Get Fund Allocation History (filter by ?month= &year=)
router.get('/history', authMiddleware, getFundAllocationHistoryController);

// 5. Get Investment Documents for Investor
router.get('/documents', authMiddleware, getInvestmentDocumentsForInvestor);

// 6. Investor Upload Document
router.post('/documents', upload.single('document'), authMiddleware, investorUploadDocumentController);

export default router;