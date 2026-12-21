import { createResourceHandlers } from './resourceControllerFactory.js';
import { sanitizeString } from '../utils/validators.js';

export const teamController = createResourceHandlers('team_members', {
  idPrefix: 'com',
  orderBy: 'order_index',
  filterableFields: ['role_category'],
  requiredFields: ['name', 'designation'],
  mapCreate: (body, genId) => ({
    id: genId(),
    name: sanitizeString(body.name),
    designation: sanitizeString(body.designation),
    role_category: body.role_category === 'director' ? 'director' : 'core',
    phone: sanitizeString(body.phone) || null,
    photo_url: sanitizeString(body.photo_url) || null,
    storage_path: sanitizeString(body.storage_path) || null,
    bio: sanitizeString(body.bio) || null,
    social_links: body.social_links && typeof body.social_links === 'object' ? body.social_links : {},
    order_index: Number(body.order_index) || 0,
    is_published: body.is_published !== false,
  }),
  mapUpdate: (body) => ({
    ...(body.name !== undefined && { name: sanitizeString(body.name) }),
    ...(body.designation !== undefined && { designation: sanitizeString(body.designation) }),
    ...(body.role_category !== undefined && {
      role_category: body.role_category === 'director' ? 'director' : 'core',
    }),
    ...(body.phone !== undefined && { phone: sanitizeString(body.phone) || null }),
    ...(body.photo_url !== undefined && { photo_url: sanitizeString(body.photo_url) || null }),
    ...(body.storage_path !== undefined && {
      storage_path: sanitizeString(body.storage_path) || null,
    }),
    ...(body.bio !== undefined && { bio: sanitizeString(body.bio) || null }),
    ...(body.social_links !== undefined && { social_links: body.social_links }),
    ...(body.order_index !== undefined && { order_index: Number(body.order_index) || 0 }),
    ...(typeof body.is_published === 'boolean' && { is_published: body.is_published }),
  }),
});
