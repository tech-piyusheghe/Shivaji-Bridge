import { HttpError } from './httpError.js';

export function requireFields(payload, fields) {
  const missing = fields.filter((field) => {
    const val = payload?.[field];
    return val === undefined || val === null || (typeof val === 'string' && val.trim() === '');
  });

  if (missing.length > 0) {
    throw new HttpError(400, `Missing required fields: ${missing.join(', ')}`);
  }
}

export function sanitizeString(val, fallback = '') {
  if (typeof val !== 'string') return fallback;
  return val.trim();
}

export function sanitizeStringArray(val) {
  if (Array.isArray(val)) {
    return val.map((item) => String(item).trim()).filter(Boolean);
  }
  return [];
}

export function slugify(text) {
  const base = String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || `item-${Date.now()}`;
}
