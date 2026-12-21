import { createResourceHandlers } from './resourceControllerFactory.js';
import { sanitizeString } from '../utils/validators.js';

const CATEGORY_LABELS = {
  'blood-donation': 'रक्तदान शिबिर',
  'tree-plantation': 'वृक्षारोपण',
  'dahi-handi': 'दहीहंडी उत्सव',
  garba: 'रास गरबा महोत्सव',
  community: 'सामूहिक सोहळे',
  vip: 'मान्यवर व सत्कार (VIP)',
  other: 'इतर उपक्रम',
};

export const galleryController = createResourceHandlers('gallery', {
  idPrefix: 'gal',
  orderBy: 'sort_order',
  filterableFields: ['category', 'album_id', 'event_id', 'year'],
  requiredFields: ['title', 'category', 'image_url'],
  mapCreate: (body, genId) => {
    const category = sanitizeString(body.category, 'other');
    return {
      id: genId(),
      album_id: sanitizeString(body.album_id) || null,
      event_id: sanitizeString(body.event_id) || null,
      title: sanitizeString(body.title),
      category,
      category_label: sanitizeString(body.category_label, CATEGORY_LABELS[category] || 'इतर उपक्रम'),
      year: sanitizeString(body.year, '२०२४'),
      image_url: sanitizeString(body.image_url),
      storage_path: sanitizeString(body.storage_path) || null,
      description: sanitizeString(body.description) || null,
      is_featured: Boolean(body.is_featured),
      is_published: body.is_published !== false,
      sort_order: Number(body.sort_order) || 0,
    };
  },
  mapUpdate: (body) => ({
    ...(body.album_id !== undefined && { album_id: sanitizeString(body.album_id) || null }),
    ...(body.event_id !== undefined && { event_id: sanitizeString(body.event_id) || null }),
    ...(body.title !== undefined && { title: sanitizeString(body.title) }),
    ...(body.category !== undefined && { category: sanitizeString(body.category) }),
    ...(body.category_label !== undefined && {
      category_label: sanitizeString(body.category_label),
    }),
    ...(body.year !== undefined && { year: sanitizeString(body.year) }),
    ...(body.image_url !== undefined && { image_url: sanitizeString(body.image_url) }),
    ...(body.storage_path !== undefined && {
      storage_path: sanitizeString(body.storage_path) || null,
    }),
    ...(body.description !== undefined && {
      description: sanitizeString(body.description) || null,
    }),
    ...(typeof body.is_featured === 'boolean' && { is_featured: body.is_featured }),
    ...(typeof body.is_published === 'boolean' && { is_published: body.is_published }),
    ...(body.sort_order !== undefined && { sort_order: Number(body.sort_order) || 0 }),
  }),
});
