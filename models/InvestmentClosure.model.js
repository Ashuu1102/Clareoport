import mongoose from 'mongoose';

const InvestmentClosureSchema = new mongoose.Schema({
  financer_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  investor_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  investment_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Investment',
    required: true
  },

  closure_status: {
    type: String,
    enum: ['Initiated',  'Completed'],
    default: 'Initiated'
  },

  final_settlement_amount: {
    type: Number
  },

  closure_date: {
    type: Date
  },

  // ✅ New additions for payout tracking
  payout_proof_url: {
    type: String // Cloudinary URL or bank receipt image
  },
  payout_notes: {
    type: String // Optional comments, ROI explanation, etc.
  },
  payout_reference: {
    type: String // UTR/Transaction ID if applicable
  },
  actual_roi: {type: Number},

  is_payout_done: { type: Boolean, default: false },

  payout_date: {type: Date},

  initiated_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

  investor_signed_off: { type: Boolean, default: false },

  is_cancelled: { type: Boolean, default: false },

  cancel_reason: {type: String},
  
  final_profit_amount: {type: Number}

}, { timestamps: true });

export default mongoose.model('InvestmentClosure', InvestmentClosureSchema);
