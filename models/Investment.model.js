import mongoose from 'mongoose';

const InvestmentSchema = new mongoose.Schema({
  financer_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  investment_title: {
    type: String,
    required: true
  },
  investment_type_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'InvestmentType'
  },
  minimum_investment: {
    type: Number,
    required: true
  },
  expected_roi: {
    type: Number,
    required: true
  },
  tenure_months: {
    type: Number,
    required: true
  },
  risk_level: {
    type: String,
    enum: ['Low', 'Medium', 'High'],
    required: true
  },
  status: {
    type: String,
    enum: ['Draft', 'Live', 'Close'],
    default: 'Draft'
  },
  investment_description: {
    type: String
  },
  interested_investors: [
    {
      investor_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      shown_at: { type: Date, default: Date.now }
    }
  ],
  actual_roi: {
    type: Number, // in percent like 8.5
    default: null
  },
  performance_status: {
    type: String,
    enum: ['On Track', 'Overperforming', 'Underperforming'],
    default: 'On Track'
  },
  last_roi_update: {
    type: Date
  }
}, { timestamps: true });

export default mongoose.model('Investment', InvestmentSchema);
