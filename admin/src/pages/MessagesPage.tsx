import React, { useState, useEffect, useCallback } from 'react';
import { Mail, HeartHandshake, Check, Trash2, Phone, Eye, X, Search } from 'lucide-react';
import { ContactMessageRecord, VolunteerRecord } from '../types';
import { adminApi } from '../services/api';
import { ConfirmDialog } from '../components/ConfirmDialog';

interface MessagesPageProps {
  onNotify: (type: 'success' | 'error' | 'info', msg: string) => void;
}

export const MessagesPage: React.FC<MessagesPageProps> = ({ onNotify }) => {
  const [tab, setTab] = useState<'contacts' | 'volunteers'>('contacts');
  const [contacts, setContacts] = useState<ContactMessageRecord[]>([]);
  const [volunteers, setVolunteers] = useState<VolunteerRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [readingMsg, setReadingMsg] = useState<ContactMessageRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ type: 'contact' | 'volunteer'; id: string; name: string } | null>(null);

  const load = useCallback(async () => {
    try {
      const [cList, vList] = await Promise.all([
        adminApi.listContacts(),
        adminApi.listVolunteers(),
      ]);
      setContacts(cList);
      setVolunteers(vList);
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Failed to load messages.');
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

  const q = search.trim().toLowerCase();
  const filteredContacts = contacts.filter(
    (c) =>
      !q ||
      c.full_name.toLowerCase().includes(q) ||
      c.subject.toLowerCase().includes(q) ||
      c.mobile.includes(q)
  );
  const filteredVolunteers = volunteers.filter(
    (v) =>
      !q ||
      v.full_name.toLowerCase().includes(q) ||
      v.address.toLowerCase().includes(q) ||
      v.mobile.includes(q)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex bg-slate-200/70 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setTab('contacts')}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold ${
              tab === 'contacts' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Contact Messages ({contacts.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('volunteers')}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold ${
              tab === 'volunteers' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            <HeartHandshake className="w-3.5 h-3.5" />
            <span>Volunteer Applications ({volunteers.length})</span>
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone, subject..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
          />
        </div>
      </div>

      {loading ? (
        <div className="p-10 text-center text-sm text-slate-500">Loading inbox...</div>
      ) : tab === 'contacts' ? (
        filteredContacts.length === 0 ? (
          <div className="bg-white rounded-2xl p-10 text-center border border-slate-200 text-sm text-slate-500">
            No contact messages found.
          </div>
        ) : (
          <div className="space-y-3">
            {filteredContacts.map((msg) => (
              <div
                key={msg.id}
                className={`bg-white rounded-2xl p-5 border shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  msg.is_read ? 'border-slate-200' : 'border-orange-300 ring-1 ring-orange-100'
                }`}
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-sm text-slate-900">{msg.full_name}</span>
                    {!msg.is_read && (
                      <span className="text-[10px] font-bold bg-orange-600 text-white px-2 py-0.5 rounded-full">
                        Unread
                      </span>
                    )}
                    <span className="text-xs text-slate-500 inline-flex items-center gap-1">
                      <Phone className="w-3 h-3" />
                      {msg.mobile}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-orange-700">{msg.subject}</div>
                  <p className="text-xs text-slate-600 line-clamp-1">{msg.message}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={async () => {
                      setReadingMsg(msg);
                      if (!msg.is_read) {
                        await adminApi.updateContact(msg.id, { is_read: true, status: 'in_progress' });
                        await load();
                      }
                    }}
                    className="inline-flex items-center gap-1 text-xs font-bold bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Read</span>
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await adminApi.updateContact(msg.id, {
                        is_read: !msg.is_read,
                        status: !msg.is_read ? 'resolved' : 'new',
                      });
                      await load();
                    }}
                    className="inline-flex items-center gap-1 text-xs font-bold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 px-3 py-1.5 rounded-lg"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{msg.is_read ? 'Mark Unread' : 'Mark Read'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteTarget({ type: 'contact', id: msg.id, name: msg.full_name })
                    }
                    className="p-2 text-slate-500 hover:text-rose-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : filteredVolunteers.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center border border-slate-200 text-sm text-slate-500">
          No volunteer applications found.
        </div>
      ) : (
        <div className="space-y-3">
          {filteredVolunteers.map((vol) => (
            <div key={vol.id} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="font-bold text-sm text-slate-900">
                    {vol.full_name} ({vol.age} yrs • {vol.blood_group})
                  </h4>
                  <div className="text-xs text-slate-500">
                    {vol.mobile} • {vol.address} {vol.occupation ? `• ${vol.occupation}` : ''}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={vol.status}
                    onChange={async (e) => {
                      await adminApi.updateVolunteer(vol.id, e.target.value);
                      onNotify('success', 'Volunteer status updated.');
                      await load();
                    }}
                    className="text-xs font-bold border border-slate-300 rounded-lg px-2.5 py-1.5"
                  >
                    <option value="pending">Pending</option>
                    <option value="contacted">Contacted</option>
                    <option value="approved">Approved</option>
                  </select>
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteTarget({ type: 'volunteer', id: vol.id, name: vol.full_name })
                    }
                    className="p-2 text-slate-500 hover:text-rose-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {vol.interest_areas.map((area) => (
                  <span
                    key={area}
                    className="text-[11px] font-semibold bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full"
                  >
                    {area}
                  </span>
                ))}
              </div>
              {vol.message && <p className="text-xs text-slate-600">{vol.message}</p>}
            </div>
          ))}
        </div>
      )}

      {/* Read Message Modal */}
      {readingMsg && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="font-extrabold text-lg text-slate-900">{readingMsg.subject}</h3>
              <button type="button" onClick={() => setReadingMsg(null)}>
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <div className="text-xs text-slate-500 space-y-1">
              <div><strong>From:</strong> {readingMsg.full_name}</div>
              <div><strong>Mobile:</strong> {readingMsg.mobile}</div>
              {readingMsg.email && <div><strong>Email:</strong> {readingMsg.email}</div>}
              <div><strong>Received:</strong> {new Date(readingMsg.created_at).toLocaleString()}</div>
            </div>
            <p className="text-sm text-slate-800 bg-slate-50 p-4 rounded-xl border border-slate-200 whitespace-pre-line">
              {readingMsg.message}
            </p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setReadingMsg(null)}
                className="px-4 py-2 text-xs font-bold bg-slate-900 text-white rounded-xl"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Submission"
        message={`Permanently delete submission from "${deleteTarget?.name}"?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return;
          try {
            if (deleteTarget.type === 'contact') {
              await adminApi.deleteContact(deleteTarget.id);
            } else {
              await adminApi.deleteVolunteer(deleteTarget.id);
            }
            onNotify('success', 'Submission deleted.');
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
