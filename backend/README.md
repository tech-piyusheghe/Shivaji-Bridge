# Shree Chhatrapati Shivaji Brigade — Backend API

Express.js REST API backed by Supabase PostgreSQL, Supabase Auth, and Supabase Storage.

## Endpoints

- `GET /api/health` — Backend and Supabase connection status (no secrets exposed)
- `GET /api/public/bootstrap` — All published public content in one request
- `GET /api/admin/overview` — Dynamic statistics & recent items (Admin JWT required)
- `POST /api/auth/login`, `POST /api/auth/forgot-password`, `POST /api/auth/logout`, `GET /api/auth/me`
- Resource CRUD (`/api/events`, `/api/gallery`, `/api/albums`, `/api/activities`, `/api/team`, `/api/announcements`):
  - `GET /` (published), `GET /admin/all` (admin), `GET /:id`, `POST /` (admin), `PUT /:id` (admin), `PATCH /:id/publish` (admin), `DELETE /:id` (admin)
- `GET /api/settings`, `PUT /api/settings` (admin)
- `POST /api/contact` (public), `GET /api/contact/admin/all` (admin), `PATCH /api/contact/:id` (admin), `DELETE /api/contact/:id` (admin)
- `POST /api/volunteers` (public), `GET /api/volunteers/admin/all` (admin), `PATCH /api/volunteers/:id` (admin), `DELETE /api/volunteers/:id` (admin)
- `POST /api/storage/upload` (admin), `POST /api/storage/upload-multiple` (admin), `DELETE /api/storage/object` (admin)

## Run

```bash
cd backend
npm install
npm start
```

Development mode with auto-reload:
```bash
npm run dev
```

Tests:
```bash
npm test
```
