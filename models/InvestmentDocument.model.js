import mongoose from 'mongoose';

const InvestmentDocumentSchema = new mongoose.Schema({
  investment_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Investment',
    required: true
  },
  document_type: {
    type: String,
    enum: ['Financial_Report', 'Company_Presentation', 'Company_Overview'],
    required: true
  },
  file_name: {
    type: String
  },
  file_path: {
    type: String
  },
  file_size: {
    type: Number
  }
}, { timestamps: { createdAt: 'uploaded_at' } });

export default mongoose.model('InvestmentDocument', InvestmentDocumentSchema);
