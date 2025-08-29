import express from 'express';
import {
    initiateClosure,
    updateClosureStatus,
    uploadClosureDocuments,
    listClosures,
    getClosureDetails,
    completeClosureController,
    getParticipationsForFinancer,
    cancelInitiatedClosure 
} from '../controllers/closure.controller.js';
import upload from '../middlewares/upload.middleware.js'; // multer setup
import authMiddleware from '../middlewares/authMiddleware.js';

const router = express.Router();

// Auth protected routes (optional — uncomment if needed)
router.use(authMiddleware);

router.get('/financer-participations', getParticipationsForFinancer);
router.post('/', initiateClosure);
router.post('/cancel-initital', cancelInitiatedClosure);
router.patch('/:id/status', updateClosureStatus);
router.post('/:id/documents', upload.array('documents'), uploadClosureDocuments);
router.get('/', listClosures);
router.get('/:id', getClosureDetails);
router.post('/:id/complete', upload.single('payout_proof'), completeClosureController);


export default router;
