import mongoose from 'mongoose';

const InvestmentParticipationSchema = new mongoose.Schema(
  {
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
    amount_invested: {
      type: Number,
      required: true
    },
    joined_at: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected', 'Completed'],
      default: 'Pending'
    },
    proof_file_url: {
      type: String // optional: for upload receipts, agreements, etc.
    }
  },
  { timestamps: true }
);

export default mongoose.model('InvestmentParticipation', InvestmentParticipationSchema);
