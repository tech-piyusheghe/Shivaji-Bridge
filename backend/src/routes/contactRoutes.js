import { Router } from 'express';
import {
  deleteContactMessage,
  listContactMessages,
  submitContactMessage,
  updateContactMessage,
} from '../controllers/contactController.js';
import { requireAdmin } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/', submitContactMessage);
router.get('/admin/all', requireAdmin, listContactMessages);
router.patch('/:id', requireAdmin, updateContactMessage);
router.delete('/:id', requireAdmin, deleteContactMessage);

export default router;
