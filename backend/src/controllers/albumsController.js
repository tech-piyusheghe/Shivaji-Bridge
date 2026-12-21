import { createResourceHandlers } from './resourceControllerFactory.js';
import { sanitizeString } from '../utils/validators.js';

export const albumsController = createResourceHandlers('photo_albums', {
  idPrefix: 'alb',
  orderBy: 'sort_order',
  filterableFields: ['category', 'year'],
  requiredFields: ['title', 'event_name', 'cover_image_url'],
  mapCreate: (body, genId) => ({
    id: genId(),
    title: sanitizeString(body.title),
    event_name: sanitizeString(body.event_name),
    date_text: sanitizeString(body.date_text, '२०२४'),
    description: sanitizeString(body.description),
    cover_image_url: sanitizeString(body.cover_image_url),
    storage_path: sanitizeString(body.storage_path) || null,
    category: sanitizeString(body.category, 'other'),
    year: sanitizeString(body.year, '२०२४'),
    is_published: body.is_published !== false,
    sort_order: Number(body.sort_order) || 0,
  }),
  mapUpdate: (body) => ({
    ...(body.title !== undefined && { title: sanitizeString(body.title) }),
    ...(body.event_name !== undefined && { event_name: sanitizeString(body.event_name) }),
    ...(body.date_text !== undefined && { date_text: sanitizeString(body.date_text) }),
    ...(body.description !== undefined && { description: sanitizeString(body.description) }),
    ...(body.cover_image_url !== undefined && {
      cover_image_url: sanitizeString(body.cover_image_url),
    }),
    ...(body.storage_path !== undefined && {
      storage_path: sanitizeString(body.storage_path) || null,
    }),
    ...(body.category !== undefined && { category: sanitizeString(body.category) }),
    ...(body.year !== undefined && { year: sanitizeString(body.year) }),
    ...(typeof body.is_published === 'boolean' && { is_published: body.is_published }),
    ...(body.sort_order !== undefined && { sort_order: Number(body.sort_order) || 0 }),
  }),
});
