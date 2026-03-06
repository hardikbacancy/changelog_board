-- ============================================================
-- MyApp Updates — Seed / Demo Data
-- Run AFTER schema.sql in your Supabase SQL Editor
-- ============================================================

INSERT INTO public.changelog_entries (title, description, version, type, published_at)
VALUES

(
  'Dark Mode Is Finally Here',
  E'We''ve heard you loud and clear — **dark mode** has arrived across the entire app!\n\n### What''s included\n\n- Automatic detection of your system preference\n- Manual toggle in **Settings → Appearance**\n- Smooth transition animations between themes\n- Full support for all dashboards, modals, and sidebar panels\n\nYour preference is saved to your profile so it follows you across devices.',
  'v2.4.0',
  'feature',
  NOW() - INTERVAL '2 days'
),

(
  'Fixed: Notifications Not Clearing on Mobile',
  E'A bug was causing the notification badge to persist even after viewing all notifications on iOS Safari and Android Chrome.\n\n**Root cause:** A race condition in the badge-update listener when the app was backgrounded.\n\n**Fixed in this release.** The badge now clears reliably within 1 second of opening the notification panel.',
  'v2.3.2',
  'bugfix',
  NOW() - INTERVAL '8 days'
),

(
  'Dashboard Redesign — Faster & Cleaner',
  E'The main dashboard has been rebuilt from scratch with a focus on clarity and speed.\n\n### Key changes\n\n- **50% faster** initial load time (lazy-loaded widgets)\n- Collapsible sidebar with keyboard shortcut `⌘ B`\n- New **Activity Feed** widget showing team actions in real time\n- Resizable and reorderable widget grid\n- Mobile layout now matches the desktop experience\n\nAll your existing dashboard configurations have been automatically migrated.',
  'v2.3.0',
  'improvement',
  NOW() - INTERVAL '15 days'
),

(
  'Webhook Support for All Events',
  E'You can now subscribe to **any app event** via webhooks — perfect for integrations with Zapier, Slack, or your own backend.\n\n### Getting started\n\n1. Go to **Settings → Integrations → Webhooks**\n2. Add an endpoint URL\n3. Choose which events to subscribe to\n4. Save and receive a signing secret\n\n### Available events\n\n- `user.created` / `user.deleted`\n- `project.created` / `project.updated`\n- `comment.posted`\n- `export.completed`\n\nAll payloads are signed with HMAC-SHA256. Full docs available in the [Developer Guide](#).',
  'v2.2.0',
  'feature',
  NOW() - INTERVAL '32 days'
),

(
  'Performance Improvements Across the Board',
  E'This release focuses entirely on speed and reliability.\n\n- **API response times** reduced by ~35% on average\n- Database queries optimised with better indexing\n- Image assets are now served via CDN with `next/image` optimisation\n- Reduced JavaScript bundle size by **120 kB** (gzipped)\n- Memory usage on the server dropped by ~20%\n\nNo breaking changes — just a noticeably snappier experience.',
  'v2.1.1',
  'improvement',
  NOW() - INTERVAL '47 days'
),

(
  'Introducing Team Collaboration',
  E'MyApp is no longer just for solo users. **Teams are here!**\n\n### What you can do now\n\n- Create a team workspace and invite members by email\n- Assign roles: **Owner**, **Editor**, **Viewer**\n- Share projects, comments, and exports with your team\n- Real-time presence indicators — see who''s online\n- Unified billing under one subscription\n\n### Pricing\n\nTeam features are available on the **Pro** and **Business** plans. Existing users get a **14-day free trial** automatically applied.\n\nWe can''t wait to see what you build together.',
  'v2.1.0',
  'feature',
  NOW() - INTERVAL '61 days'
);

-- -------------------------------------------------------
-- Seed some reactions so the page looks active
-- (uses fake session IDs — safe for demo purposes)
-- -------------------------------------------------------

DO $$
DECLARE
  entry_ids UUID[];
  eid UUID;
