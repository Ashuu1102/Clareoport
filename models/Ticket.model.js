import mongoose from 'mongoose';

const TicketReplySchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    message: {
      type: String,
      required: true
    },
  },
  { timestamps: true }
);

const TicketSchema = new mongoose.Schema(
  {
    investor_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    financer_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    investment_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Investment',
      required: true
    },
    reason: {
      type: String,
      enum: ['Technical', 'Payment', 'General', 'Other'],
      required: true
    },
    title: {
      type: String,
      required: true
    },
    description: {
      type: String,
      required: true
    },
    status: {
      type: String,
      enum: ['Open', 'InProgress', 'Resolved', 'Closed', 'Reopened'],
      default: 'Open'
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      default: 'Medium'
    },
    replies: [TicketReplySchema],
    reopened_at: Date,
    closed_at: Date,
  },
  { timestamps: true }
);

export default mongoose.model('Ticket', TicketSchema);
