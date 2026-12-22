-- Session-only announcements migration.
-- Old unscoped/global rows are archived privately, then removed from the live table.
-- The archive is not used by the application.

ALTER TABLE public.announcements
  ADD COLUMN IF NOT EXISTS session_id uuid;

CREATE TABLE IF NOT EXISTS public.announcements_global_archive (
  id bigint PRIMARY KEY,
  message text NOT NULL,
  active boolean NOT NULL,
  expires_at bigint,
  updated_at timestamptz NOT NULL,
  archived_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.announcements_global_archive
  (id, message, active, expires_at, updated_at)
SELECT a.id, a.message, a.active, a.expires_at, a.updated_at
FROM public.announcements AS a
WHERE a.session_id IS NULL
  AND NOT EXISTS (
    SELECT 1
    FROM public.announcements_global_archive AS old
    WHERE old.id = a.id
  );

DELETE FROM public.announcements
WHERE session_id IS NULL;

ALTER TABLE public.announcements
  DROP COLUMN IF EXISTS scope;

-- Ensure new per-session rows receive an id even if the old table had no
-- identity/serial default configured.
DO $$
DECLARE
  identity_flag text;
  column_default_value text;
  next_id bigint;
BEGIN
  SELECT is_identity, column_default
    INTO identity_flag, column_default_value
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'announcements'
    AND column_name = 'id';

  IF COALESCE(identity_flag, 'NO') <> 'YES'
     AND column_default_value IS NULL
     AND pg_get_serial_sequence('public.announcements', 'id') IS NULL THEN
    CREATE SEQUENCE IF NOT EXISTS public.announcements_id_seq;
    ALTER SEQUENCE public.announcements_id_seq
      OWNED BY public.announcements.id;

    SELECT COALESCE(MAX(id), 0) + 1
      INTO next_id
    FROM public.announcements;

    PERFORM setval('public.announcements_id_seq', next_id, false);
    ALTER TABLE public.announcements
      ALTER COLUMN id SET DEFAULT nextval('public.announcements_id_seq');
  END IF;
END
$$;

ALTER TABLE public.announcements
  ALTER COLUMN session_id SET NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'announcements_session_id_fkey'
      AND conrelid = 'public.announcements'::regclass
  ) THEN
    ALTER TABLE public.announcements
      ADD CONSTRAINT announcements_session_id_fkey
      FOREIGN KEY (session_id)
      REFERENCES public.sessions(id)
      ON DELETE CASCADE;
  END IF;
END
$$;

CREATE UNIQUE INDEX IF NOT EXISTS announcements_one_per_session_idx
  ON public.announcements(session_id);

ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS announcements_owner_select ON public.announcements;
CREATE POLICY announcements_owner_select
  ON public.announcements
  FOR SELECT
  TO authenticated
  USING (public.is_session_owner(session_id));

DROP POLICY IF EXISTS announcements_owner_insert ON public.announcements;
CREATE POLICY announcements_owner_insert
  ON public.announcements
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_session_owner(session_id));

DROP POLICY IF EXISTS announcements_owner_update ON public.announcements;
CREATE POLICY announcements_owner_update
  ON public.announcements
  FOR UPDATE
  TO authenticated
  USING (public.is_session_owner(session_id))
  WITH CHECK (public.is_session_owner(session_id));

DROP POLICY IF EXISTS announcements_owner_delete ON public.announcements;
CREATE POLICY announcements_owner_delete
  ON public.announcements
  FOR DELETE
  TO authenticated
  USING (public.is_session_owner(session_id));

-- Visitors read a single announcement through this function, which verifies
-- the invite code and, for private sessions, the viewer passcode.
CREATE OR REPLACE FUNCTION public.get_session_announcement(
  p_invite_code text,
  p_passcode text DEFAULT NULL
)
RETURNS TABLE (
  id bigint,
  message text,
  active boolean,
  expires_at bigint,
  updated_at timestamptz,
  session_id uuid
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, extensions
AS $$
  SELECT
    a.id,
    a.message,
    a.active,
    a.expires_at,
    a.updated_at,
    a.session_id
  FROM public.sessions AS s
  JOIN public.announcements AS a
    ON a.session_id = s.id
  WHERE s.invite_code = btrim(COALESCE(p_invite_code, ''))
    AND a.active IS TRUE
    AND btrim(COALESCE(a.message, '')) <> ''
    AND (
      a.expires_at IS NULL
      OR a.expires_at > (extract(epoch FROM now()) * 1000)::bigint
    )
    AND (
      s.is_private IS FALSE
      OR (
        s.viewer_pass_hash IS NOT NULL
        AND NULLIF(p_passcode, '') IS NOT NULL
        AND s.viewer_pass_hash = crypt(p_passcode, s.viewer_pass_hash)
      )
    )
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.get_session_announcement(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_session_announcement(text, text) TO anon, authenticated;

-- Do not permit direct anonymous reads or writes to the announcement table.
REVOKE ALL ON TABLE public.announcements FROM anon, authenticated;
REVOKE ALL PRIVILEGES (id, message, active, expires_at, updated_at, session_id)
  ON TABLE public.announcements FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.announcements TO authenticated;

DO $$
DECLARE
  seq_name text;
BEGIN
  seq_name := pg_get_serial_sequence('public.announcements', 'id');
  IF seq_name IS NOT NULL THEN
    EXECUTE format('GRANT USAGE, SELECT ON SEQUENCE %s TO authenticated', seq_name);
  END IF;
END
$$;

REVOKE ALL ON TABLE public.announcements_global_archive FROM anon, authenticated;

ALTER TABLE public.announcements_global_archive ENABLE ROW LEVEL SECURITY;
