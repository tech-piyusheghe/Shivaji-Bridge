import { supabase, isConfigured } from './supabase';

export const STORAGE_BUCKET = 'event-photos';
export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export interface UploadProgressCallback {
  (percentage: number): void;
}

export interface StorageUploadResult {
  success: boolean;
  publicUrl?: string;
  filePath?: string;
  error?: string;
}

/**
 * Validates the image file before upload
 */
export function validateImageFile(file: File): { valid: boolean; error?: string } {
  if (!file) {
    return { valid: false, error: 'कृपया एक वैध फोटो फाईल निवडा.' };
  }

  if (!ALLOWED_IMAGE_TYPES.includes(file.type.toLowerCase())) {
    return {
      valid: false,
      error: 'अवैध फाईल प्रकार! फक्त JPG, PNG, WEBP किंवा GIF फॉरमॅटचे फोटो स्वीकारले जातात.',
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    const sizeInMB = (file.size / (1024 * 1024)).toFixed(1);
    return {
      valid: false,
      error: `फोटोचा आकार खूप मोठा आहे (${sizeInMB} MB). कमाल अनुमत मर्यादा १० MB आहे.`,
    };
  }

  return { valid: true };
}

/**
 * Upload an image file to Supabase Storage 'event-photos' bucket
 */
export async function uploadEventPhoto(
  file: File,
  folder: string = 'gallery',
  onProgress?: UploadProgressCallback
): Promise<StorageUploadResult> {
  const validation = validateImageFile(file);
  if (!validation.valid) {
    return { success: false, error: validation.error };
  }

  // If Supabase is not configured, fallback to base64 preview
  if (!isConfigured || !supabase) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadstart = () => onProgress?.(20);
      reader.onprogress = (e) => {
        if (e.lengthComputable) {
          onProgress?.(Math.round((e.loaded / e.total) * 100));
        }
      };
      reader.onloadend = () => {
        onProgress?.(100);
        resolve({
          success: true,
          publicUrl: reader.result as string,
          filePath: `local/${folder}/${file.name}`,
        });
      };
      reader.onerror = () => {
        resolve({
          success: false,
          error: 'स्थानिक फोटो लोड करताना त्रुटी आली.',
        });
      };
      reader.readAsDataURL(file);
    });
  }

  try {
    // Generate safe unique filename
    const timestamp = Date.now();
    const randomSuffix = Math.random().toString(36).substring(2, 8);
    const cleanFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const filePath = `${folder}/${timestamp}_${randomSuffix}_${cleanFileName}`;

    onProgress?.(25);

    // Upload to Supabase Storage
    const { data, error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
      });

    onProgress?.(80);

    if (error) {
      console.error('Supabase storage upload error:', error);
      // Helpful error message if bucket not created or permissions issue
      if (error.message.includes('Bucket not found') || (error as { statusCode?: string }).statusCode === '404') {
        return {
          success: false,
          error: `Supabase Storage मध्ये '${STORAGE_BUCKET}' बकेट सापडला नाही. कृपया Supabase डॅशबोर्ड किंवा schema.sql रन करून बकेट तयार करा.`,
        };
      }
      if (error.message.includes('row-level security') || error.message.includes('violates row-level security')) {
        return {
          success: false,
          error: 'परवानगी नाकारली (RLS Error): फोटो अपलोड करण्यासाठी प्रशासक म्हणून लॉगिन असणे आवश्यक आहे.',
        };
      }
      return { success: false, error: `अपलोड त्रुटी: ${error.message}` };
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(data.path);

    onProgress?.(100);

    return {
      success: true,
      publicUrl: urlData.publicUrl,
      filePath: data.path,
    };
  } catch (err: unknown) {
    console.error('Storage upload exception:', err);
    return {
      success: false,
      error: err instanceof Error ? err.message : 'फोटो अपलोड करताना अनपेक्षित त्रुटी आली.',
    };
  }
}

/**
 * Delete an image file from Supabase Storage
 */
export async function deleteEventPhoto(filePathOrUrl: string): Promise<boolean> {
  if (!isConfigured || !supabase || !filePathOrUrl) {
    return false;
  }

  try {
    // Extract relative path from URL if a full URL was passed
    let filePath = filePathOrUrl;
    if (filePathOrUrl.includes(STORAGE_BUCKET)) {
      const parts = filePathOrUrl.split(`${STORAGE_BUCKET}/`);
      if (parts.length > 1) {
        filePath = parts[1].split('?')[0];
      }
    }

    const { error } = await supabase.storage.from(STORAGE_BUCKET).remove([filePath]);
    if (error) {
      console.warn('Supabase storage delete warning:', error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.error('Storage delete exception:', err);
    return false;
  }
}
