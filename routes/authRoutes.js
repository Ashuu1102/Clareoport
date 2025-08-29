import express from 'express';
import upload from '../middlewares/upload.middleware.js';
import { registerController, verifyOtpController, resendOtpController, loginController, requestPasswordReset, resetPassword, registerFinancerController, financerLoginController } from '../controllers/authController.js';
import authMiddleware from '../middlewares/authMiddleware.js';

const router = express.Router();

// for investor registration and login

//  Register route
router.post('/register', registerController);

//  Verify OTP
router.post('/verify-otp', verifyOtpController);

//  Resend OTP
router.post('/resend-otp', resendOtpController);

//  Login
router.post('/login', loginController);

//  Request Password Reset (OTP)
router.post('/request-reset', authMiddleware, requestPasswordReset);

//  Reset Password using OTP
router.post('/reset-password', authMiddleware, resetPassword);


// for financer registration and login

// financer registration route
router.post(
  '/register-financer',
  upload.fields([
    { name: 'kyc_doc', maxCount: 1 },
    { name: 'financer_doc', maxCount: 1 }
  ]),
  registerFinancerController
);
//  Financer Login
router.post('/financer-login', financerLoginController);

export default router;
