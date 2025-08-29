import express from 'express';
import { getDocumentsByInvestorUpdateIdController } from '../controllers/updateDocumentController.js';

const router = express.Router();

// ✅ GET all documents for a given Investor Update
// URL format: /update-documents/:investorUpdateId
router.get('/update-documents/:investorUpdateId', getDocumentsByInvestorUpdateIdController);

export default router;
