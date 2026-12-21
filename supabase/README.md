# Supabase Database, Auth, Storage & Realtime Setup

## 1. Run SQL Migrations
Open your Supabase Dashboard (`https://vgcbhcwmyzcwqpfxskml.supabase.co`) → **SQL Editor**, and run these scripts in order:
1. `supabase/migrations/001_initial_schema.sql` — Creates all 10 tables, triggers, and indexes.
2. `supabase/migrations/002_rls_and_storage.sql` — Enables Row Level Security (RLS), creates the 5 public/admin-guarded Storage buckets (`events`, `gallery`, `activities`, `team`, `organization`), and enables Realtime.
3. `supabase/seed.sql` — Seeds the initial Marathi organization settings, events, albums, gallery images, activities, team members, and announcements.

## 2. Create Initial Administrator Account
Public admin registration is intentionally disabled. To create your first administrator:
1. Go to **Supabase Dashboard → Authentication → Users → Add User**.
2. Create a user with your admin email and strong password (check **Auto Confirm User**).
3. Copy the created user's **UUID** and run in **SQL Editor**:
   ```sql
   INSERT INTO public.admin_profiles (id, email, full_name, role, is_active)
   VALUES ('<AUTH_USER_UUID>', '<ADMIN_EMAIL>', 'Chief Administrator', 'super_admin', true);
   ```

## 3. Storage Bucket (`brigade-media`)
- Single public-read, admin-write bucket: `brigade-media`
- Organized cleanly by folder prefix:
  - `brigade-media/events/` — Event banner images
  - `brigade-media/gallery/` — Gallery photos and album covers
  - `brigade-media/activities/` — Activity cover & detail images
  - `brigade-media/team/` — Team member portraits
  - `brigade-media/organization/` — Organization logo & hero visuals
