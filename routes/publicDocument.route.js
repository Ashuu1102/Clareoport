import express from 'express';
import {
  uploadDocument,
  getDocuments,
  deleteDocument,
} from '../controllers/publicDocument.controller.js';
import authMiddleware from '../middlewares/authMiddleware.js';
import upload from '../middlewares/upload.middleware.js'; // your multer-cloudinary setup

const router = express.Router();

router.use(authMiddleware); // financer must be logged in

router.post('/upload', upload.single('file'), uploadDocument);
router.get('/', getDocuments);
router.delete('/:docId', deleteDocument);

export default router;
