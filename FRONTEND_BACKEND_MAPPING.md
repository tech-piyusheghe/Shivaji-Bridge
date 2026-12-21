# Frontend ↔ Admin ↔ Backend ↔ Supabase Mapping

## 1. Three-Application Data Flow

```text
  [ ADMIN APP (admin/ :5174) ]
        │  Supabase Auth JWT (Bearer Token) + Multipart Images / JSON
        ▼
  [ EXPRESS BACKEND (backend/ :5000) ]
        │  Verifies JWT & admin_profiles role -> Executes CRUD / Storage upload
        ▼
  [ SUPABASE (PostgreSQL + Auth + Storage + Realtime) ]
        │  RLS enforces public-read (is_published = true) & private contact_messages
        ▼
  [ PUBLIC FRONTEND (frontend/ :5173) ]
        │  Fetches /api/public/bootstrap + subscribes to Supabase Realtime changes
```

---

## 2. Section-by-Section Mapping

| Public Frontend Section | Frontend Component(s) | Supabase Table | Storage Bucket | Backend API Endpoints | Admin Page (`admin/src/pages/`) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Events** | `HomePage.tsx`, `EventsPage.tsx` | `events` | `events` | `GET /api/events`<br>`GET /api/events/admin/all`<br>`POST /api/events`<br>`PUT /api/events/:id`<br>`PATCH /api/events/:id/publish`<br>`DELETE /api/events/:id` | `EventsPage.tsx` |
| **Gallery** | `HomePage.tsx`, `GalleryPage.tsx`, `LightboxModal.tsx` | `gallery`, `photo_albums` | `gallery` | `GET /api/gallery`, `GET /api/albums`<br>`GET /api/gallery/admin/all`<br>`POST /api/gallery`, `PUT /api/gallery/:id`<br>`PATCH /api/gallery/:id/publish`<br>`DELETE /api/gallery/:id` | `GalleryPage.tsx` |
| **Activities** | `HomePage.tsx`, `ActivitiesPage.tsx`, `ActivityCard.tsx`, `EventDetailModal.tsx` | `activities` | `activities` | `GET /api/activities`<br>`GET /api/activities/admin/all`<br>`POST /api/activities`, `PUT /api/activities/:id`<br>`PATCH /api/activities/:id/publish`<br>`DELETE /api/activities/:id` | `ActivitiesPage.tsx` |
| **Team** | `HomePage.tsx`, `TeamPage.tsx` | `team_members` | `team` | `GET /api/team`<br>`GET /api/team/admin/all`<br>`POST /api/team`, `PUT /api/team/:id`<br>`PATCH /api/team/:id/publish`<br>`DELETE /api/team/:id` | `TeamPage.tsx` |
| **Announcements** | `AnnouncementBar.tsx` | `announcements` | — | `GET /api/announcements`<br>`GET /api/announcements/admin/all`<br>`POST /api/announcements`<br>`PUT /api/announcements/:id`<br>`PATCH /api/announcements/:id/publish`<br>`DELETE /api/announcements/:id` | `AnnouncementsPage.tsx` |
| **About & Settings** | `AboutPage.tsx`, `HomePage.tsx`, `Navbar.tsx`, `Footer.tsx`, `ContactPage.tsx` | `organization_settings` | `organization` | `GET /api/settings`<br>`PUT /api/settings` | `AboutPage.tsx` & `SettingsPage.tsx` |
| **Contact Form** | `ContactPage.tsx` | `contact_messages` | — | `POST /api/contact` (public)<br>`GET /api/contact/admin/all`<br>`PATCH /api/contact/:id`<br>`DELETE /api/contact/:id` | `MessagesPage.tsx` |
| **Volunteer Form** | `JoinUsPage.tsx` | `volunteer_applications` | — | `POST /api/volunteers` (public)<br>`GET /api/volunteers/admin/all`<br>`PATCH /api/volunteers/:id`<br>`DELETE /api/volunteers/:id` | `MessagesPage.tsx` |
| **Admin Auth & Overview** | — | `admin_profiles` | — | `POST /api/auth/login`, `POST /api/auth/logout`<br>`POST /api/auth/forgot-password`, `GET /api/auth/me`<br>`GET /api/admin/overview` | `LoginPage.tsx` & `DashboardPage.tsx` |

---

## 3. Storage Bucket (`brigade-media`) & Image Upload Endpoints

All uploaded media resides in the **`brigade-media`** Supabase Storage bucket (public read, admin-only upload/update/delete via RLS), organized by folder:

| Folder Path in `brigade-media` | Usage | Upload / Delete Endpoint |
| :--- | :--- | :--- |
| `brigade-media/events/*` | Event banner images | `POST /api/storage/upload` (`bucket=events`) |
| `brigade-media/gallery/*` | Single & multi-image gallery uploads and album covers | `POST /api/storage/upload` / `POST /api/storage/upload-multiple` (`bucket=gallery`) |
| `brigade-media/activities/*` | Activity cover & gallery photos | `POST /api/storage/upload` (`bucket=activities`) |
| `brigade-media/team/*` | Team member profile portraits | `POST /api/storage/upload` (`bucket=team`) |
| `brigade-media/organization/*` | Organization logo & hero assets | `POST /api/storage/upload` (`bucket=organization`) |

Delete endpoint: `DELETE /api/storage/object` (admin-only).

---

## 4. Realtime Synchronization Flow

`frontend/src/services/supabaseClient.ts` subscribes to Supabase Realtime `postgres_changes` across `organization_settings`, `activities`, `events`, `photo_albums`, `gallery`, `team_members`, and `announcements`. Whenever the Admin Dashboard creates, edits, publishes/unpublishes, or deletes a record via the Express backend, the public frontend automatically re-fetches `/api/public/bootstrap` without requiring a manual page reload (plus window-focus and 60s fallback refresh).
