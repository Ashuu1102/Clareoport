// ----- models/UpdateDocument.js -----
import mongoose from 'mongoose';

// here the update_id is come from the investorupdate id from the investorupdatemodel 
// that db automatically generate as name _id (its not normal investor like all investor)these investors are who updates 
const updateDocumentSchema = new mongoose.Schema({
  update_id: { type: mongoose.Schema.Types.ObjectId, ref: 'InvestorUpdate', required: true },
  file_name: { type: String, required: true },
  file_path: { type: String, required: true },
  uploaded_at: { type: Date, default: Date.now }
});

export default mongoose.model('UpdateDocument', updateDocumentSchema);