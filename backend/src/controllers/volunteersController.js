import { randomUUID } from 'node:crypto';
import { getAdminClient, publicSupabase, serviceSupabase } from '../config/supabase.js';
import { asyncHandler, HttpError } from '../utils/httpError.js';
import { requireFields, sanitizeString, sanitizeStringArray } from '../utils/validators.js';

export const submitVolunteerApplication = asyncHandler(async (req, res) => {
  requireFields(req.body, ['full_name', 'mobile', 'age', 'address']);

  const mobile = sanitizeString(req.body.mobile);
  if (mobile.replace(/\D/g, '').length < 10) {
    throw new HttpError(400, 'Please provide a valid 10-digit mobile number.');
  }

  const interestAreas = sanitizeStringArray(req.body.interest_areas);
  if (interestAreas.length === 0) {
    throw new HttpError(400, 'Please select at least one area of interest.');
  }

  const submissionId = randomUUID();
  const payload = {
    id: submissionId,
    full_name: sanitizeString(req.body.full_name),
    mobile,
    email: sanitizeString(req.body.email) || null,
    age: sanitizeString(req.body.age),
    address: sanitizeString(req.body.address),
    blood_group: sanitizeString(req.body.blood_group, 'O+'),
    occupation: sanitizeString(req.body.occupation) || null,
    interest_areas: interestAreas,
    message: sanitizeString(req.body.message) || null,
  };

  // Omit .select() so anon/publishable inserts obey write-only RLS without triggering private SELECT policies.
  const client = serviceSupabase || publicSupabase;
  const { error } = await client
    .from('volunteer_applications')
    .insert(payload);

  if (error) {
    throw new HttpError(400, `Failed to submit application: ${error.message}`);
  }

  res.status(201).json({
    id: submissionId,
    created_at: new Date().toISOString(),
    message: 'आपला स्वयंसेवक नोंदणी अर्ज यशस्वीरीत्या सादर झाला आहे! आमचे समन्वयक लवकरच संपर्क साधतील.',
  });
});

export const listVolunteerApplications = asyncHandler(async (req, res) => {
  const client = getAdminClient(req);
  const { data, error } = await client
    .from('volunteer_applications')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw new HttpError(500, error.message);
  res.json(data || []);
});

export const updateVolunteerApplication = asyncHandler(async (req, res) => {
  const client = getAdminClient(req);
  const updates = {};
  if (req.body.status) updates.status = req.body.status;

  const { data, error } = await client
    .from('volunteer_applications')
    .update(updates)
    .eq('id', req.params.id)
    .select()
    .maybeSingle();

  if (error) throw new HttpError(400, error.message);
  if (!data) throw new HttpError(404, 'Volunteer application not found.');
  res.json(data);
});

export const deleteVolunteerApplication = asyncHandler(async (req, res) => {
  const client = getAdminClient(req);
  const { data, error } = await client
    .from('volunteer_applications')
    .delete()
    .eq('id', req.params.id)
    .select()
    .maybeSingle();

  if (error) throw new HttpError(400, error.message);
  if (!data) throw new HttpError(404, 'Volunteer application not found.');
  res.json({ deleted: true, id: req.params.id });
});
