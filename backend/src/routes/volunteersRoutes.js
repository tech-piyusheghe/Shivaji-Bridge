import { Router } from 'express';
import {
  deleteVolunteerApplication,
  listVolunteerApplications,
  submitVolunteerApplication,
  updateVolunteerApplication,
} from '../controllers/volunteersController.js';
import { requireAdmin } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/', submitVolunteerApplication);
router.get('/admin/all', requireAdmin, listVolunteerApplications);
router.patch('/:id', requireAdmin, updateVolunteerApplication);
router.delete('/:id', requireAdmin, deleteVolunteerApplication);

export default router;
