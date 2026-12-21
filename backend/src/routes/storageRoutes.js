import { Router } from 'express';
import { deleteImage, uploadImage, uploadManyImages } from '../controllers/storageController.js';
import { requireAdmin } from '../middleware/authMiddleware.js';
import { uploadMultipleImages, uploadSingleImage } from '../middleware/uploadMiddleware.js';

const router = Router();

router.post('/upload', requireAdmin, uploadSingleImage, uploadImage);
router.post('/upload-multiple', requireAdmin, uploadMultipleImages, uploadManyImages);
router.delete('/object', requireAdmin, deleteImage);

export default router;
