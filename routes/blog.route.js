import express from 'express';
import {
  createBlog,
  getAllBlogs,
  getSingleBlog,
  updateBlog,
  deleteBlog
} from '../controllers/blog.controller.js';
import authMiddleware from '../middlewares/authMiddleware.js';
import upload from '../middlewares/upload.middleware.js'; 

const router = express.Router();


// Public access
router.get('/', getAllBlogs);
router.get('/:id', getSingleBlog);

// Financer-only
router.post('/', authMiddleware, upload.single('image'), createBlog);
router.put('/:id', authMiddleware, upload.single('image'), updateBlog);
router.delete('/:id', authMiddleware, deleteBlog);

export default router;