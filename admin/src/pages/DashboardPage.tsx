import React, { useState, useEffect, useCallback } from 'react';
import {
  Calendar,
  Image as ImageIcon,
  Sparkles,
  Users,
  Bell,
  Mail,
  Plus,
  RefreshCw,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { AdminPageId, OverviewResponse } from '../types';
import { fetchOverview } from '../services/api';

interface DashboardPageProps {
  onNavigate: (page: AdminPageId) => void;
  onError: (msg: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate, onError }) => {
  const [data, setData] = useState<OverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await fetchOverview();
      setData(res);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to load dashboard overview.');
    } finally {
      setLoading(false);
    }
  }, [onError]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) return load();
    });
    return () => {
      active = false;
    };
  }, [load]);

  if (loading && !data) {
    return (
      <div className="py-16 text-center text-sm text-slate-500">
        Loading live database statistics...
      </div>
    );
  }

  const stats = data?.stats;

  const cards = [
    { label: 'Total Events', value: stats?.totalEvents ?? 0, sub: `${stats?.upcomingEvents ?? 0} upcoming • ${stats?.completedEvents ?? 0} completed`, icon: Calendar, color: 'text-orange-600 bg-orange-50' },
    { label: 'Gallery Photos', value: stats?.totalGallery ?? 0, sub: `${stats?.publishedGallery ?? 0} published`, icon: ImageIcon, color: 'text-sky-600 bg-sky-50' },
    { label: 'Activities', value: stats?.totalActivities ?? 0, sub: `${stats?.publishedActivities ?? 0} published`, icon: Sparkles, color: 'text-amber-600 bg-amber-50' },
    { label: 'Team Members', value: stats?.totalTeam ?? 0, sub: `${stats?.publishedTeam ?? 0} published`, icon: Users, color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Announcements', value: stats?.publishedAnnouncements ?? 0, sub: `of ${stats?.totalAnnouncements ?? 0} total`, icon: Bell, color: 'text-indigo-600 bg-indigo-50' },
    { label: 'Unread Messages', value: stats?.unreadContacts ?? 0, sub: `${stats?.totalContacts ?? 0} total • ${stats?.pendingVolunteers ?? 0} volunteers pending`, icon: Mail, color: 'text-rose-600 bg-rose-50' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">Organization Overview</h2>
          <p className="text-xs text-slate-500">Live statistics synchronized with Supabase PostgreSQL</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            load();
          }}
          className="inline-flex items-center gap-1.5 text-xs font-bold bg-white border border-slate-200 hover:bg-slate-50 px-3.5 py-2 rounded-xl shadow-xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Stats</span>
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500">{card.label}</span>
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${card.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="text-3xl font-extrabold text-slate-900 mt-3">{card.value}</div>
              <div className="text-xs text-slate-500 mt-1">{card.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
        <h3 className="font-bold text-sm text-slate-900">Quick Actions</h3>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onNavigate('events')}
            className="inline-flex items-center gap-1.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl"
          >
            <Plus className="w-4 h-4" />
            <span>Add Event</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('gallery')}
            className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl"
          >
            <Plus className="w-4 h-4" />
            <span>Upload Gallery Images</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('activities')}
            className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-bold px-4 py-2.5 rounded-xl"
          >
            <Plus className="w-4 h-4" />
            <span>Add Activity</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('team')}
            className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-bold px-4 py-2.5 rounded-xl"
          >
            <Plus className="w-4 h-4" />
            <span>Add Team Member</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('about')}
            className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-bold px-4 py-2.5 rounded-xl"
          >
            <span>Edit About & Logo</span>
          </button>
        </div>
      </div>

      {/* Recent Events & Latest Contact Messages */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-900">Recently Added Events</h3>
            <button
              type="button"
              onClick={() => onNavigate('events')}
              className="text-xs font-bold text-orange-600 hover:underline"
            >
              View All
            </button>
          </div>
          {(data?.recentEvents || []).length === 0 ? (
            <p className="text-xs text-slate-500">No events found.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {data?.recentEvents.map((ev) => (
                <div key={ev.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 truncate">{ev.title}</div>
                    <div className="text-xs text-slate-500 inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>{ev.date_text}</span>
                    </div>
                  </div>
                  <span
                    className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full shrink-0 ${
                      ev.is_published
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {ev.is_published ? 'Published' : 'Draft'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-900">Latest Contact Messages</h3>
            <button
              type="button"
              onClick={() => onNavigate('messages')}
              className="text-xs font-bold text-orange-600 hover:underline"
            >
              Open Inbox
            </button>
          </div>
          {(data?.recentMessages || []).length === 0 ? (
            <p className="text-xs text-slate-500">No messages submitted yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {data?.recentMessages.map((msg) => (
                <div key={msg.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 truncate">{msg.full_name}</div>
                    <div className="text-xs text-slate-500 truncate">{msg.subject}</div>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full shrink-0 ${
                      msg.is_read
                        ? 'bg-slate-100 text-slate-600'
                        : 'bg-orange-100 text-orange-800'
                    }`}
                  >
                    {msg.is_read && <CheckCircle2 className="w-3 h-3" />}
                    <span>{msg.is_read ? 'Read' : 'Unread'}</span>
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
