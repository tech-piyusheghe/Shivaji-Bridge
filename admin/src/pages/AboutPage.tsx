import React, { useState, useEffect, useCallback } from 'react';
import { Save } from 'lucide-react';
import { OrganizationSettingsRecord } from '../types';
import { adminApi } from '../services/api';
import { ImageUploadField } from '../components/ImageUploadField';

interface AboutPageProps {
  onNotify: (type: 'success' | 'error' | 'info', msg: string) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNotify }) => {
  const [form, setForm] = useState<OrganizationSettingsRecord | null>(null);
  const [pillarsText, setPillarsText] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await adminApi.getSettings();
      setForm(data);
      setPillarsText((data.about_pillars || []).join(', '));
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Failed to load About content.');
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
    if (!form) return;
    setSaving(true);
    try {
      await adminApi.updateSettings({
        organization_name: form.organization_name,
        short_name: form.short_name,
        logo_url: form.logo_url,
        logo_storage_path: form.logo_storage_path || null,
        about_title: form.about_title,
        about_subtitle: form.about_subtitle,
        about_history_heading: form.about_history_heading,
        about_history_p1: form.about_history_p1,
        about_history_p2: form.about_history_p2,
        about_vision: form.about_vision,
        about_mission: form.about_mission,
        about_values: form.about_values,
        about_pillars: pillarsText.split(',').map((s) => s.trim()).filter(Boolean),
      });
      onNotify('success', 'About Organization details updated.');
      await load();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !form) {
    return <div className="p-10 text-center text-sm text-slate-500">Loading About content...</div>;
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">About Organization</h2>
          <p className="text-xs text-slate-500">
            Updates organization name, logo, history, mission, vision, and values on the public website.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white text-xs sm:text-sm font-bold px-5 py-2.5 rounded-xl"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save About Content'}</span>
        </button>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Organization Short Name</label>
            <input
              type="text"
              value={form.short_name}
              onChange={(e) => setForm({ ...form, short_name: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Full Organization Name</label>
            <input
              type="text"
              value={form.organization_name}
              onChange={(e) => setForm({ ...form, organization_name: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
            />
          </div>
        </div>

        <ImageUploadField
          label="Organization Logo (organization bucket)"
          bucket="organization"
          imageUrl={form.logo_url || '/images/logo.jpg'}
          storagePath={form.logo_storage_path}
          onChange={(url, path) =>
            setForm({ ...form, logo_url: url, logo_storage_path: path || null })
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">About Page Title</label>
            <input
              type="text"
              value={form.about_title}
              onChange={(e) => setForm({ ...form, about_title: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">History Heading</label>
            <input
              type="text"
              value={form.about_history_heading}
              onChange={(e) => setForm({ ...form, about_history_heading: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">About Subtitle</label>
          <input
            type="text"
            value={form.about_subtitle}
            onChange={(e) => setForm({ ...form, about_subtitle: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">History Paragraph 1</label>
          <textarea
            rows={3}
            value={form.about_history_p1}
            onChange={(e) => setForm({ ...form, about_history_p1: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">History Paragraph 2</label>
          <textarea
            rows={3}
            value={form.about_history_p2}
            onChange={(e) => setForm({ ...form, about_history_p2: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Vision</label>
            <textarea
              rows={3}
              value={form.about_vision}
              onChange={(e) => setForm({ ...form, about_vision: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Mission</label>
            <textarea
              rows={3}
              value={form.about_mission}
              onChange={(e) => setForm({ ...form, about_mission: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Core Values</label>
            <textarea
              rows={3}
              value={form.about_values}
              onChange={(e) => setForm({ ...form, about_values: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Pillars (comma separated)
          </label>
          <input
            type="text"
            value={pillarsText}
            onChange={(e) => setPillarsText(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
          />
        </div>
      </div>
    </form>
  );
};
