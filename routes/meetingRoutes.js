// ----- routes/meetingRoutes.js -----
import express from 'express';
import {
  scheduleMeetingController,
  markMeetingCompletedController,
  editMeetingController,
  getMeetingHistoryController,
  getAllMeetingsForInvestorController,
  getMeetingsByFinancerController
} from '../controllers/meetingController.js';
import authMiddleware from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(authMiddleware)

router.post('/schedule', scheduleMeetingController);
router.put('/complete/:id', markMeetingCompletedController);
// ✅ Edit an existing scheduled meeting
router.put('/edit/:id', editMeetingController);

// ✅ Get meeting history with optional status via URL params
// Example: /meetings/history/Completed OR /meetings/history/all
router.get('/history/:status/:page/:limit', getMeetingHistoryController);

// get meeting details for investor
router.get('/meetings', getAllMeetingsForInvestorController)

// get all meeting associated to specific financer
router.get('/financer/meetings',getMeetingsByFinancerController)

export default router;