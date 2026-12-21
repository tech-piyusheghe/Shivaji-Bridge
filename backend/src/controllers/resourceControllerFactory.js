import crypto from 'node:crypto';
import { createResourceService } from '../services/crudService.js';
import { deleteImageFromStorage } from '../services/storageService.js';
import { asyncHandler } from '../utils/httpError.js';
import { requireFields } from '../utils/validators.js';

/**
 * Generates standard public + admin CRUD handlers for a Supabase table.
 */
export function createResourceHandlers(tableName, config) {
  const service = createResourceService(tableName, {
    orderBy: config.orderBy || 'sort_order',
    ascending: config.ascending !== undefined ? config.ascending : true,
  });

  const listPublic = asyncHandler(async (req, res) => {
    const filters = {};
    for (const key of config.filterableFields || []) {
      if (req.query[key]) filters[key] = req.query[key];
    }
    const items = await service.listPublic(filters);
    res.json(items);
  });

  const listAdmin = asyncHandler(async (req, res) => {
    const items = await service.listAdmin(req);
    res.json(items);
  });

  const getOne = asyncHandler(async (req, res) => {
    const item = await service.getById(req.params.id);
    res.json(item);
  });

  const create = asyncHandler(async (req, res) => {
    requireFields(req.body, config.requiredFields || []);
    const payload = config.mapCreate(req.body, () => `${config.idPrefix}-${crypto.randomUUID().slice(0, 8)}`);
    const created = await service.create(req, payload);
    res.status(201).json(created);
  });

  const update = asyncHandler(async (req, res) => {
    const updates = config.mapUpdate(req.body);
    const updated = await service.update(req, req.params.id, updates);
    res.json(updated);
  });

  const togglePublish = asyncHandler(async (req, res) => {
    const existing = await service.getById(req.params.id, req);
    const nextPublished =
      typeof req.body?.is_published === 'boolean' ? req.body.is_published : !existing.is_published;
    const updated = await service.update(req, req.params.id, { is_published: nextPublished });
    res.json(updated);
  });

  const remove = asyncHandler(async (req, res) => {
    const existing = await service.getById(req.params.id, req);
    await service.remove(req, req.params.id);

    if (existing?.storage_path) {
      await deleteImageFromStorage(req, existing.storage_path).catch(() => {});
    }

    res.json({ deleted: true, id: req.params.id });
  });

  return {
    listPublic,
    listAdmin,
    getOne,
    create,
    update,
    togglePublish,
    remove,
  };
}
