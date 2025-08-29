import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, unique: true, required: true },
  phone: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  role: {
    type: String,
    enum: ['financer', 'investor', 'admin'],
    required: true
  },
  is_active: { type: Boolean, default: false },

  // Uploaded document 
  kyc_document_url: { type: String },
  financer_document_url: { type: String },

  // Verification tracking for financers
  verification_status: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected'],
    default: 'Pending'
  },
  investment_summary: {
  total_invested: { type: Number, default: 0 },
  average_roi: { type: Number, default: 0 },
  weighted_roi: { type: Number, default: 0 },
  average_tenure_months: { type: Number, default: 0 },
  total_investments: { type: Number, default: 0 },
  average_risk_level: { type: String, enum: ['Low', 'Medium', 'High', 'Unknown'], default: 'Unknown' }
},
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now },
});

const User = mongoose.model('User', userSchema);

export default User;
