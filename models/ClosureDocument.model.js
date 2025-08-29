import mongoose from 'mongoose';

const ClosureDocumentSchema = new mongoose.Schema({
  closure_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'InvestmentClosure',
    required: true
  },
  document_type: {
    type: String,
    enum: [
      'Final_Settlement_Statement',
      'ROI_Calculation',
      'Investor_Release_Agreement',
      'Tax_Documentation',
      'Signed_Documents'
    ],
    required: true
  },
  file_name: { type: String },
  file_path: { type: String },
  is_signed: { type: Boolean, default: false }
}, { timestamps: { createdAt: 'uploaded_at' } });

export default mongoose.model('ClosureDocument', ClosureDocumentSchema);
