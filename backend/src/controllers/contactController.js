import { randomUUID } from 'node:crypto';
import { getAdminClient, publicSupabase, serviceSupabase } from '../config/supabase.js';
import { asyncHandler, HttpError } from '../utils/httpError.js';
import { requireFields, sanitizeString } from '../utils/validators.js';

export const submitContactMessage = asyncHandler(async (req, res) => {
  requireFields(req.body, ['full_name', 'mobile', 'message']);

  const mobile = sanitizeString(req.body.mobile);
  if (mobile.replace(/\D/g, '').length < 10) {
    throw new HttpError(400, 'Please provide a valid 10-digit mobile number.');
  }

  const submissionId = randomUUID();
  const payload = {
    id: submissionId,
    full_name: sanitizeString(req.body.full_name),
    mobile,
    email: sanitizeString(req.body.email) || null,
    subject: sanitizeString(req.body.subject, 'सामान्य संपर्क'),
    message: sanitizeString(req.body.message),
  };

  // Omit .select() so anon/publishable inserts obey write-only RLS without triggering private SELECT policies.
  const client = serviceSupabase || publicSupabase;
  const { error } = await client
    .from('contact_messages')
    .insert(payload);

  if (error) {
    throw new HttpError(400, `Failed to submit contact message: ${error.message}`);
  }

  res.status(201).json({
    id: submissionId,
    created_at: new Date().toISOString(),
    message: 'आपला संदेश यशस्वीरीत्या प्राप्त झाला आहे. आमचे प्रतिनिधी लवकरच संपर्क साधतील.',
  });
});

export const listContactMessages = asyncHandler(async (req, res) => {
  const client = getAdminClient(req);
  const { data, error } = await client
    .from('contact_messages')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw new HttpError(500, error.message);
  res.json(data || []);
});

export const updateContactMessage = asyncHandler(async (req, res) => {
  const client = getAdminClient(req);
  const updates = {};
  if (typeof req.body.is_read === 'boolean') updates.is_read = req.body.is_read;
  if (req.body.status) updates.status = req.body.status;

  const { data, error } = await client
    .from('contact_messages')
    .update(updates)
    .eq('id', req.params.id)
    .select()
    .maybeSingle();

  if (error) throw new HttpError(400, error.message);
  if (!data) throw new HttpError(404, 'Contact message not found.');
  res.json(data);
});

export const deleteContactMessage = asyncHandler(async (req, res) => {
  const client = getAdminClient(req);
  const { data, error } = await client
    .from('contact_messages')
    .delete()
    .eq('id', req.params.id)
    .select()
    .maybeSingle();

  if (error) throw new HttpError(400, error.message);
  if (!data) throw new HttpError(404, 'Contact message not found.');
  res.json({ deleted: true, id: req.params.id });
});
