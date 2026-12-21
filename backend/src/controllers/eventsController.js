import { createResourceHandlers } from './resourceControllerFactory.js';
import { sanitizeString, sanitizeStringArray } from '../utils/validators.js';

export const eventsController = createResourceHandlers('events', {
  idPrefix: 'ev',
  orderBy: 'sort_order',
  filterableFields: ['status', 'category'],
  requiredFields: ['title', 'date_text', 'venue'],
  mapCreate: (body, genId) => ({
    id: genId(),
    title: sanitizeString(body.title),
    category: sanitizeString(body.category, 'सांस्कृतिक उत्सव'),
    status: body.status === 'previous' ? 'previous' : 'upcoming',
    badge_text: sanitizeString(
      body.badge_text,
      body.status === 'previous' ? 'यशस्वीरीत्या संपन्न' : 'आगामी कार्यक्रम'
    ),
    date_text: sanitizeString(body.date_text),
    time_text: sanitizeString(body.time_text) || null,
    venue: sanitizeString(body.venue),
    description: sanitizeString(body.description),
    image_url: sanitizeString(body.image_url, '/images/hero_banner.jpg'),
    storage_path: sanitizeString(body.storage_path) || null,
    highlights: sanitizeStringArray(body.highlights),
    is_published: body.is_published !== false,
    sort_order: Number(body.sort_order) || 0,
  }),
  mapUpdate: (body) => ({
    ...(body.title !== undefined && { title: sanitizeString(body.title) }),
    ...(body.category !== undefined && { category: sanitizeString(body.category) }),
    ...(body.status !== undefined && {
      status: body.status === 'previous' ? 'previous' : 'upcoming',
    }),
    ...(body.badge_text !== undefined && { badge_text: sanitizeString(body.badge_text) }),
    ...(body.date_text !== undefined && { date_text: sanitizeString(body.date_text) }),
    ...(body.time_text !== undefined && { time_text: sanitizeString(body.time_text) || null }),
    ...(body.venue !== undefined && { venue: sanitizeString(body.venue) }),
    ...(body.description !== undefined && { description: sanitizeString(body.description) }),
    ...(body.image_url !== undefined && { image_url: sanitizeString(body.image_url) }),
    ...(body.storage_path !== undefined && {
      storage_path: sanitizeString(body.storage_path) || null,
    }),
    ...(body.highlights !== undefined && { highlights: sanitizeStringArray(body.highlights) }),
    ...(typeof body.is_published === 'boolean' && { is_published: body.is_published }),
    ...(body.sort_order !== undefined && { sort_order: Number(body.sort_order) || 0 }),
  }),
});
