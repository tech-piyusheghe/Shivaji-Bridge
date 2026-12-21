# Shree Chhatrapati Shivaji Brigade Samajsevi Sanghatana, Nagpur

Complete Full-Stack Web Platform consisting of three independent, connected applications backed by Supabase:

```text
.
├── frontend/                     # Existing Public Website (Vite + React, Port 5173)
├── admin/                        # Separate Admin Dashboard (Vite + React, Port 5174)
├── backend/                      # Express.js REST API Server (Node.js, Port 5000)
├── supabase/                     # PostgreSQL Migrations, RLS Policies, Storage & Seed SQL
├── FRONTEND_ANALYSIS.md          # Complete inspection of public website components & assets
└── FRONTEND_BACKEND_MAPPING.md   # Component ↔ Table ↔ API ↔ Storage ↔ Admin mapping
```

---

## 1. Supabase Setup (Required Before First Run)

1. Open your Supabase project (`https://vgcbhcwmyzcwqpfxskml.supabase.co`) → **SQL Editor**.
2. Execute in order:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_rls_and_storage.sql`
   - `supabase/seed.sql`
3. Verify **Project Settings → API** keys:
   - Update `frontend/.env`, `admin/.env`, and `backend/.env` with your verified Publishable/`anon` key if needed.
   - Add your private **Service Role / Secret Key** to `backend/.env` (`SUPABASE_SECRET_KEY=...`). Never expose it in `frontend/` or `admin/`.
4. Create your first Admin User in **Authentication → Users**, copy their UUID, and register them in `public.admin_profiles`:
   ```sql
   INSERT INTO public.admin_profiles (id, email, full_name, role, is_active)
   VALUES ('<AUTH_USER_UUID>', '<ADMIN_EMAIL>', 'Chief Administrator', 'super_admin', true);
   ```

---

## 2. Running All Three Applications Independently

### Terminal 1 — Backend API (Port 5000)
```bash
cd backend
npm install
npm start
```
Verify: `http://localhost:5000/api/health`

### Terminal 2 — Public Website Frontend (Port 5173)
```bash
cd frontend
npm install
npm run dev
```
Open: `http://localhost:5173`

### Terminal 3 — Separate Admin Dashboard (Port 5174)
```bash
cd admin
npm install
npm run dev -- --port 5174
```
Open: `http://localhost:5174`

---

## 3. Architecture & Features Summary

- **Database Tables:** `admin_profiles`, `organization_settings`, `events`, `gallery`, `photo_albums`, `activities`, `team_members`, `announcements`, `contact_messages`, `volunteer_applications`.
- **Storage Bucket:** `brigade-media` (public-read, admin-only write/update/delete; folders: `events/`, `gallery/`, `activities/`, `team/`, `organization/`).
- **Security:** Supabase Auth + server-side `requireAdmin` JWT & `admin_profiles` check + PostgreSQL RLS + `express-rate-limit` + CORS restricted to `FRONTEND_URL` & `ADMIN_URL`.
- **Realtime Sync:** Public website updates automatically via Supabase Realtime (`postgres_changes`) whenever an admin creates, edits, publishes/unpublishes, or deletes content.
- **Deployment:** Deploy `backend/` on Render/Railway/Fly.io, `frontend/` on Vercel/Netlify (`VITE_API_BASE_URL` pointing to deployed backend), and `admin/` as a separate Vercel/Netlify site (`VITE_API_BASE_URL` pointing to deployed backend, `ADMIN_URL` added to backend CORS).
