import { createResourceHandlers } from './resourceControllerFactory.js';
import { sanitizeString, sanitizeStringArray, slugify } from '../utils/validators.js';

export const activitiesController = createResourceHandlers('activities', {
  idPrefix: 'act',
  orderBy: 'sort_order',
  filterableFields: ['category', 'status'],
  requiredFields: ['title', 'category', 'short_desc'],
  mapCreate: (body, genId) => {
    const id = genId();
    return {
      id,
      title: sanitizeString(body.title),
      slug: sanitizeString(body.slug) || `${slugify(body.title)}-${id.slice(-4)}`,
      category: sanitizeString(body.category, 'other'),
      category_label: sanitizeString(body.category_label, 'सामाजिक उपक्रम'),
      tradition_years: sanitizeString(body.tradition_years) || null,
      year: sanitizeString(body.year, '२०२४'),
      image_url: sanitizeString(body.image_url, '/images/hero_banner.jpg'),
      storage_path: sanitizeString(body.storage_path) || null,
      gallery_images: sanitizeStringArray(body.gallery_images),
      short_desc: sanitizeString(body.short_desc),
      full_desc: sanitizeString(body.full_desc, sanitizeString(body.short_desc)),
      date_text: sanitizeString(body.date_text, 'वार्षिक उपक्रम'),
      location: sanitizeString(body.location, 'नागपूर'),
      highlights: sanitizeStringArray(body.highlights),
      status: ['upcoming', 'completed', 'ongoing'].includes(body.status) ? body.status : 'ongoing',
      is_featured: body.is_featured !== false,
      is_published: body.is_published !== false,
      sort_order: Number(body.sort_order) || 0,
    };
  },
  mapUpdate: (body) => ({
    ...(body.title !== undefined && { title: sanitizeString(body.title) }),
    ...(body.slug !== undefined && { slug: sanitizeString(body.slug) }),
    ...(body.category !== undefined && { category: sanitizeString(body.category) }),
    ...(body.category_label !== undefined && { category_label: sanitizeString(body.category_label) }),
    ...(body.tradition_years !== undefined && {
      tradition_years: sanitizeString(body.tradition_years) || null,
    }),
    ...(body.year !== undefined && { year: sanitizeString(body.year) }),
    ...(body.image_url !== undefined && { image_url: sanitizeString(body.image_url) }),
    ...(body.storage_path !== undefined && {
      storage_path: sanitizeString(body.storage_path) || null,
    }),
    ...(body.gallery_images !== undefined && {
      gallery_images: sanitizeStringArray(body.gallery_images),
    }),
    ...(body.short_desc !== undefined && { short_desc: sanitizeString(body.short_desc) }),
    ...(body.full_desc !== undefined && { full_desc: sanitizeString(body.full_desc) }),
    ...(body.date_text !== undefined && { date_text: sanitizeString(body.date_text) }),
    ...(body.location !== undefined && { location: sanitizeString(body.location) }),
    ...(body.highlights !== undefined && { highlights: sanitizeStringArray(body.highlights) }),
    ...(body.status !== undefined && { status: body.status }),
    ...(typeof body.is_featured === 'boolean' && { is_featured: body.is_featured }),
    ...(typeof body.is_published === 'boolean' && { is_published: body.is_published }),
    ...(body.sort_order !== undefined && { sort_order: Number(body.sort_order) || 0 }),
  }),
});
