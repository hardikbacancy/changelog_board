# MyApp Updates — Public Changelog Board

A production-ready Next.js 15 changelog board where visitors react to product updates with live emoji counts powered by Supabase Realtime.

## Features

- **Public changelog** — clean, responsive feed of product updates
- **Live emoji reactions** (👍 ❤️ 🎉) with real-time counts via Supabase Realtime
- **Once-per-browser reactions** — tracked via a UUID stored in `localStorage`; UNIQUE constraint enforced in the DB
- **Admin dashboard** — protected by Supabase Auth (email/password)
- **Full CRUD** — create, edit, delete changelog entries with Markdown support
- **Seed data** — 6 demo entries with reactions so the app looks populated on first visit
- **Vercel-ready** — zero-config deployment

## Tech Stack

| Layer | Tech |
|---|---|
| Framework | Next.js 15 (App Router) |
| Styling | Tailwind CSS + `@tailwindcss/typography` |
| Auth & DB | Supabase (Auth + Postgres + Realtime) |
| Deployment | Vercel |

---

## Setup

### 1. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) → **New Project**
2. Once created, open **SQL Editor** and run the files in order:
   - `supabase/schema.sql` — creates tables, RLS policies, and Realtime config
   - `supabase/seed.sql` — inserts 6 demo entries with reactions

### 2. Create an Admin User

In your Supabase dashboard → **Authentication → Users → Add user**

Enter an email and password — this is your admin login for `/admin`.

### 3. Configure Environment Variables

Copy `.env.local.example` to `.env.local` and fill in your values:

```bash
cp .env.local.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

Find these in Supabase → **Project Settings → API**.

### 4. Install & Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the public changelog.
Open [http://localhost:3000/admin](http://localhost:3000/admin) for the admin panel.

---

## Deploy to Vercel

1. Push this repo to GitHub
2. Import into [Vercel](https://vercel.com)
3. Add the two environment variables under **Settings → Environment Variables**
4. Deploy — done

---

## Project Structure

```
changelog_board/
├── app/
│   ├── page.tsx                  # Public changelog
│   ├── layout.tsx
│   ├── globals.css
│   ├── actions/
│   │   ├── auth.ts               # Login / logout server actions
│   │   └── entries.ts            # Create / update / delete server actions
│   └── admin/
│       ├── layout.tsx            # Admin shell with nav
│       ├── page.tsx              # Dashboard — list + create form
│       ├── login/page.tsx        # Login page
│       └── [id]/edit/page.tsx    # Edit entry page
├── components/
│   ├── Header.tsx                # Public site header
│   ├── ChangelogCard.tsx         # Entry card (Server Component)
│   ├── ReactionBar.tsx           # Live reactions (Client Component)
│   ├── EntryForm.tsx             # Create/edit form (Client Component)
│   └── AdminEntryRow.tsx         # Admin list row with delete confirm
├── lib/
│   ├── types.ts
│   └── supabase/
│       ├── client.ts             # Browser Supabase client
│       └── server.ts             # Server Supabase client
├── middleware.ts                 # Auth guard for /admin routes
└── supabase/
    ├── schema.sql                # Tables, RLS, Realtime
    └── seed.sql                  # Demo data
```

---

## How Reactions Work

1. On first visit, a UUID is generated and stored in `localStorage` as `changelog_session_id`
2. Clicking a reaction button inserts a row into the `reactions` table with `(entry_id, emoji, session_id)` — a `UNIQUE` constraint prevents duplicates at the DB level
3. Clicking again deletes the row (toggle behaviour)
4. Every `ChangelogCard` subscribes to its own Supabase Realtime channel filtered by `entry_id` — INSERT/DELETE events from **other** sessions update the count live; the local user's actions are handled optimistically
5. `REPLICA IDENTITY FULL` is set on the `reactions` table so DELETE events carry the full old row (needed to identify which emoji was removed)
