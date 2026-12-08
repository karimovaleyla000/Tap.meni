-- Shared, atomic limits across server instances. Only the service role can call this function.
create table if not exists public.request_limits (
  key text primary key,
  window_started_at timestamptz not null,
  request_count integer not null check (request_count >= 0)
);
alter table public.request_limits enable row level security;
revoke all on public.request_limits from anon, authenticated;

create or replace function public.consume_request_limit(p_key text, p_max integer, p_window_seconds integer)
returns boolean language plpgsql security definer set search_path = public, pg_temp as $$
declare accepted integer;
begin
  if p_max < 1 or p_window_seconds < 1 then return false; end if;
  insert into public.request_limits as limits (key, window_started_at, request_count)
  values (p_key, now(), 1)
  on conflict (key) do update set
    window_started_at = case when limits.window_started_at <= now() - make_interval(secs => p_window_seconds) then now() else limits.window_started_at end,
    request_count = case when limits.window_started_at <= now() - make_interval(secs => p_window_seconds) then 1 else limits.request_count + 1 end
  where limits.window_started_at <= now() - make_interval(secs => p_window_seconds) or limits.request_count < p_max
  returning request_count into accepted;
  return accepted is not null;
end $$;
revoke all on function public.consume_request_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_request_limit(text, integer, integer) to service_role;
