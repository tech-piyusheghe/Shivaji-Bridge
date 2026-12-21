import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { ActivityCategory, ActivityRecord } from '../types';
import { adminApi } from '../services/api';
import { ImageUploadField } from '../components/ImageUploadField';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { StatusBadge } from '../components/StatusBadge';

interface ActivitiesPageProps {
  onNotify: (type: 'success' | 'error' | 'info', msg: string) => void;
}

const CATEGORIES: { id: ActivityCategory; label: string }[] = [
  { id: 'blood-donation', label: 'आरोग्य व जीवनदान' },
  { id: 'tree-plantation', label: 'पर्यावरण संवर्धन' },
  { id: 'dahi-handi', label: 'सांस्कृतिक व क्रीडा' },
  { id: 'garba', label: 'नवरात्र महोत्सव' },
  { id: 'community', label: 'सामूहिक विवाह व गौरव' },
  { id: 'vip', label: 'जनकल्याण व सत्कार' },
  { id: 'other', label: 'इतर उपक्रम' },
];

export const ActivitiesPage: React.FC<ActivitiesPageProps> = ({ onNotify }) => {
  const [activities, setActivities] = useState<ActivityRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ActivityRecord | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    title: '',
    category: 'blood-donation' as ActivityCategory,
    category_label: 'आरोग्य व जीवनदान',
    tradition_years: '',
    year: '२०२४',
    image_url: '/images/hero_banner.jpg',
    storage_path: '' as string | null,
    short_desc: '',
    full_desc: '',
    date_text: '',
    location: 'नागपूर',
    highlights_text: '',
    status: 'ongoing' as ActivityRecord['status'],
    is_featured: true,
    is_published: true,
    sort_order: 0,
  });

  const load = useCallback(async () => {
    try {
      const list = await adminApi.listActivities();
      setActivities(list);
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Failed to load activities.');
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

  const openCreate = () => {
    setEditingId(null);
    setForm({
      title: '',
      category: 'blood-donation',
      category_label: 'आरोग्य व जीवनदान',
      tradition_years: '',
      year: '२०२४',
      image_url: '/images/hero_banner.jpg',
      storage_path: null,
      short_desc: '',
      full_desc: '',
      date_text: '',
      location: 'नागपूर',
      highlights_text: '',
      status: 'ongoing',
      is_featured: true,
      is_published: true,
      sort_order: activities.length + 1,
    });
    setModalOpen(true);
  };

  const openEdit = (act: ActivityRecord) => {
    setEditingId(act.id);
    setForm({
      title: act.title,
      category: act.category,
      category_label: act.category_label,
      tradition_years: act.tradition_years || '',
      year: act.year,
      image_url: act.image_url,
      storage_path: act.storage_path || null,
      short_desc: act.short_desc,
      full_desc: act.full_desc,
      date_text: act.date_text,
      location: act.location,
      highlights_text: (act.highlights || []).join(', '),
      status: act.status,
      is_featured: act.is_featured,
      is_published: act.is_published,
      sort_order: act.sort_order,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: Partial<ActivityRecord> = {
        title: form.title.trim(),
        category: form.category,
        category_label: form.category_label.trim(),
        tradition_years: form.tradition_years.trim() || null,
        year: form.year.trim(),
        image_url: form.image_url.trim(),
        storage_path: form.storage_path || null,
        short_desc: form.short_desc.trim(),
        full_desc: form.full_desc.trim() || form.short_desc.trim(),
        date_text: form.date_text.trim(),
        location: form.location.trim(),
        highlights: form.highlights_text.split(',').map((s) => s.trim()).filter(Boolean),
        status: form.status,
        is_featured: form.is_featured,
        is_published: form.is_published,
        sort_order: Number(form.sort_order) || 0,
      };
      if (editingId) {
        await adminApi.updateActivity(editingId, payload);
        onNotify('success', 'Activity updated.');
      } else {
        await adminApi.createActivity(payload);
        onNotify('success', 'Activity created.');
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Activities ({activities.length})</h2>
          <p className="text-xs text-slate-500">Controls cards on HomePage and ActivitiesPage.</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl"
        >
          <Plus className="w-4 h-4" />
          <span>Add Activity</span>
        </button>
      </div>

      {loading ? (
        <div className="p-10 text-center text-sm text-slate-500">Loading activities...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {activities.map((act) => (
            <div
              key={act.id}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs flex flex-col"
            >
              <div className="relative aspect-[16/10] bg-slate-100">
                <img
                  src={act.image_url}
                  alt={act.title}
                  className="w-full h-full object-cover object-top"
                />
                <span className="absolute top-2 left-2 bg-slate-900/75 text-white text-[10px] font-bold px-2 py-0.5 rounded">
                  #{act.sort_order}
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <div className="text-[11px] font-bold text-orange-600">{act.category_label}</div>
                  <h3 className="font-bold text-base text-slate-900 mt-0.5">{act.title}</h3>
                  <p className="text-xs text-slate-600 line-clamp-2 mt-1">{act.short_desc}</p>
                </div>
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <StatusBadge
                    published={act.is_published}
                    onClick={async () => {
                      await adminApi.toggleActivityPublish(act.id, !act.is_published);
                      await load();
                    }}
                  />
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(act)}
                      className="p-1.5 text-slate-500 hover:text-orange-600"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(act)}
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

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4 my-auto max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="font-extrabold text-lg text-slate-900">
                {editingId ? 'Edit Activity' : 'Add Activity'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => {
                      const cat = e.target.value as ActivityCategory;
                      const match = CATEGORIES.find((c) => c.id === cat);
                      setForm({
                        ...form,
                        category: cat,
                        category_label: match?.label || form.category_label,
                      });
                    }}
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
                  <label className="block text-xs font-bold text-slate-700 mb-1">Tradition Badge</label>
                  <input
                    type="text"
                    value={form.tradition_years}
                    onChange={(e) => setForm({ ...form, tradition_years: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Display Order</label>
                  <input
                    type="number"
                    value={form.sort_order}
                    onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Schedule / Date</label>
                  <input
                    type="text"
                    value={form.date_text}
                    onChange={(e) => setForm({ ...form, date_text: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Location</label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Short Description *</label>
                <textarea
                  rows={2}
                  required
                  value={form.short_desc}
                  onChange={(e) => setForm({ ...form, short_desc: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Description</label>
                <textarea
                  rows={3}
                  value={form.full_desc}
                  onChange={(e) => setForm({ ...form, full_desc: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                />
              </div>
              <ImageUploadField
                label="Cover Image (activities bucket)"
                bucket="activities"
                imageUrl={form.image_url}
                storagePath={form.storage_path}
                onChange={(url, path) =>
                  setForm({ ...form, image_url: url, storage_path: path || null })
                }
              />
              <div className="flex items-center gap-4 text-xs font-bold text-slate-700">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.is_published}
                    onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                  />
                  <span>Published</span>
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                  />
                  <span>Featured on HomePage</span>
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-orange-600 rounded-xl"
                >
                  {saving ? 'Saving...' : 'Save Activity'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Activity"
        message={`Delete "${deleteTarget?.title}"?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return;
          try {
            await adminApi.deleteActivity(deleteTarget.id);
            onNotify('success', 'Activity deleted.');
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
