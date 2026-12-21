import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2, Search, Folder, Image as ImageIcon, X } from 'lucide-react';
import { ActivityCategory, AlbumRecord, EventRecord, GalleryRecord } from '../types';
import { adminApi } from '../services/api';
import { ImageUploadField } from '../components/ImageUploadField';
import { MultiImageUploadField } from '../components/MultiImageUploadField';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { StatusBadge } from '../components/StatusBadge';

interface GalleryPageProps {
  onNotify: (type: 'success' | 'error' | 'info', msg: string) => void;
}

const CATEGORIES: { id: ActivityCategory; label: string }[] = [
  { id: 'garba', label: 'रास गरबा महोत्सव' },
  { id: 'dahi-handi', label: 'दहीहंडी उत्सव' },
  { id: 'blood-donation', label: 'रक्तदान शिबिर' },
  { id: 'tree-plantation', label: 'वृक्षारोपण' },
  { id: 'community', label: 'सामूहिक सोहळे' },
  { id: 'vip', label: 'मान्यवर व सत्कार (VIP)' },
  { id: 'other', label: 'इतर उपक्रम' },
];

export const GalleryPage: React.FC<GalleryPageProps> = ({ onNotify }) => {
  const [subTab, setSubTab] = useState<'photos' | 'albums'>('photos');
  const [images, setImages] = useState<GalleryRecord[]>([]);
  const [albums, setAlbums] = useState<AlbumRecord[]>([]);
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<'all' | ActivityCategory>('all');

  const [photoModal, setPhotoModal] = useState(false);
  const [editingPhotoId, setEditingPhotoId] = useState<string | null>(null);
  const [photoForm, setPhotoForm] = useState({
    title: '',
    category: 'garba' as ActivityCategory,
    album_id: '',
    event_id: '',
    year: '२०२४',
    image_url: '',
    storage_path: '' as string | null,
    description: '',
    is_featured: false,
    is_published: true,
    sort_order: 0,
  });

  const [batchCategory, setBatchCategory] = useState<ActivityCategory>('garba');
  const [batchAlbumId, setBatchAlbumId] = useState('');

  const [albumModal, setAlbumModal] = useState(false);
  const [editingAlbumId, setEditingAlbumId] = useState<string | null>(null);
  const [albumForm, setAlbumForm] = useState({
    title: '',
    event_name: '',
    date_text: '२०२४',
    description: '',
    cover_image_url: '',
    storage_path: '' as string | null,
    category: 'garba' as ActivityCategory,
    year: '२०२४',
    is_published: true,
    sort_order: 0,
  });

  const [deleteTarget, setDeleteTarget] = useState<{ type: 'photo' | 'album'; id: string; title: string } | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const [gList, aList, eList] = await Promise.all([
        adminApi.listGallery(),
        adminApi.listAlbums(),
        adminApi.listEvents(),
      ]);
      setImages(gList);
      setAlbums(aList);
      setEvents(eList);
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Failed to load gallery.');
    } finally {
      setLoading(false);
    }
  }, [onNotify]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) return load();
    });
    return () => {
      active = false;
    };
  }, [load]);

  const handleBatchUpload = async (uploaded: { publicUrl: string; storagePath: string }[]) => {
    try {
      const catLabel = CATEGORIES.find((c) => c.id === batchCategory)?.label || 'इतर उपक्रम';
      await Promise.all(
        uploaded.map((item, idx) =>
          adminApi.createGallery({
            title: `${catLabel} छायाचित्र`,
            category: batchCategory,
            category_label: catLabel,
            album_id: batchAlbumId || null,
            year: '२०२४',
            image_url: item.publicUrl,
            storage_path: item.storagePath,
            is_published: true,
            sort_order: images.length + idx + 1,
          })
        )
      );
      onNotify('success', `Uploaded ${uploaded.length} gallery image(s).`);
      await load();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Could not save uploaded images.');
    }
  };

  const openCreatePhoto = () => {
    setEditingPhotoId(null);
    setPhotoForm({
      title: '',
      category: 'garba',
      album_id: albums[0]?.id || '',
      event_id: '',
      year: '२०२४',
      image_url: '',
      storage_path: null,
      description: '',
      is_featured: false,
      is_published: true,
      sort_order: images.length + 1,
    });
    setPhotoModal(true);
  };

  const openEditPhoto = (img: GalleryRecord) => {
    setEditingPhotoId(img.id);
    setPhotoForm({
      title: img.title,
      category: img.category,
      album_id: img.album_id || '',
      event_id: img.event_id || '',
      year: img.year,
      image_url: img.image_url,
      storage_path: img.storage_path || null,
      description: img.description || '',
      is_featured: img.is_featured,
      is_published: img.is_published,
      sort_order: img.sort_order,
    });
    setPhotoModal(true);
  };

  const savePhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!photoForm.image_url.trim()) {
      onNotify('error', 'Please upload an image first.');
      return;
    }
    setSaving(true);
    try {
      const catLabel = CATEGORIES.find((c) => c.id === photoForm.category)?.label || 'इतर उपक्रम';
      const payload: Partial<GalleryRecord> = {
        title: photoForm.title.trim(),
        category: photoForm.category,
        category_label: catLabel,
        album_id: photoForm.album_id || null,
        event_id: photoForm.event_id || null,
        year: photoForm.year.trim(),
        image_url: photoForm.image_url.trim(),
        storage_path: photoForm.storage_path || null,
        description: photoForm.description.trim() || null,
        is_featured: photoForm.is_featured,
        is_published: photoForm.is_published,
        sort_order: Number(photoForm.sort_order) || 0,
      };
      if (editingPhotoId) {
        await adminApi.updateGallery(editingPhotoId, payload);
        onNotify('success', 'Gallery image updated.');
      } else {
        await adminApi.createGallery(payload);
        onNotify('success', 'Gallery image added.');
      }
      setPhotoModal(false);
      await load();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const saveAlbum = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!albumForm.cover_image_url.trim()) {
      onNotify('error', 'Please upload a cover image.');
      return;
    }
    setSaving(true);
    try {
      const payload: Partial<AlbumRecord> = {
        title: albumForm.title.trim(),
        event_name: albumForm.event_name.trim(),
        date_text: albumForm.date_text.trim(),
        description: albumForm.description.trim(),
        cover_image_url: albumForm.cover_image_url.trim(),
        storage_path: albumForm.storage_path || null,
        category: albumForm.category,
        year: albumForm.year.trim(),
        is_published: albumForm.is_published,
        sort_order: Number(albumForm.sort_order) || 0,
      };
      if (editingAlbumId) {
        await adminApi.updateAlbum(editingAlbumId, payload);
        onNotify('success', 'Album updated.');
      } else {
        await adminApi.createAlbum(payload);
        onNotify('success', 'Album created.');
      }
      setAlbumModal(false);
      await load();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const filteredPhotos = images.filter((img) => {
    const matchCat = catFilter === 'all' || img.category === catFilter;
    const q = search.trim().toLowerCase();
    const matchQ = !q || img.title.toLowerCase().includes(q) || img.category_label.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex bg-slate-200/70 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setSubTab('photos')}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold ${
              subTab === 'photos' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Photos ({images.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('albums')}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold ${
              subTab === 'albums' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            <Folder className="w-3.5 h-3.5" />
            <span>Albums ({albums.length})</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            if (subTab === 'photos') openCreatePhoto();
            else {
              setEditingAlbumId(null);
              setAlbumForm({
                title: '',
                event_name: '',
                date_text: '२०२४',
                description: '',
                cover_image_url: '',
                storage_path: null,
                category: 'garba',
                year: '२०२४',
                is_published: true,
                sort_order: albums.length + 1,
              });
              setAlbumModal(true);
            }
          }}
          className="inline-flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl"
        >
          <Plus className="w-4 h-4" />
          <span>{subTab === 'photos' ? 'Add Photo' : 'Add Album'}</span>
        </button>
      </div>

      {subTab === 'photos' ? (
        <>
          {/* Quick Multi-Image Upload Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-bold text-slate-700">Batch Upload:</span>
              <select
                value={batchCategory}
                onChange={(e) => setBatchCategory(e.target.value as ActivityCategory)}
                className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
              <select
                value={batchAlbumId}
                onChange={(e) => setBatchAlbumId(e.target.value)}
                className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg"
              >
                <option value="">No Album</option>
                {albums.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.title}
                  </option>
                ))}
              </select>
            </div>
            <MultiImageUploadField bucket="gallery" onUploaded={handleBatchUpload} />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setCatFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${
                  catFilter === 'all' ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200'
                }`}
              >
                All ({images.length})
              </button>
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCatFilter(c.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${
                    catFilter === c.id ? 'bg-orange-600 text-white' : 'bg-white border border-slate-200'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-60">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search photos..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          {loading ? (
            <div className="p-10 text-center text-sm text-slate-500">Loading gallery...</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {filteredPhotos.map((img) => (
                <div
                  key={img.id}
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs flex flex-col"
                >
                  <div className="relative aspect-[4/3] bg-slate-100">
                    <img
                      src={img.image_url}
                      alt={img.title}
                      className="w-full h-full object-cover object-top"
                    />
                    <span className="absolute top-2 right-2 bg-slate-900/75 text-white text-[10px] font-bold px-2 py-0.5 rounded">
                      #{img.sort_order}
                    </span>
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <div className="text-[11px] font-bold text-orange-600">{img.category_label}</div>
                      <h4 className="font-bold text-sm text-slate-900 line-clamp-2 mt-0.5">
                        {img.title}
                      </h4>
                    </div>
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                      <StatusBadge
                        published={img.is_published}
                        onClick={async () => {
                          await adminApi.toggleGalleryPublish(img.id, !img.is_published);
                          await load();
                        }}
                      />
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditPhoto(img)}
                          className="p-1.5 text-slate-500 hover:text-orange-600"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDeleteTarget({ type: 'photo', id: img.id, title: img.title })
                          }
                          className="p-1.5 text-slate-500 hover:text-rose-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {albums.map((alb) => (
            <div
              key={alb.id}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs flex flex-col"
            >
              <div className="aspect-[16/10] bg-slate-100">
                <img src={alb.cover_image_url} alt={alb.title} className="w-full h-full object-cover" />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <div className="text-[11px] font-bold text-orange-600">
                    {alb.event_name} • {alb.date_text}
                  </div>
                  <h4 className="font-bold text-sm text-slate-900 mt-0.5">{alb.title}</h4>
                </div>
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <StatusBadge
                    published={alb.is_published}
                    onClick={async () => {
                      await adminApi.toggleAlbumPublish(alb.id, !alb.is_published);
                      await load();
                    }}
                  />
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingAlbumId(alb.id);
                        setAlbumForm({
                          title: alb.title,
                          event_name: alb.event_name,
                          date_text: alb.date_text,
                          description: alb.description,
                          cover_image_url: alb.cover_image_url,
                          storage_path: alb.storage_path || null,
                          category: alb.category,
                          year: alb.year,
                          is_published: alb.is_published,
                          sort_order: alb.sort_order,
                        });
                        setAlbumModal(true);
                      }}
                      className="p-1.5 text-slate-500 hover:text-orange-600"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDeleteTarget({ type: 'album', id: alb.id, title: alb.title })
                      }
                      className="p-1.5 text-slate-500 hover:text-rose-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Single Photo Modal */}
      {photoModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-4 my-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="font-extrabold text-lg text-slate-900">
                {editingPhotoId ? 'Edit Gallery Photo' : 'Add Gallery Photo'}
              </h3>
              <button type="button" onClick={() => setPhotoModal(false)}>
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <form onSubmit={savePhoto} className="space-y-4">
              <ImageUploadField
                label="Photo (gallery bucket)"
                bucket="gallery"
                imageUrl={photoForm.image_url}
                storagePath={photoForm.storage_path}
                onChange={(url, path) =>
                  setPhotoForm({ ...photoForm, image_url: url, storage_path: path || null })
                }
              />
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Title *</label>
                <input
                  type="text"
                  required
                  value={photoForm.title}
                  onChange={(e) => setPhotoForm({ ...photoForm, title: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                  <select
                    value={photoForm.category}
                    onChange={(e) =>
                      setPhotoForm({ ...photoForm, category: e.target.value as ActivityCategory })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Album</label>
                  <select
                    value={photoForm.album_id}
                    onChange={(e) => setPhotoForm({ ...photoForm, album_id: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                  >
                    <option value="">None</option>
                    {albums.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Associate Event</label>
                  <select
                    value={photoForm.event_id}
                    onChange={(e) => setPhotoForm({ ...photoForm, event_id: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                  >
                    <option value="">None</option>
                    {events.map((ev) => (
                      <option key={ev.id} value={ev.id}>
                        {ev.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Display Order</label>
                  <input
                    type="number"
                    value={photoForm.sort_order}
                    onChange={(e) => setPhotoForm({ ...photoForm, sort_order: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={photoForm.description}
                  onChange={(e) => setPhotoForm({ ...photoForm, description: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700">
                <input
                  type="checkbox"
                  checked={photoForm.is_published}
                  onChange={(e) => setPhotoForm({ ...photoForm, is_published: e.target.checked })}
                />
                <span>Publish on public website</span>
              </label>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setPhotoModal(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-orange-600 rounded-xl"
                >
                  {saving ? 'Saving...' : 'Save Photo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Album Modal */}
      {albumModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-4 my-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="font-extrabold text-lg text-slate-900">
                {editingAlbumId ? 'Edit Album' : 'Add Album'}
              </h3>
              <button type="button" onClick={() => setAlbumModal(false)}>
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <form onSubmit={saveAlbum} className="space-y-4">
              <ImageUploadField
                label="Album Cover (gallery bucket)"
                bucket="gallery"
                imageUrl={albumForm.cover_image_url}
                storagePath={albumForm.storage_path}
                onChange={(url, path) =>
                  setAlbumForm({ ...albumForm, cover_image_url: url, storage_path: path || null })
                }
              />
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Album Title *</label>
                <input
                  type="text"
                  required
                  value={albumForm.title}
                  onChange={(e) => setAlbumForm({ ...albumForm, title: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Event Name *</label>
                  <input
                    type="text"
                    required
                    value={albumForm.event_name}
                    onChange={(e) => setAlbumForm({ ...albumForm, event_name: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                  <select
                    value={albumForm.category}
                    onChange={(e) =>
                      setAlbumForm({ ...albumForm, category: e.target.value as ActivityCategory })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Date</label>
                  <input
                    type="text"
                    value={albumForm.date_text}
                    onChange={(e) => setAlbumForm({ ...albumForm, date_text: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={albumForm.description}
                  onChange={(e) => setAlbumForm({ ...albumForm, description: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setAlbumModal(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-orange-600 rounded-xl"
                >
                  {saving ? 'Saving...' : 'Save Album'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.type === 'album' ? 'Album' : 'Photo'}`}
        message={`Remove "${deleteTarget?.title}"? Associated uploaded image will also be cleaned up from storage.`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return;
          try {
            if (deleteTarget.type === 'album') {
              await adminApi.deleteAlbum(deleteTarget.id);
            } else {
              await adminApi.deleteGallery(deleteTarget.id);
            }
            onNotify('success', 'Deleted successfully.');
            setDeleteTarget(null);
            await load();
          } catch (err) {
            onNotify('error', err instanceof Error ? err.message : 'Delete failed.');
          }
        }}
      />
    </div>
  );
};
