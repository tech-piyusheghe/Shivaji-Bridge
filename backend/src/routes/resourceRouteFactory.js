import { Router } from 'express';
import { requireAdmin } from '../middleware/authMiddleware.js';

/**
 * Shared REST route builder for public-read + admin-CRUD resources.
 */
export function buildResourceRouter(controller) {
  const router = Router();

  router.get('/', controller.listPublic);
  router.get('/admin/all', requireAdmin, controller.listAdmin);
  router.get('/:id', controller.getOne);
  router.post('/', requireAdmin, controller.create);
  router.put('/:id', requireAdmin, controller.update);
  router.patch('/:id/publish', requireAdmin, controller.togglePublish);
  router.delete('/:id', requireAdmin, controller.remove);

  return router;
}
