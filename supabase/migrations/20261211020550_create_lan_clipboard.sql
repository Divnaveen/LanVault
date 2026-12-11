/*
# Create lan_clipboard table for live LAN clipboard sync

1. New Tables
- `lan_clipboard`
  - `id` (uuid, primary key, default gen_random_uuid())
  - `content` (text, not null) - the clipboard text or link shared between views
  - `sender` (text, not null) - display label of which view sent it, e.g. "PC Host" or "Mobile Client"
  - `created_at` (timestamptz, default now())

2. Security
- RLS is ENABLED on `lan_clipboard`.
- This is a single-tenant, no-sign-in app: the clipboard is intentionally shared between
  the PC Host view and the Mobile Client view of the same user, so policies target
  `anon, authenticated` and intentionally use `USING (true)` / `WITH CHECK (true)`.
- 2 policies: SELECT (read shared entries) and INSERT (add new entries). No UPDATE/DELETE
  is granted because entries are immutable.
- Grants: SELECT, INSERT to `anon` and `authenticated` only.

3. Realtime
- The table is added to the `supabase_realtime` publication so new clipboard entries
  stream live to both views without polling.
*/

CREATE TABLE IF NOT EXISTS lan_clipboard (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content text NOT NULL,
  sender text NOT NULL DEFAULT 'Unknown',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE lan_clipboard ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON lan_clipboard TO anon, authenticated;

DROP POLICY IF EXISTS "Anyone can read shared clipboard" ON lan_clipboard;
CREATE POLICY "Anyone can read shared clipboard"
ON lan_clipboard FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Anyone can add to shared clipboard" ON lan_clipboard;
CREATE POLICY "Anyone can add to shared clipboard"
ON lan_clipboard FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'lan_clipboard'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.lan_clipboard;
  END IF;
END $$;