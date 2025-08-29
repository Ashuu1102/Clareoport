// ----- models/Meeting.js -----
import mongoose from 'mongoose';

const meetingSchema = new mongoose.Schema({
  financer_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  investor_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  meeting_date: { type: Date, required: true },
  meeting_time: { type: String, required: true },
  description: { type: String },
  meeting_link: { type: String },
  meeting_platform: { type: String, required: true },
  status: { type: String, enum: ['Scheduled', 'Completed', 'Cancelled'], default: 'Scheduled' },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});

export default mongoose.model('Meeting', meetingSchema);