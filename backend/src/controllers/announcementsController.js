import { createResourceHandlers } from './resourceControllerFactory.js';
import { sanitizeString } from '../utils/validators.js';

export const announcementsController = createResourceHandlers('announcements', {
  idPrefix: 'ann',
  orderBy: 'sort_order',
  requiredFields: ['title', 'content'],
  mapCreate: (body, genId) => ({
    id: genId(),
    title: sanitizeString(body.title),
    content: sanitizeString(body.content),
    badge: sanitizeString(body.badge, 'सूचना'),
    publish_date: sanitizeString(body.publish_date, new Date().toLocaleDateString('mr-IN')),
    priority: ['normal', 'high', 'urgent'].includes(body.priority) ? body.priority : 'normal',
    is_published: body.is_published !== false,
    sort_order: Number(body.sort_order) || 0,
  }),
  mapUpdate: (body) => ({
    ...(body.title !== undefined && { title: sanitizeString(body.title) }),
    ...(body.content !== undefined && { content: sanitizeString(body.content) }),
    ...(body.badge !== undefined && { badge: sanitizeString(body.badge) }),
    ...(body.publish_date !== undefined && { publish_date: sanitizeString(body.publish_date) }),
    ...(body.priority !== undefined && { priority: body.priority }),
    ...(typeof body.is_published === 'boolean' && { is_published: body.is_published }),
    ...(body.sort_order !== undefined && { sort_order: Number(body.sort_order) || 0 }),
  }),
});
