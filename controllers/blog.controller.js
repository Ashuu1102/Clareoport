import Blog from '../models/Blog.model.js';
import sendNotification from '../utils/sendNotification.js';
import User from '../models/user.model.js';

// create blog
export const createBlog = async (req, res) => {
  try {
    const { title, content } = req.body;

    if (!title || !content) {
      return res.status(400).json({ error: 'Title and content are required.' });
    }

    const image_url = req.file ? req.file.path : null;

    const blog = await Blog.create({
      financer_id: req.userId,
      title,
      content,
      image_url
    });

    // Fetch all investors
    const investors = await User.find({ role: 'investor', is_active: true }).select('_id');

    // Send notifications to each investor
    const notifications = investors.map(investor =>
      sendNotification(investor._id, {
        type: 'blog',
        title: 'New Blog Published!',
        message: `A new blog titled "${title}" has been published by a financer. Check it out!`
      })
    );

    await Promise.all(notifications);

    res.status(201).json({ success: true, data: blog });
  } catch (err) {
    console.error(' Blog creation failed:', err);
    res.status(500).json({ error: err.message });
  }
};



// Get all blogs (Investor/Public)
export const getAllBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find({ is_published: true }).populate('financer_id', 'name email');

    res.json({ success: true, data: blogs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get single blog by ID
export const getSingleBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id).populate('financer_id', 'name email');

    if (!blog || !blog.is_published) {
      return res.status(404).json({ error: 'Blog not found.' });
    }

    res.json({ success: true, data: blog });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Edit blog (Financer only)
export const updateBlog = async (req, res) => {
  try {
    const { id } = req.params;

    const blog = await Blog.findOne({ _id: id, financer_id: req.userId });
    if (!blog) return res.status(404).json({ error: 'Blog not found or unauthorized.' });

    const updateData = {
      ...req.body,
    };

    if (req.file) {
      updateData.image_url = req.file.path;
    }

    const updated = await Blog.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true
    });

    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// Delete blog (Financer only)
export const deleteBlog = async (req, res) => {
  try {
    const { id } = req.params;

    const blog = await Blog.findOne({ _id: id, financer_id: req.userId });
    if (!blog) return res.status(404).json({ error: 'Blog not found or unauthorized.' });

    await blog.deleteOne();
    res.json({ success: true, message: 'Blog deleted successfully.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
