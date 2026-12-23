create table if not exists public.feedback (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  rating int check (rating between 1 and 5),
  message text not null check (char_length(message) between 5 and 1000),
  email text,
  ip_hash text
);
alter table public.feedback enable row level security;
revoke all on public.feedback from public, anon, authenticated;

create or replace function public.send_feedback(p_message text, p_rating int default null)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_ip text := md5(coalesce(split_part(nullif(current_setting('request.headers', true), '')::json->>'x-forwarded-for', ',', 1), 'unknown'));
begin
  if (select count(*) from feedback where ip_hash = v_ip and created_at > now() - interval '1 day') >= 5
     or (select count(*) from feedback where created_at > now() - interval '1 day') >= 300 then
    raise exception 'Daily limit reached. Please try again tomorrow.';
  end if;
  insert into feedback (message, rating, email, ip_hash)
  values (trim(p_message), p_rating, auth.jwt()->>'email', v_ip);
end $$;
revoke all on function public.send_feedback(text, int) from public;
grant execute on function public.send_feedback(text, int) to anon, authenticated;
