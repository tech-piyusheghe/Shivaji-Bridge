import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Pencil, Trash2, Eye, Calendar, MapPin, X } from 'lucide-react';
import { EventRecord } from '../types';
import { adminApi } from '../services/api';
import { ImageUploadField } from '../components/ImageUploadField';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { StatusBadge } from '../components/StatusBadge';

interface EventsPageProps {
  onNotify: (type: 'success' | 'error' | 'info', msg: string) => void;
}

const EMPTY_FORM = {
  title: '',
  category: 'सांस्कृतिक उत्सव',
  status: 'upcoming' as 'upcoming' | 'previous',
  badge_text: 'आगामी कार्यक्रम',
  date_text: '',
  time_text: '',
  venue: 'नागपूर',
  description: '',
  image_url: '/images/garba.jpg',
  storage_path: '' as string | null,
  highlights_text: '',
  is_published: true,
  sort_order: 0,
};

export const EventsPage: React.FC<EventsPageProps> = ({ onNotify }) => {
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'upcoming' | 'previous'>('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewItem, setViewItem] = useState<EventRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EventRecord | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const list = await adminApi.listEvents();
      setEvents(list);
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Failed to load events.');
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
    setForm({ ...EMPTY_FORM, sort_order: events.length + 1 });
    setModalOpen(true);
  };

  const openEdit = (ev: EventRecord) => {
    setEditingId(ev.id);
    setForm({
      title: ev.title,
      category: ev.category,
      status: ev.status,
      badge_text: ev.badge_text,
      date_text: ev.date_text,
      time_text: ev.time_text || '',
      venue: ev.venue,
      description: ev.description,
      image_url: ev.image_url,
      storage_path: ev.storage_path || null,
      highlights_text: (ev.highlights || []).join(', '),
      is_published: ev.is_published,
      sort_order: ev.sort_order,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: Partial<EventRecord> = {
        title: form.title.trim(),
        category: form.category.trim(),
        status: form.status,
        badge_text: form.badge_text.trim(),
        date_text: form.date_text.trim(),
        time_text: form.time_text.trim() || null,
        venue: form.venue.trim(),
        description: form.description.trim(),
        image_url: form.image_url.trim() || '/images/hero_banner.jpg',
        storage_path: form.storage_path || null,
        highlights: form.highlights_text.split(',').map((s) => s.trim()).filter(Boolean),
        is_published: form.is_published,
        sort_order: Number(form.sort_order) || 0,
      };
      if (editingId) {
        await adminApi.updateEvent(editingId, payload);
        onNotify('success', 'Event updated successfully.');
      } else {
        await adminApi.createEvent(payload);
        onNotify('success', 'Event created successfully.');
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Could not save event.');
    } finally {
      setSaving(false);
    }
  };

  const filtered = events.filter((ev) => {
    const matchStatus = statusFilter === 'all' || ev.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q || ev.title.toLowerCase().includes(q) || ev.venue.toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search events..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-xl"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl"
          >
            <option value="all">All Status</option>
            <option value="upcoming">Upcoming</option>
            <option value="previous">Completed / Previous</option>
          </select>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Add Event</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Loading events...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Order</th>
                  <th className="py-3 px-4">Event</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Date & Venue</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filtered.map((ev) => (
                  <tr key={ev.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-mono text-xs text-slate-500">#{ev.sort_order}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={ev.image_url}
                          alt={ev.title}
                          className="w-14 h-10 rounded-lg object-cover bg-slate-100 shrink-0"
                        />
                        <div>
                          <div className="font-bold text-slate-900 line-clamp-1">{ev.title}</div>
                          <div className="text-xs text-slate-500">{ev.category}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                          ev.status === 'upcoming'
                            ? 'bg-orange-100 text-orange-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {ev.status === 'upcoming' ? 'Upcoming' : 'Completed'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">
                      <div className="flex items-center gap-1 font-semibold">
                        <Calendar className="w-3.5 h-3.5 text-orange-500" />
                        <span>{ev.date_text}</span>
                      </div>
                      <div className="flex items-center gap-1 text-slate-500 mt-0.5">
                        <MapPin className="w-3.5 h-3.5" />
                        <span className="truncate max-w-[180px]">{ev.venue}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge
                        published={ev.is_published}
                        onClick={async () => {
                          await adminApi.toggleEventPublish(ev.id, !ev.is_published);
                          onNotify('info', ev.is_published ? 'Event moved to draft.' : 'Event published.');
                          await load();
                        }}
                      />
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setViewItem(ev)}
                        className="p-2 text-slate-500 hover:text-slate-900"
                        title="View"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(ev)}
                        className="p-2 text-slate-500 hover:text-orange-600"
                        title="Edit"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(ev)}
                        className="p-2 text-slate-500 hover:text-rose-600"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4 my-auto max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="font-extrabold text-lg text-slate-900">
                {editingId ? 'Edit Event' : 'Add Event'}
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
                  <label className="block text-xs font-bold text-slate-700 mb-1">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value as 'upcoming' | 'previous' })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                  >
                    <option value="upcoming">Upcoming</option>
                    <option value="previous">Previous / Completed</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                  <input
                    type="text"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Badge Text</label>
                  <input
                    type="text"
                    value={form.badge_text}
                    onChange={(e) => setForm({ ...form, badge_text: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Date *</label>
                  <input
                    type="text"
                    required
                    value={form.date_text}
                    onChange={(e) => setForm({ ...form, date_text: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Time</label>
                  <input
                    type="text"
                    value={form.time_text}
                    onChange={(e) => setForm({ ...form, time_text: e.target.value })}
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
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Venue *</label>
                <input
                  type="text"
                  required
                  value={form.venue}
                  onChange={(e) => setForm({ ...form, venue: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Highlights (comma separated)
                </label>
                <input
                  type="text"
                  value={form.highlights_text}
                  onChange={(e) => setForm({ ...form, highlights_text: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                />
              </div>
              <ImageUploadField
                label="Event Banner (events bucket)"
                bucket="events"
                imageUrl={form.image_url}
                storagePath={form.storage_path}
                onChange={(url, path) =>
                  setForm({ ...form, image_url: url, storage_path: path || null })
                }
              />
              <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700">
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                />
                <span>Publish immediately to public website</span>
              </label>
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
                  {saving ? 'Saving...' : 'Save Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Modal */}
      {viewItem && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl">
            <img src={viewItem.image_url} alt={viewItem.title} className="w-full h-48 object-cover" />
            <div className="p-6 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-orange-600">{viewItem.badge_text}</span>
                <span className="text-slate-500">{viewItem.date_text}</span>
              </div>
              <h3 className="font-extrabold text-lg text-slate-900">{viewItem.title}</h3>
              <p className="text-sm text-slate-600">{viewItem.description}</p>
              <p className="text-xs text-slate-500">Venue: {viewItem.venue}</p>
              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setViewItem(null)}
                  className="px-4 py-2 text-xs font-bold bg-slate-900 text-white rounded-xl"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Event"
        message={`Delete "${deleteTarget?.title}"? It will also be removed from the public website.`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return;
          try {
            await adminApi.deleteEvent(deleteTarget.id);
            onNotify('success', 'Event deleted.');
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
