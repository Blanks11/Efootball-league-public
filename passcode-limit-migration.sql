-- Limit passcode guessing: 10 different wrong passcodes per visitor, per tournament, per 10 minutes.
begin;

create table if not exists public.passcode_failures (
  ip text not null,
  session_id uuid not null references public.sessions(id) on delete cascade,
  guess text not null,
  tried_at timestamptz not null default now(),
  primary key (ip, session_id, guess)
);
alter table public.passcode_failures enable row level security;
revoke all on public.passcode_failures from public, anon, authenticated;

create or replace function public.check_passcode(p_session_id uuid, p_passcode text)
returns boolean language plpgsql volatile security definer
set search_path to 'public', 'extensions'
as $$
declare
  v_private boolean;
  v_hash text;
  v_headers json := nullif(current_setting('request.headers', true), '')::json;
  v_ip text;
begin
  select is_private, viewer_pass_hash into v_private, v_hash
    from public.sessions where id = p_session_id;
  if not found then return false; end if;
  if not v_private then return true; end if;
  if v_hash is null or coalesce(p_passcode, '') = '' then return false; end if;

  v_ip := coalesce(v_headers->>'cf-connecting-ip',
                   split_part(v_headers->>'x-forwarded-for', ',', 1),
                   'unknown');
  -- stops many parallel requests from slipping past the count
  perform pg_advisory_xact_lock(hashtext(v_ip || p_session_id::text));

  if (select count(*) from public.passcode_failures
       where ip = v_ip and session_id = p_session_id
         and tried_at > now() - interval '10 minutes') >= 10 then
    return false;
  end if;

  if crypt(p_passcode, v_hash) = v_hash then return true; end if;

  delete from public.passcode_failures where tried_at <= now() - interval '10 minutes';
  insert into public.passcode_failures (ip, session_id, guess)
    values (v_ip, p_session_id, md5(v_hash || p_passcode))
    on conflict do nothing;
  return false;
end;
$$;
revoke execute on function public.check_passcode(uuid, text) from public, anon, authenticated;

create or replace function public.verify_viewer_access(p_invite_code text, p_passcode text)
returns table(session_id uuid, allowed boolean) language sql volatile security definer
set search_path to 'public', 'extensions'
as $$
  select s.id, public.check_passcode(s.id, p_passcode)
    from public.sessions s where s.invite_code = trim(p_invite_code) limit 1;
$$;

create or replace function public.get_session_announcement(p_invite_code text, p_passcode text default null)
returns table(id bigint, message text, active boolean, expires_at bigint, updated_at timestamptz, session_id uuid)
language sql volatile security definer
set search_path to 'public', 'extensions'
as $$
  select a.id, a.message, a.active, a.expires_at, a.updated_at, a.session_id
    from public.sessions s
    join public.announcements a on a.session_id = s.id
   where s.invite_code = btrim(coalesce(p_invite_code, ''))
     and a.active is true
     and btrim(coalesce(a.message, '')) <> ''
     and (a.expires_at is null or a.expires_at > (extract(epoch from now()) * 1000)::bigint)
     and public.check_passcode(s.id, p_passcode)
   limit 1;
$$;

create or replace function public.get_tournament_data(p_invite_code text, p_passcode text default null)
returns jsonb language sql volatile security definer
set search_path to 'public', 'extensions'
as $$
  select jsonb_build_object(
    'players', coalesce((select jsonb_agg(to_jsonb(p) order by p.seat) from public.players p where p.session_id = s.id), '[]'::jsonb),
    'matches', coalesce((select jsonb_agg(to_jsonb(m) order by m.matchday, m.id) from public.matches m where m.session_id = s.id), '[]'::jsonb),
    'ratings', coalesce((select jsonb_agg(to_jsonb(r)) from public.player_ratings r where r.session_id = s.id), '[]'::jsonb),
    'groups', coalesce((select jsonb_agg(jsonb_build_object('id', g.id, 'name', g.name, 'position', g.position) order by g.position)
                          from public.session_groups g where g.session_id = s.id), '[]'::jsonb))
    from public.sessions s
   where s.invite_code = p_invite_code and public.check_passcode(s.id, p_passcode);
$$;

create or replace function public.set_session_viewer_passcode(p_session_id uuid, p_passcode text)
returns void language plpgsql security definer
set search_path to 'public', 'extensions'
as $$
begin
  if not public.is_session_owner(p_session_id) then
    raise exception 'Not allowed';
  end if;
  if length(coalesce(p_passcode, '')) < 6 then
    raise exception 'Use a passcode of at least 6 characters';
  end if;
  update public.sessions
     set viewer_pass_hash = crypt(p_passcode, gen_salt('bf')), is_private = true
   where id = p_session_id;
end;
$$;
revoke execute on function public.set_session_viewer_passcode(uuid, text) from public, anon;
grant execute on function public.set_session_viewer_passcode(uuid, text) to authenticated;

commit;
