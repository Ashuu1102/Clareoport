import express from 'express';
import {
  createInvestmentType,
  getInvestmentTypes,
  editInvestmentType,
  deleteInvestmentType,
  toggleInvestmentType,
  getInvestmentTypeStats
} from '../controllers/investmentTypes.controller.js';
import authMiddleware from '../middlewares/authMiddleware.js';

const router = express.Router();

// Auth protected routes (optional — uncomment if needed)
router.use(authMiddleware);

router.post('/', createInvestmentType);
router.get('/', getInvestmentTypes);
router.put('/:id', editInvestmentType);
router.delete('/:id', deleteInvestmentType);
router.patch('/:id/toggle', toggleInvestmentType);
router.get('/stats', getInvestmentTypeStats); 


export default router;