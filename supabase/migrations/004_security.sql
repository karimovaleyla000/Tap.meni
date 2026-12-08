-- Protect sensitive fields even when clients access PostgREST directly.
create or replace function public.protect_owner_updates() returns trigger
language plpgsql set search_path = public, pg_temp as $$
begin
  if auth.role() = 'authenticated' then
    if tg_table_name = 'profiles' then
      if old.deletion_requested_at is not null and new.deletion_requested_at is distinct from old.deletion_requested_at and (new.deletion_requested_at is not null or old.deletion_requested_at <= now() - interval '7 days') then
        raise exception 'Deletion grace period expired or request already pending';
      end if;
      if old.deletion_requested_at is null and new.deletion_requested_at is not null then new.deletion_requested_at := now(); end if;
    elsif tg_table_name = 'items' then
      if new.code is distinct from old.code or new.scan_count is distinct from old.scan_count or new.owner_id is distinct from old.owner_id then raise exception 'Protected item field'; end if;
    elsif tg_table_name = 'conversations' then
      if new.item_id is distinct from old.item_id or new.token_hash is distinct from old.token_hash or new.finder_name is distinct from old.finder_name or new.last_notified_at is distinct from old.last_notified_at or (old.status = 'reported' and new.status <> 'reported') then raise exception 'Protected conversation field'; end if;
    elsif tg_table_name = 'messages' then
      if new.conversation_id is distinct from old.conversation_id or new.sender is distinct from old.sender or new.body is distinct from old.body or new.latitude is distinct from old.latitude or new.longitude is distinct from old.longitude or new.created_at is distinct from old.created_at then raise exception 'Protected message field'; end if;
    end if;
  end if;
  return new;
end $$;
drop trigger if exists protect_profile_updates on public.profiles;
create trigger protect_profile_updates before update on public.profiles for each row execute function public.protect_owner_updates();
drop trigger if exists protect_item_updates on public.items;
create trigger protect_item_updates before update on public.items for each row execute function public.protect_owner_updates();
drop trigger if exists protect_conversation_updates on public.conversations;
create trigger protect_conversation_updates before update on public.conversations for each row execute function public.protect_owner_updates();
drop trigger if exists protect_message_updates on public.messages;
create trigger protect_message_updates before update on public.messages for each row execute function public.protect_owner_updates();

drop policy if exists "messages_insert_owner" on public.messages;
create policy "messages_insert_owner" on public.messages for insert to authenticated with check (
  sender = 'owner' and latitude is null and longitude is null and read_at is null and exists (
    select 1 from public.conversations c join public.items i on i.id = c.item_id
    join public.profiles p on p.user_id = i.owner_id
    where c.id = messages.conversation_id and i.owner_id = auth.uid() and c.status = 'open' and p.deletion_requested_at is null
  )
);
-- Uploads must pass the server's image decoder and metadata removal.
drop policy if exists "item_photos_owner_insert" on storage.objects;
drop policy if exists "item_photos_owner_update" on storage.objects;

create or replace function public.validate_message_state() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if not exists (select 1 from public.conversations c join public.items i on i.id = c.item_id join public.profiles p on p.user_id = i.owner_id where c.id = new.conversation_id and c.status = 'open' and p.deletion_requested_at is null) then
    raise exception 'Conversation closed';
  end if;
  return new;
end $$;
drop trigger if exists messages_open_only on public.messages;
create trigger messages_open_only before insert on public.messages for each row execute function public.validate_message_state();

create or replace function public.validate_item_fields() returns trigger
language plpgsql set search_path = public, pg_temp as $$
begin
  if new.photo_path is not null and (split_part(new.photo_path, '/', 1) <> new.owner_id::text or split_part(new.photo_path, '/', 3) <> '') then raise exception 'Invalid photo path'; end if;
  if new.phone is not null and new.phone !~ '^\+994[0-9]{9}$' then raise exception 'Invalid phone'; end if;
  if (new.show_call or new.show_whatsapp) and new.phone is null then raise exception 'Phone required'; end if;
  if new.is_lost and (new.lost_date is null or new.lost_date > current_date) then raise exception 'Invalid lost date'; end if;
  return new;
end $$;
drop trigger if exists validate_item_fields on public.items;
create trigger validate_item_fields before insert or update on public.items for each row execute function public.validate_item_fields();
