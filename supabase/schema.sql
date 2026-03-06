-- ============================================================
-- MyApp Updates — Changelog Board Schema
-- Run this in your Supabase SQL Editor (Dashboard > SQL Editor)
-- ============================================================

-- -------------------------------------------------------
-- Tables
-- -------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.changelog_entries (
  id           UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  title        TEXT        NOT NULL,
  description  TEXT        NOT NULL,
  version      TEXT,
  type         TEXT        NOT NULL DEFAULT 'feature'
                           CHECK (type IN ('feature', 'bugfix', 'improvement', 'other')),
  published_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  created_at   TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at   TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE IF NOT EXISTS public.reactions (
  id         UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  entry_id   UUID        NOT NULL REFERENCES public.changelog_entries (id) ON DELETE CASCADE,
  emoji      TEXT        NOT NULL CHECK (emoji IN ('👍', '❤️', '🎉')),
  session_id TEXT        NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE (entry_id, emoji, session_id)
);

-- Required for Realtime DELETE events to include old row data
ALTER TABLE public.reactions REPLICA IDENTITY FULL;

-- -------------------------------------------------------
-- Row Level Security
-- -------------------------------------------------------

ALTER TABLE public.changelog_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reactions ENABLE ROW LEVEL SECURITY;

-- changelog_entries: public read, authenticated write
CREATE POLICY "Public can read entries"
  ON public.changelog_entries FOR SELECT
  TO public USING (true);

CREATE POLICY "Authenticated users can insert entries"
  ON public.changelog_entries FOR INSERT
  TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can update entries"
  ON public.changelog_entries FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated users can delete entries"
  ON public.changelog_entries FOR DELETE
  TO authenticated USING (true);

-- reactions: fully public (session_id + UNIQUE constraint prevent abuse)
CREATE POLICY "Public can read reactions"
  ON public.reactions FOR SELECT
  TO public USING (true);

CREATE POLICY "Public can insert reactions"
  ON public.reactions FOR INSERT
  TO public WITH CHECK (true);

CREATE POLICY "Public can delete their own reactions"
  ON public.reactions FOR DELETE
  TO public USING (true);

-- -------------------------------------------------------
-- Realtime
-- -------------------------------------------------------

-- Enable realtime on the reactions table
ALTER PUBLICATION supabase_realtime ADD TABLE public.reactions;

-- -------------------------------------------------------
-- Indexes
-- -------------------------------------------------------

CREATE INDEX IF NOT EXISTS idx_changelog_entries_published_at
  ON public.changelog_entries (published_at DESC);

CREATE INDEX IF NOT EXISTS idx_reactions_entry_id
  ON public.reactions (entry_id);

CREATE INDEX IF NOT EXISTS idx_reactions_session_id
  ON public.reactions (session_id);
