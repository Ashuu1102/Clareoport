import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';
import UserSession from '../models/UserSession.js';
import sendEmail from '../utils/sendEmail.js';

export const adminLoginController = async (req, res) => {
  try {
    const { email, password, rememberMe } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email, role: 'admin' });
    console.log("Login attempt:", { email, password });
    console.log("Stored hash:", user.password);

    if (!user || !user.is_active) {
      return res.status(401).json({ message: 'Unauthorized: Admin not found or inactive' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
console.log("Password match result:", isMatch);
console.log("Login password length:", password.length);
console.log("Login password chars:", [...password].map(c => c.charCodeAt(0)));

console.log("Creating admin password length:", "Admin@123".length);
console.log("Creating admin password chars:", [...'Admin@123'].map(c => c.charCodeAt(0)));

    if (!isMatch) {
      return res.status(401).json({ message: 'Incorrect password' });
    }

    const expiresIn = rememberMe ? '7d' : '1h';
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn });

    const expiresAt = new Date(Date.now() + (rememberMe ? 7 * 24 * 60 * 60 * 1000 : 1 * 60 * 60 * 1000));
    await UserSession.create({ user_id: user._id, token, expires_at: expiresAt });

    return res.status(200).json({
      message: 'Admin login successful',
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
    console.error("Login error:", err);
    res.status(500).json({ message: 'Server error. Please try again later.' });
  }
};


// get financer registration requests

export const getFinancerRequests = async (req, res) => {
  try {
    const { status } = req.query; // e.g., ?status=Pending

    const query = { role: 'financer' };
    if (status) {
      query.verification_status = status;
    }

    const requests = await User.find(query)
      .sort({ created_at: -1 }) // Latest at top
      .select('-password');

    res.json({ success: true, data: requests });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch requests', error: err.message });
  }
};


// Approve or reject financer registration request

export const handleFinancerRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { action } = req.body; // "approve" or "reject"

    if (!['approve', 'reject'].includes(action)) {
      return res.status(400).json({ message: 'Invalid action' });
    }

    const user = await User.findById(id);
    if (!user || user.role !== 'financer') {
      return res.status(404).json({ message: 'Financer not found' });
    }

    if (action === 'approve') {
      user.verification_status = 'Approved';
      user.is_active = true;
      await sendEmail(
        user.email,
        'Clareoport Financer Approved 🎉',
        `Congratulations ${user.name}, your financer registration has been approved. You can now log in!`
      );
    } else {
      user.verification_status = 'Rejected';
      user.is_active = false;
      await sendEmail(
        user.email,
        'Clareoport Financer Rejected ❌',
        `Sorry ${user.name}, your financer registration has been rejected. Please contact support for more info.`
      );
    }

    await user.save();
    res.status(200).json({ success: true, message: `Financer ${action}d.` });
  } catch (err) {
    res.status(500).json({ message: 'Failed to handle request', error: err.message });
  }
};