BEGIN
  SELECT ARRAY(SELECT id FROM public.changelog_entries ORDER BY published_at DESC)
  INTO entry_ids;

  -- Entry 1 (Dark Mode)
  eid := entry_ids[1];
  INSERT INTO public.reactions (entry_id, emoji, session_id) VALUES
    (eid, '👍', 'seed-s1'), (eid, '👍', 'seed-s2'), (eid, '👍', 'seed-s3'),
    (eid, '👍', 'seed-s4'), (eid, '👍', 'seed-s5'), (eid, '👍', 'seed-s6'),
    (eid, '❤️', 'seed-s1'), (eid, '❤️', 'seed-s2'), (eid, '❤️', 'seed-s3'),
    (eid, '❤️', 'seed-s4'), (eid, '❤️', 'seed-s5'),
    (eid, '🎉', 'seed-s1'), (eid, '🎉', 'seed-s2'), (eid, '🎉', 'seed-s3'),
    (eid, '🎉', 'seed-s4')
  ON CONFLICT DO NOTHING;

  -- Entry 2 (Bug Fix)
  eid := entry_ids[2];
  INSERT INTO public.reactions (entry_id, emoji, session_id) VALUES
    (eid, '👍', 'seed-s1'), (eid, '👍', 'seed-s2'), (eid, '👍', 'seed-s3'),
    (eid, '❤️', 'seed-s1'), (eid, '❤️', 'seed-s2'),
    (eid, '🎉', 'seed-s1')
  ON CONFLICT DO NOTHING;

  -- Entry 3 (Dashboard)
  eid := entry_ids[3];
  INSERT INTO public.reactions (entry_id, emoji, session_id) VALUES
    (eid, '👍', 'seed-s1'), (eid, '👍', 'seed-s2'), (eid, '👍', 'seed-s3'),
    (eid, '👍', 'seed-s4'), (eid, '👍', 'seed-s5'),
    (eid, '❤️', 'seed-s1'), (eid, '❤️', 'seed-s2'), (eid, '❤️', 'seed-s3'),
    (eid, '🎉', 'seed-s1'), (eid, '🎉', 'seed-s2'), (eid, '🎉', 'seed-s3'),
    (eid, '🎉', 'seed-s4')
  ON CONFLICT DO NOTHING;

  -- Entry 4 (Webhooks)
  eid := entry_ids[4];
  INSERT INTO public.reactions (entry_id, emoji, session_id) VALUES
    (eid, '👍', 'seed-s1'), (eid, '👍', 'seed-s2'), (eid, '👍', 'seed-s3'),
    (eid, '❤️', 'seed-s1'),
    (eid, '🎉', 'seed-s1'), (eid, '🎉', 'seed-s2')
  ON CONFLICT DO NOTHING;

  -- Entry 5 (Performance)
  eid := entry_ids[5];
  INSERT INTO public.reactions (entry_id, emoji, session_id) VALUES
    (eid, '👍', 'seed-s1'), (eid, '👍', 'seed-s2'),
    (eid, '❤️', 'seed-s1'),
    (eid, '🎉', 'seed-s1')
  ON CONFLICT DO NOTHING;

  -- Entry 6 (Teams)
  eid := entry_ids[6];
  INSERT INTO public.reactions (entry_id, emoji, session_id) VALUES
    (eid, '👍', 'seed-s1'), (eid, '👍', 'seed-s2'), (eid, '👍', 'seed-s3'),
    (eid, '👍', 'seed-s4'), (eid, '👍', 'seed-s5'),
    (eid, '❤️', 'seed-s1'), (eid, '❤️', 'seed-s2'), (eid, '❤️', 'seed-s3'),
    (eid, '❤️', 'seed-s4'),
    (eid, '🎉', 'seed-s1'), (eid, '🎉', 'seed-s2'), (eid, '🎉', 'seed-s3'),
    (eid, '🎉', 'seed-s4'), (eid, '🎉', 'seed-s5')
  ON CONFLICT DO NOTHING;
END $$;
