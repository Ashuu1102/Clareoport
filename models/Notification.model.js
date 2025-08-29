import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  type: {
    type: String,
    enum: ['investment_update', 'fund', 'investment', 'blog', 'payout', 'document_upload', 'chat', 'admin_alert', 'custom','meeting'],
    default: 'custom',
  },
  title: { type: String, required: true },
  message: { type: String, required: true },
  read: { type: Boolean, default: false },
  created_at: { type: Date, default: Date.now },
});

export default mongoose.model('Notification', notificationSchema);
