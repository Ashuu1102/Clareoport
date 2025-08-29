import mongoose from 'mongoose';

const InvestmentTypeSchema = new mongoose.Schema({
  type_name: {
    type: String,
    unique: true,
    required: true
  },
  description: {
    type: String
  },
  is_active: {
    type: Boolean,
    default: true
  },
  investments: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Investment'
    }
  ]
}, { timestamps: true });

export default mongoose.model('InvestmentType', InvestmentTypeSchema);
