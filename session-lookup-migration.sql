-- Run the function part before deploying the frontend that calls it.
BEGIN;

CREATE OR REPLACE FUNCTION public.find_session(
  p_id uuid DEFAULT NULL, p_invite_code text DEFAULT NULL)
RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT to_jsonb(x) FROM (
    SELECT id, name, format, status, legs, ko_size, ko_legs, group_count,
      group_qualifiers, use_pots, group_count_auto, group_single_table,
      group_quals_auto, sort_order, created_at, invite_code, is_private
    FROM public.sessions
    WHERE CASE WHEN p_id IS NOT NULL THEN id = p_id
               ELSE invite_code = p_invite_code END
  ) x;
$$;

REVOKE ALL ON FUNCTION public.find_session(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.find_session(uuid, text) TO anon, authenticated;

COMMIT;

-- Run only AFTER the new frontend is live:
-- DROP POLICY sessions_public_read ON public.sessions;
