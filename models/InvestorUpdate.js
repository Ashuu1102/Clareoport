// ----- models/InvestorUpdate.js -----
import mongoose from 'mongoose';

// this model id in database that db will generate will be called as investorUpdate_id in updateDocumentmodel that we will put in updateDocument controller
const investorUpdateSchema = new mongoose.Schema({
  financer_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  investor_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  update_description: { type: String, required: true },
  update_time: { type: Date, default: Date.now },
  investment_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Investment', required: true },
  created_at: { type: Date, default: Date.now }
});

export default mongoose.model('InvestorUpdate', investorUpdateSchema);