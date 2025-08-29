import mongoose from 'mongoose';

const blogSchema = new mongoose.Schema(
  {
    financer_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    title: {
      type: String,
      required: true
    },
    content: {
      type: String,
      required: true
    },
    image_url: {
      type: String
    },
    is_published: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

export default mongoose.model('Blog', blogSchema);
