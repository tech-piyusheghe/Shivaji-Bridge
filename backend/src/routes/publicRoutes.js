import { Router } from 'express';
import {
  getAdminOverview,
  getPublicBootstrap,
  healthCheck,
} from '../controllers/publicController.js';
import { requireAdmin } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/health', healthCheck);
router.get('/public/bootstrap', getPublicBootstrap);
router.get('/admin/overview', requireAdmin, getAdminOverview);

export default router;
