  // File: controllers/authController.js
import User from '../models/user.model.js';
import OtpVerification from '../models/OtpVerification.js';
import UserSession from '../models/UserSession.js';
import PasswordReset from '../models/PasswordReset.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import sendEmail from '../utils/sendEmail.js';

const validateEmail = email => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const validatePhone = phone => /^[0-9]{10}$/.test(phone);
const validatePassword = pwd => pwd.length >= 6;

export const registerController = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    if (!name || !email || !phone || !password) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (!validateEmail(email)) {
      return res.status(400).json({ message: 'Invalid email' });
    }

    if (!validatePhone(phone)) {
      return res.status(400).json({ message: 'Invalid phone number' });
    }

    if (!validatePassword(password)) {
      return res.status(400).json({ message: 'Password too weak' });
    }

    const existingEmail = await User.findOne({ email });
    const existingPhone = await User.findOne({ phone });

    if (existingEmail || existingPhone) {
      return res.status(400).json({ message: 'Email or Phone already used' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      phone,
      password: hashedPassword,
      role: 'investor'  
    });

    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiry = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    await OtpVerification.create({
      user_id: user._id,
      otp_code: otpCode,
      expires_at: expiry
    });

    await sendEmail(email, 'Your OTP Code', `Your OTP code is: ${otpCode}`);

    res.status(200).json({
      message: 'OTP sent to email',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role
      }
    });

  } catch (err) {
    console.error("Registration error:", err);
    res.status(500).json({ message: err.message });
  }
};
export const resendOtpController = async (req, res) => {
  try {
    const { userId } = req.body;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiry = new Date(Date.now() + 5 * 60 * 1000);

    await OtpVerification.create({ user_id: user._id, otp_code: otpCode, expires_at: expiry });
    await sendEmail(user.email, 'Your OTP Code (Resent)', `Your OTP code is: ${otpCode}`);

    res.status(200).json({ message: 'OTP resent to email' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const verifyOtpController = async (req, res) => {
  try {
    const { userId, otp } = req.body;
    const record = await OtpVerification.findOne({ user_id: userId, otp_code: otp, is_used: false });

    if (!record || record.expires_at < new Date())
      return res.status(400).json({ message: 'Invalid or expired OTP' });

    await User.findByIdAndUpdate(userId, { is_active: true });
    record.is_used = true;
    await record.save();

    res.status(200).json({ message: 'Account verified successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const loginController = async (req, res) => {
  try {
    const { identifier, password, rememberMe } = req.body;

    if (!identifier || !password)
      return res.status(400).json({ message: 'Identifier and password required' });

    const user = await User.findOne({ $or: [{ email: identifier }, { phone: identifier }] });

    if (!user || !user.is_active || user.role !== 'investor')
      return res.status(403).json({ message: 'Access denied: only investors can login' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(400).json({ message: 'Invalid credentials' });

    const expiresIn = rememberMe ? '7d' : '1h';
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn });

    const expiresAt = new Date(Date.now() + (rememberMe ? 7 * 24 * 60 * 60 * 1000 : 1 * 60 * 60 * 1000));
    await UserSession.create({ user_id: user._id, token, expires_at: expiresAt });

    res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


export const requestPasswordReset = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const resetToken = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = new Date(Date.now() + 10 * 60 * 1000);

    await PasswordReset.create({ user_id: user._id, reset_token: resetToken, expires_at: expires });
    await sendEmail(email, 'Password Reset Code', `Your password reset code is: ${resetToken}`);

    res.status(200).json({ message: 'Password reset code sent to email' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { email, code, newPassword } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const tokenRecord = await PasswordReset.findOne({ user_id: user._id, reset_token: code, is_used: false });
    if (!tokenRecord || tokenRecord.expires_at < new Date())
      return res.status(400).json({ message: 'Invalid or expired reset code' });

    const hashed = await bcrypt.hash(newPassword, 10);
    user.password = hashed;
    await user.save();

    tokenRecord.is_used = true;
    await tokenRecord.save();

    res.status(200).json({ message: 'Password reset successful' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// financer registration controller

export const registerFinancerController = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    if (!name || !email || !phone || !password)
      return res.status(400).json({ message: 'All fields are required' });

    if (!validateEmail(email))
      return res.status(400).json({ message: 'Invalid email' });

    if (!validatePhone(phone))
      return res.status(400).json({ message: 'Invalid phone number' });

    if (!validatePassword(password))
      return res.status(400).json({ message: 'Weak password' });

    const existing = await User.findOne({ $or: [{ email }, { phone }] });
    if (existing)
      return res.status(400).json({ message: 'Email or phone already registered' });

    //  Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Uploaded docs
    const kycDoc = req.files?.kyc_doc?.[0]?.path;
    const financerDoc = req.files?.financer_doc?.[0]?.path;

    if (!kycDoc || !financerDoc)
      return res.status(400).json({ message: 'Both KYC and financer documents are required' });

    // Create financer user with pending status
    const financer = await User.create({
      name,
      email,
      phone,
      password: hashedPassword,
      role: 'financer',
      is_active: false,
      verification_status: 'Pending',
      kyc_document_url: kycDoc,
      financer_document_url: financerDoc
    });

    res.status(201).json({
      success: true,
      message: 'Registration submitted. Await admin approval.',
      userId: financer._id
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Registration failed', error: err.message });
  }
};

// financer login controller

export const financerLoginController = async (req, res) => {
  try {
    const { email, password, rememberMe } = req.body;

    if (!email || !password)
      return res.status(400).json({ message: 'Email and password are required' });

    const user = await User.findOne({ email });

    if (!user)
      return res.status(404).json({ message: 'User not found' });

    if (user.role !== 'financer')
      return res.status(403).json({ message: 'Only financers can log in here' });

    if (user.verification_status !== 'Approved' || !user.is_active)
      return res.status(403).json({ message: 'Financer account not approved yet' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(401).json({ message: 'Invalid credentials' });

    const expiresIn = rememberMe ? '7d' : '1h';
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn });

    const expiresAt = new Date(Date.now() + (rememberMe ? 7 * 24 * 60 * 60 * 1000 : 60 * 60 * 1000));

    await UserSession.create({ user_id: user._id, token, expires_at: expiresAt });

    res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role
      }
    });

  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};