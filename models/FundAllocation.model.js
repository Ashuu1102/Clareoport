import mongoose from 'mongoose';

const fundAllocationSchema = new mongoose.Schema({
  financer_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  investor_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  investment_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Investment', required: true },

  amount: { type: Number, required: true },
  payment_reference: { type: String },
  receipt_file: { type: String }, // Cloudinary URL

  supporting_documents: [
    {
      uploaded_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
      },
      document_type: {
        type: String,
        enum: [
          'Fund_Allocation_Report',
          'Company_Profit_Report',
          'Balance_Sheet',
          'Tax_Document',
          'Investor_Tax_Report',
          'Other'
        ],
        required: true
      },
      file_path: { type: String, required: true },
      file_name: { type: String },
      uploaded_at: { type: Date, default: Date.now }
    }
  ],

  report_month: { type: String }, // e.g. "June"
  report_year: { type: Number },

  status: { type: String, enum: ['Received', 'Pending'], default: 'Received' },
  created_at: { type: Date, default: Date.now }
});

export default mongoose.model('FundAllocation', fundAllocationSchema);
