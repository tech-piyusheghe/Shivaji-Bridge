import { getAdminClient, publicSupabase } from '../config/supabase.js';
import { asyncHandler, HttpError } from '../utils/httpError.js';
import { sanitizeString, sanitizeStringArray } from '../utils/validators.js';

export const getSettings = asyncHandler(async (_req, res) => {
  const { data, error } = await publicSupabase
    .from('organization_settings')
    .select('*')
    .eq('id', 'current')
    .maybeSingle();

  if (error) {
    throw new HttpError(500, `Failed to fetch organization settings: ${error.message}`);
  }
  if (!data) {
    throw new HttpError(404, 'Organization settings not found.');
  }
  res.json(data);
});

export const updateSettings = asyncHandler(async (req, res) => {
  const body = req.body || {};
  const updates = {
    ...(body.organization_name !== undefined && {
      organization_name: sanitizeString(body.organization_name),
    }),
    ...(body.short_name !== undefined && { short_name: sanitizeString(body.short_name) }),
    ...(body.tagline !== undefined && { tagline: sanitizeString(body.tagline) }),
    ...(body.footer_tagline !== undefined && { footer_tagline: sanitizeString(body.footer_tagline) }),
    ...(body.hero_subtitle !== undefined && { hero_subtitle: sanitizeString(body.hero_subtitle) }),
    ...(body.contact_phone !== undefined && { contact_phone: sanitizeString(body.contact_phone) }),
    ...(body.contact_phone_alt !== undefined && {
      contact_phone_alt: sanitizeString(body.contact_phone_alt),
    }),
    ...(body.contact_email !== undefined && { contact_email: sanitizeString(body.contact_email) }),
    ...(body.office_address !== undefined && { office_address: sanitizeString(body.office_address) }),
    ...(body.whatsapp_number !== undefined && { whatsapp_number: sanitizeString(body.whatsapp_number) }),
    ...(body.facebook_url !== undefined && { facebook_url: sanitizeString(body.facebook_url) }),
    ...(body.instagram_url !== undefined && { instagram_url: sanitizeString(body.instagram_url) }),
    ...(body.youtube_url !== undefined && { youtube_url: sanitizeString(body.youtube_url) }),
    ...(body.garba_years !== undefined && { garba_years: sanitizeString(body.garba_years) }),
    ...(body.dahi_handi_years !== undefined && {
      dahi_handi_years: sanitizeString(body.dahi_handi_years),
    }),
    ...(body.total_volunteers !== undefined && {
      total_volunteers: sanitizeString(body.total_volunteers),
    }),
    ...(body.total_beneficiaries !== undefined && {
      total_beneficiaries: sanitizeString(body.total_beneficiaries),
    }),
    ...(body.about_title !== undefined && { about_title: sanitizeString(body.about_title) }),
    ...(body.about_subtitle !== undefined && { about_subtitle: sanitizeString(body.about_subtitle) }),
    ...(body.about_history_heading !== undefined && {
      about_history_heading: sanitizeString(body.about_history_heading),
    }),
    ...(body.about_history_p1 !== undefined && {
      about_history_p1: sanitizeString(body.about_history_p1),
    }),
    ...(body.about_history_p2 !== undefined && {
      about_history_p2: sanitizeString(body.about_history_p2),
    }),
    ...(body.about_vision !== undefined && { about_vision: sanitizeString(body.about_vision) }),
    ...(body.about_mission !== undefined && { about_mission: sanitizeString(body.about_mission) }),
    ...(body.about_values !== undefined && { about_values: sanitizeString(body.about_values) }),
    ...(body.about_pillars !== undefined && {
      about_pillars: sanitizeStringArray(body.about_pillars),
    }),
    ...(body.logo_url !== undefined && { logo_url: sanitizeString(body.logo_url) }),
    ...(body.logo_storage_path !== undefined && {
      logo_storage_path: sanitizeString(body.logo_storage_path) || null,
    }),
    ...(body.hero_image_url !== undefined && { hero_image_url: sanitizeString(body.hero_image_url) }),
  };

  const client = getAdminClient(req);
  const { data, error } = await client
    .from('organization_settings')
    .update(updates)
    .eq('id', 'current')
    .select()
    .single();

  if (error) {
    throw new HttpError(400, `Failed to update settings: ${error.message}`);
  }
  res.json(data);
});
