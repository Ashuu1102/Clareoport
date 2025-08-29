import express from 'express';
import {
    adminLoginController,
    getFinancerRequests,
    handleFinancerRequest
} from '../controllers/admin.controller.js';
import authMiddleware from '../middlewares/authMiddleware.js';
import isAdmin from '../middlewares/isAdmin.middleware.js';

const router = express.Router();

router.post('/login', adminLoginController);
router.get('/financer-requests', authMiddleware, isAdmin, getFinancerRequests);
router.put('/financer-request/:id', authMiddleware, isAdmin, handleFinancerRequest);

export default router;