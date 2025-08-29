import jwt from 'jsonwebtoken';
import UserSession from '../models/UserSession.js';
import User from '../models/user.model.js';

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer '))
      return res.status(401).json({ message: 'Authorization header missing or malformed' });

    const token = authHeader.split(' ')[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const session = await UserSession.findOne({
      user_id: decoded.userId,
      token,
      expires_at: { $gt: new Date() }
    });

    if (!session) return res.status(401).json({ message: 'Invalid or expired session' });

    const user = await User.findById(decoded.userId).select('-password');
    if (!user) return res.status(401).json({ message: 'User not found' });

    req.userId = user._id;
    req.user = user;

    next();
  } catch (err) {
    res.status(401).json({ message: 'Unauthorized: ' + err.message });
  }
};

export default authMiddleware;
