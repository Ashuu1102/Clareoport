import mongoose from 'mongoose';

const passwordResetSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  reset_token: { type: String, required: true },
  expires_at: { type: Date, required: true },
  is_used: { type: Boolean, default: false },
  created_at: { type: Date, default: Date.now }
});

const PasswordReset = mongoose.model('PasswordReset', passwordResetSchema);

export default PasswordReset;
