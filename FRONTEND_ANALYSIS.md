# Frontend Analysis

**Project:** Shree Chhatrapati Shivaji Brigade Samajsevi Sanghatana, Nagpur  
**Existing Public Frontend Location:** `frontend/`  
**Tech Stack:** React 19.2.8, TypeScript ~6.0.2, Vite 8.3.0, Tailwind CSS 3.4.17, Lucide Icons, `@supabase/supabase-js`

---

## 1. Existing Folder & File Structure (`frontend/`)

- `frontend/index.html` — Marathi (`lang="mr"`) entry document loading `Mukta`, `Noto Sans Devanagari`, and `Plus Jakarta Sans` Google Fonts, favicon `/images/logo.jpg`.
- `frontend/src/index.css` & `frontend/tailwind.config.js` — Saffron (`saffron-*`), Deep Navy (`navy-*`), Gold (`gold-*`), Ivory (`ivory-*`) design tokens, `.bg-heritage-grid` texture, fade/slide animations.
- `frontend/public/images/` — Preserved organization assets:
  - `logo.jpg`, `hero_banner.jpg`, `garba.jpg`, `dahi_handi.jpg`, `tree_plantation.jpg`, `community_service.jpg`, `blood_donation.jpg`
  - `dahihandi/*` (8 photos)
  - `raktdan/*` (9 photos + 9 raw backups)
  - `samuhik_sohla/*` (2 photos)
  - `tree_plantation/*` (1 newspaper clipping)
  - `vip/*` (3 VIP visit photos)

---

## 2. Existing Pages & Sections

1. **Home (`frontend/src/pages/HomePage.tsx`)**
   - Radiant Ivory & Bhagwa Hero with organization name, tagline, hero subtitle, `/images/hero_banner.jpg`, `/images/logo.jpg`, and 4 dynamic impact stats (`garbaYears`, `dahiHandiYears`, `totalVolunteers`, `totalBeneficiaries`).
   - Rajmudra & 4 Swarajya Pillars section with `about.historyHeading`, `about.historyParagraph1`, and `officeAddress`.
   - Featured Activities grid (up to 6 `ActivityItem` cards) with `EventDetailModal`.
   - Upcoming Events preview (up to 2 `EventScheduleItem` cards with `status === 'upcoming'`).
   - Gallery preview (6 `GalleryImage` thumbnails opening `LightboxModal`).
   - Leadership preview (4 `TeamMember` cards).
   - Bhagwa Swarajya CTA banner.
2. **About Us (`frontend/src/pages/AboutPage.tsx`)**
   - Displays `about.title`, `about.subtitle`, `about.historyHeading`, `about.historyParagraph1`, `about.historyParagraph2`, `about.pillars`, `about.vision`, `about.mission`, `about.values`, `stats`, and milestone timeline (`JOURNEY_MILESTONES`).
3. **Our Activities (`frontend/src/pages/ActivitiesPage.tsx`)**
   - Category tabs (`all`, `blood-donation`, `tree-plantation`, `dahi-handi`, `garba`, `community`, `vip`) filtering `ActivityItem[]`, plus Blood Donation & Samuhik Vivah spotlights.
4. **Gallery (`frontend/src/pages/GalleryPage.tsx`)**
   - Toggle between **All Photos** (category filter + keyword search) and **Event Albums** (`PhotoAlbum[]` drilldown), opening `LightboxModal`.
5. **Events (`frontend/src/pages/EventsPage.tsx`)**
   - Filterable list (`all`, `upcoming`, `previous`) of `EventScheduleItem[]`.
6. **Our Team (`frontend/src/pages/TeamPage.tsx`)**
   - Filterable (`all`, `core`, `director`) `TeamMember[]` cards.
7. **Contact Us (`frontend/src/pages/ContactPage.tsx`)**
   - Displays office address, phone numbers, email, WhatsApp link, social URLs, and Contact Inquiry form.
8. **Join Us (`frontend/src/pages/JoinUsPage.tsx`)**
   - Volunteer registration form (`fullName`, `mobile`, `email`, `age`, `address`, `bloodGroup`, `occupation`, `interestAreas[]`, `message`).

---

## 3. Shared Layout & UI Components (`frontend/src/components/`)

- `Navbar.tsx` — Top contact/WhatsApp strip + main nav + responsive mobile drawer
- `AnnouncementBar.tsx` — Home announcement ticker
- `Footer.tsx` — Tagline CTA, organization info, navigation links, key activities, contact & social links
- `MobileBottomNav.tsx` — Mobile bottom navigation bar
- `ActivityCard.tsx`, `EventDetailModal.tsx`, `LightboxModal.tsx`, `SectionHeader.tsx`

---

## 4. Content Requiring Admin Dashboard Control

All dynamic content rendered by the public site must be managed from the separate `admin/` application via `backend/`:
1. **Events** (`events`) — Upcoming & previous events, banner upload, status, dates, venue, highlights, publish toggle, sort order.
2. **Gallery & Albums** (`gallery`, `photo_albums`) — Single/multi-image uploads to Supabase Storage, title, description, category, year, event/album link, publish toggle, sort order.
3. **Activities** (`activities`) — Social & cultural activity cards, cover & multi-photo gallery, schedule, location, publish toggle, sort order.
4. **Team Members** (`team_members`) — Core committee & directors, profile photo upload, designation, biography, phone, publish toggle, order index.
5. **Announcements** (`announcements`) — Home ticker announcements, badge, date, priority/order, publish toggle.
6. **About & Organization Settings** (`organization_settings`) — Organization name, logo URL/upload, taglines, stats, history, mission, vision, values, address, phone, email, WhatsApp, social URLs.
7. **Contact Messages & Volunteers** (`contact_messages`, `volunteer_applications`) — Read/unread, status management, delete.

