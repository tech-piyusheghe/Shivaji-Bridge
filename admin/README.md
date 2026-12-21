# Shree Chhatrapati Shivaji Brigade — Admin Dashboard

Standalone React + TypeScript Admin Application running on `http://localhost:5174`.

## Setup & Run

```bash
cd admin
npm install
npm run dev -- --port 5174
```

Configure `admin/.env` using `admin/.env.example`:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`
- `VITE_API_BASE_URL=http://localhost:5000`
- `VITE_PUBLIC_SITE_URL=http://localhost:5173`
