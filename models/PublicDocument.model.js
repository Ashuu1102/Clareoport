import mongoose from 'mongoose';

const publicDocumentSchema = new mongoose.Schema({
  financer_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  document_title: {
    type: String,
    required: true
  },
  document_type: {
    type: String,
    enum: ['Financial Report', 'Presentation', 'Legal Document', 'Company Overview'], // update types as needed
    required: true
  },
  file_name: String,
  file_url: String,
  file_size: Number,
  description: String,
  download_count: {
    type: Number,
    default: 0
  },
  uploaded_at: {
    type: Date,
    default: Date.now
  },
  updated_at: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model('PublicDocument', publicDocumentSchema);
