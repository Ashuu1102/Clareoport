// ----- routes/investorUpdateRoutes.js -----
import express from 'express';
import upload from '../middlewares/upload.middleware.js';
import { getInterestedInvestorsByFinancer, createInvestorUpdateController,getInvestorUpdateHistoryController, getInvestmentsWithUpdatesForInvestor, getUpdatesByInvestmentIdForInvestor } from '../controllers/investorUpdateController.js';
import authMiddleware from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(authMiddleware); // Apply authentication middleware to all routes
// for financer

// get list of interested investors by financer | this will be used by financer to see which investors are interested in his investment
router.get('/interested-investors', getInterestedInvestorsByFinancer);
// adding the updated investor will get from the financer | financer will create these updates for investor and investor will see them
router.post('/add-update', upload.array('documents'), createInvestorUpdateController);
// investor can track all the updates that he got from financer with the help of this 
router.get('/history/:investorId/:page/:limit', getInvestorUpdateHistoryController);

// for investor

// get all investments with updates for investor
router.get('/investments-with-updates', getInvestmentsWithUpdatesForInvestor);
// get updates by investment id for investor
router.get('/updates/:investmentId', getUpdatesByInvestmentIdForInvestor);


export default router;