import crypto from 'node:crypto';
import path from 'node:path';
import { env } from '../config/env.js';
import { getAdminClient } from '../config/supabase.js';
import { HttpError } from '../utils/httpError.js';

const ALLOWED_FOLDERS = new Set(['events', 'gallery', 'activities', 'team', 'organization', 'general']);

export function resolveFolder(folderInput) {
  const normalized = String(folderInput || 'gallery').trim().toLowerCase();
  if (normalized === 'albums') return 'gallery';
  return ALLOWED_FOLDERS.has(normalized) ? normalized : 'gallery';
}

export async function uploadImageToStorage(req, file, folderInput = 'gallery', replacePath = '') {
  if (!file) {
    throw new HttpError(400, 'Image file is required.');
  }

  const client = getAdminClient(req);
  const bucket = env.storageBucket;
  const folder = resolveFolder(folderInput);
  const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
  const objectPath = `${folder}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}${ext}`;

  const { error: uploadError } = await client.storage
    .from(bucket)
    .upload(objectPath, file.buffer, {
      contentType: file.mimetype,
      upsert: false,
    });

  if (uploadError) {
    throw new HttpError(500, `Storage upload failed (${bucket}): ${uploadError.message}`);
  }

  // Delete previous uploaded object if replacing
  if (replacePath && typeof replacePath === 'string' && !replacePath.startsWith('/images/')) {
    const cleanPrev = replacePath.includes(':') ? replacePath.split(':').slice(1).join(':') : replacePath;
    if (cleanPrev) {
      await client.storage.from(bucket).remove([cleanPrev]).catch(() => {});
    }
  }

  const { data: publicData } = client.storage.from(bucket).getPublicUrl(objectPath);

  return {
    bucket,
    storagePath: objectPath,
    publicUrl: publicData.publicUrl,
  };
}

export async function deleteImageFromStorage(req, storagePath) {
  if (!storagePath || storagePath.startsWith('/images/')) {
    return { deleted: false, reason: 'Static asset or empty path skipped.' };
  }

  const cleanKey = storagePath.includes(':') ? storagePath.split(':').slice(1).join(':') : storagePath;
  if (!cleanKey) {
    return { deleted: false, reason: 'Empty storage key skipped.' };
  }

  const bucket = env.storageBucket;
  const client = getAdminClient(req);
  const { error } = await client.storage.from(bucket).remove([cleanKey]);
  if (error) {
    throw new HttpError(500, `Storage delete failed (${bucket}): ${error.message}`);
  }

  return { deleted: true, bucket, storagePath: cleanKey };
}
