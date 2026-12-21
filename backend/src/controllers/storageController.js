import { deleteImageFromStorage, uploadImageToStorage } from '../services/storageService.js';
import { asyncHandler, HttpError } from '../utils/httpError.js';

export const uploadImage = asyncHandler(async (req, res) => {
  const bucket = req.body?.bucket || req.body?.folder || req.query?.bucket || 'gallery';
  const replacePath = req.body?.replace_path || '';

  const uploaded = await uploadImageToStorage(req, req.file, bucket, replacePath);
  res.status(201).json(uploaded);
});

export const uploadManyImages = asyncHandler(async (req, res) => {
  const files = req.files || [];
  if (files.length === 0) {
    throw new HttpError(400, 'At least one image file is required.');
  }

  const bucket = req.body?.bucket || req.body?.folder || req.query?.bucket || 'gallery';
  const results = await Promise.all(
    files.map((file) => uploadImageToStorage(req, file, bucket))
  );

  res.status(201).json({ uploaded: results });
});

export const deleteImage = asyncHandler(async (req, res) => {
  const storagePath = req.body?.storage_path || req.query?.storage_path;
  const bucket = req.body?.bucket || req.query?.bucket || 'gallery';
  if (!storagePath) {
    throw new HttpError(400, 'storage_path is required.');
  }

  const result = await deleteImageFromStorage(req, String(storagePath), String(bucket));
  res.json(result);
});
