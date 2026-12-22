-- Already applied to the live database on 22 December 2026.
BEGIN;

REVOKE SELECT ON public.sessions FROM PUBLIC, anon, authenticated;
GRANT SELECT (id, name, invite_code, is_private, format, status, legs,
  ko_size, ko_legs, group_count, group_qualifiers, use_pots,
  group_count_auto, group_single_table, group_quals_auto,
  sort_order, created_at)
ON public.sessions TO anon, authenticated;
GRANT SELECT (owner_id) ON public.sessions TO authenticated;

CREATE OR REPLACE FUNCTION public.get_tournament_data(
  p_invite_code text, p_passcode text DEFAULT NULL)
RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public, extensions
AS $$
  SELECT jsonb_build_object(
    'players', COALESCE((SELECT jsonb_agg(to_jsonb(p) ORDER BY p.seat)
      FROM public.players p WHERE p.session_id = s.id), '[]'::jsonb),
    'matches', COALESCE((SELECT jsonb_agg(to_jsonb(m) ORDER BY m.matchday, m.id)
      FROM public.matches m WHERE m.session_id = s.id), '[]'::jsonb),
    'ratings', COALESCE((SELECT jsonb_agg(to_jsonb(r))
      FROM public.player_ratings r WHERE r.session_id = s.id), '[]'::jsonb),
    'groups', COALESCE((SELECT jsonb_agg(jsonb_build_object(
        'id', g.id, 'name', g.name, 'position', g.position) ORDER BY g.position)
      FROM public.session_groups g WHERE g.session_id = s.id), '[]'::jsonb)
  )
  FROM public.sessions s
  WHERE s.invite_code = p_invite_code
    AND (NOT s.is_private
         OR s.viewer_pass_hash = crypt(p_passcode, s.viewer_pass_hash));
$$;

REVOKE ALL ON FUNCTION public.get_tournament_data(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_tournament_data(text, text) TO anon, authenticated;

COMMIT;
