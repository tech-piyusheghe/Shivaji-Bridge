import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2, Bell, X } from 'lucide-react';
import { AnnouncementRecord } from '../types';
import { adminApi } from '../services/api';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { StatusBadge } from '../components/StatusBadge';

interface AnnouncementsPageProps {
  onNotify: (type: 'success' | 'error' | 'info', msg: string) => void;
}

export const AnnouncementsPage: React.FC<AnnouncementsPageProps> = ({ onNotify }) => {
  const [items, setItems] = useState<AnnouncementRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AnnouncementRecord | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    title: '',
    content: '',
    badge: 'प्रमुख सूचना',
    publish_date: '',
    priority: 'normal' as 'normal' | 'high' | 'urgent',
    is_published: true,
    sort_order: 1,
  });

  const load = useCallback(async () => {
    try {
      const list = await adminApi.listAnnouncements();
      setItems(list);
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Failed to load announcements.');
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

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: Partial<AnnouncementRecord> = {
        title: form.title.trim(),
        content: form.content.trim(),
        badge: form.badge.trim(),
        publish_date: form.publish_date.trim(),
        priority: form.priority,
        is_published: form.is_published,
        sort_order: Number(form.sort_order) || 0,
      };
      if (editingId) {
        await adminApi.updateAnnouncement(editingId, payload);
        onNotify('success', 'Announcement updated.');
      } else {
        await adminApi.createAnnouncement(payload);
        onNotify('success', 'Announcement published.');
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
          <h2 className="text-lg font-bold text-slate-900">Announcements ({items.length})</h2>
          <p className="text-xs text-slate-500">Controls the home page announcement ticker.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingId(null);
            setForm({
              title: '',
              content: '',
              badge: 'प्रमुख सूचना',
              publish_date: new Date().toLocaleDateString('mr-IN'),
              priority: 'normal',
              is_published: true,
              sort_order: items.length + 1,
            });
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl"
        >
          <Plus className="w-4 h-4" />
          <span>Add Announcement</span>
        </button>
      </div>

      {loading ? (
        <div className="p-10 text-center text-sm text-slate-500">Loading announcements...</div>
      ) : (
        <div className="space-y-3">
          {items.map((ann) => (
            <div
              key={ann.id}
              className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 bg-orange-100 text-orange-800 text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                    <Bell className="w-3 h-3" />
                    {ann.badge}
                  </span>
                  <span className="text-xs text-slate-500">{ann.publish_date}</span>
                  <span className="text-[11px] font-semibold uppercase text-slate-400">
                    ({ann.priority})
                  </span>
                </div>
                <h3 className="font-bold text-base text-slate-900">{ann.title}</h3>
                <p className="text-xs text-slate-600">{ann.content}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <StatusBadge
                  published={ann.is_published}
                  onClick={async () => {
                    await adminApi.toggleAnnouncementPublish(ann.id, !ann.is_published);
                    await load();
                  }}
                />
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(ann.id);
                    setForm({
                      title: ann.title,
                      content: ann.content,
                      badge: ann.badge,
                      publish_date: ann.publish_date,
                      priority: ann.priority || 'normal',
                      is_published: ann.is_published,
                      sort_order: ann.sort_order,
                    });
                    setModalOpen(true);
                  }}
                  className="p-2 text-slate-500 hover:text-orange-600"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(ann)}
                  className="p-2 text-slate-500 hover:text-rose-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="font-extrabold text-lg text-slate-900">
                {editingId ? 'Edit Announcement' : 'New Announcement'}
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
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Badge</label>
                  <input
                    type="text"
                    value={form.badge}
                    onChange={(e) => setForm({ ...form, badge: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Date</label>
                  <input
                    type="text"
                    value={form.publish_date}
                    onChange={(e) => setForm({ ...form, publish_date: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Priority</label>
                  <select
                    value={form.priority}
                    onChange={(e) =>
                      setForm({ ...form, priority: e.target.value as 'normal' | 'high' | 'urgent' })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                  >
                    <option value="normal">Normal</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Description *</label>
                <textarea
                  rows={3}
                  required
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3 items-center">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Display Order</label>
                  <input
                    type="number"
                    value={form.sort_order}
                    onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 pt-4">
                  <input
                    type="checkbox"
                    checked={form.is_published}
                    onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                  />
                  <span>Publish on public website</span>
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
                  {saving ? 'Saving...' : 'Save Announcement'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Announcement"
        message={`Delete "${deleteTarget?.title}"?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return;
          try {
            await adminApi.deleteAnnouncement(deleteTarget.id);
            onNotify('success', 'Announcement deleted.');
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
