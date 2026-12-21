import React, { useState, useRef } from 'react';
import { Upload, Loader2 } from 'lucide-react';
import { StorageBucket, uploadMultipleImages } from '../services/api';

interface MultiImageUploadFieldProps {
  bucket: StorageBucket;
  onUploaded: (items: { publicUrl: string; storagePath: string }[]) => void;
}

export const MultiImageUploadField: React.FC<MultiImageUploadFieldProps> = ({
  bucket,
  onUploaded,
}) => {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setError(null);
    setUploading(true);
    try {
      const res = await uploadMultipleImages(files, bucket);
      onUploaded(res.uploaded);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Batch upload failed.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <label className="inline-flex items-center gap-2 bg-slate-900 hover:bg-orange-600 text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer transition-colors">
        {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
        <span>{uploading ? 'Uploading selected images...' : 'Upload Multiple Images'}</span>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={handleFiles}
          className="hidden"
          disabled={uploading}
        />
      </label>
      {error && <p className="text-xs text-rose-600">{error}</p>}
    </div>
  );
};
