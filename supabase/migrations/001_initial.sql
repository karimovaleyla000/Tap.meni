-- Tap Məni — İlkin Verilənlər Bazası Sxemi
-- Bu faylı Supabase SQL Editor-da icra edin.

create extension if not exists pgcrypto;

-- 1. PROFILES
create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 50),
  email_notifications boolean not null default true,
  consented_at timestamptz,
  deletion_requested_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. ITEMS
create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  code text not null unique check (char_length(code) >= 10),
  name text not null check (char_length(name) between 1 and 50),
  type text not null check (type in ('pet', 'key', 'bag', 'wallet', 'electronics', 'documents')),
  note text check (note is null or char_length(note) <= 200),
  photo_path text,
  phone text,
  show_call boolean not null default false,
  show_whatsapp boolean not null default false,
  breed text check (breed is null or char_length(breed) <= 40),
  color text check (color is null or char_length(color) <= 40),
  age_text text check (age_text is null or char_length(age_text) <= 20),
  temperament text check (temperament is null or char_length(temperament) <= 200),
  is_active boolean not null default true,
  is_lost boolean not null default false,
  lost_date date,
  lost_message text check (lost_message is null or char_length(lost_message) <= 300),
  reward_note text check (reward_note is null or char_length(reward_note) <= 100),
  scan_count integer not null default 0 check (scan_count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. CONVERSATIONS
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.items(id) on delete cascade,
  token_hash text not null unique,
  finder_name text check (finder_name is null or char_length(finder_name) <= 50),
  status text not null default 'open' check (status in ('open', 'closed', 'reported')),
  last_notified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. MESSAGES
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender text not null check (sender in ('owner', 'finder')),
  body text not null check (char_length(body) between 1 and 500),
  latitude double precision,
  longitude double precision,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

-- 5. REPORTS
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  reason text not null check (reason in ('spam', 'abuse', 'fraud', 'other')),
  note text check (note is null or char_length(note) <= 300),
  created_at timestamptz not null default now()
);

-- INDEKSLƏR
create index if not exists items_owner_id_idx on public.items(owner_id);
create index if not exists items_code_idx on public.items(code);
create index if not exists conversations_item_id_idx on public.conversations(item_id);
create index if not exists conversations_token_hash_idx on public.conversations(token_hash);
create index if not exists messages_conversation_created_idx on public.messages(conversation_id, created_at);

-- UPDATED_AT TRİGGER
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists items_updated_at on public.items;
create trigger items_updated_at
  before update on public.items
  for each row execute function public.set_updated_at();

drop trigger if exists conversations_updated_at on public.conversations;
create trigger conversations_updated_at
  before update on public.conversations
  for each row execute function public.set_updated_at();

-- 10 ƏŞYA LİMİTİ TRİGGERİ (eyni anda gələn sorğularda belə limiti qoruyur)
create or replace function public.enforce_max_items_per_owner()
returns trigger
language plpgsql
as $$
declare
  item_total integer;
begin
  perform pg_advisory_xact_lock(hashtext(new.owner_id::text));
  select count(*) into item_total from public.items where owner_id = new.owner_id;
  if item_total >= 10 then
    raise exception 'MAX_ITEMS_REACHED' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

drop trigger if exists items_max_limit on public.items;
create trigger items_max_limit
  before insert on public.items
  for each row execute function public.enforce_max_items_per_owner();

-- ROW LEVEL SECURITY (RLS)
alter table public.profiles enable row level security;
alter table public.items enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.reports enable row level security;

-- Anon rolunun heç bir cədvələ birbaşa çıxışı yoxdur
revoke all on public.profiles from anon;
revoke all on public.items from anon;
revoke all on public.conversations from anon;
revoke all on public.messages from anon;
revoke all on public.reports from anon;

-- PROFILES SİYASƏTLƏRİ
create policy "profiles_select_own" on public.profiles
  for select to authenticated
  using (auth.uid() = user_id);

create policy "profiles_insert_own" on public.profiles
  for insert to authenticated
  with check (auth.uid() = user_id);

create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ITEMS SİYASƏTLƏRİ
create policy "items_select_own" on public.items
  for select to authenticated
  using (auth.uid() = owner_id);

create policy "items_insert_own" on public.items
  for insert to authenticated
  with check (auth.uid() = owner_id);

create policy "items_update_own" on public.items
  for update to authenticated
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "items_delete_own" on public.items
  for delete to authenticated
  using (auth.uid() = owner_id);

-- CONVERSATIONS SİYASƏTLƏRİ
create policy "conversations_select_owner" on public.conversations
  for select to authenticated
  using (
    exists (
      select 1 from public.items
      where items.id = conversations.item_id and items.owner_id = auth.uid()
    )
  );

create policy "conversations_update_owner" on public.conversations
  for update to authenticated
  using (
    exists (
      select 1 from public.items
      where items.id = conversations.item_id and items.owner_id = auth.uid()
    )
  );

create policy "conversations_delete_owner" on public.conversations
  for delete to authenticated
  using (
    exists (
      select 1 from public.items
      where items.id = conversations.item_id and items.owner_id = auth.uid()
    )
  );

-- MESSAGES SİYASƏTLƏRİ
create policy "messages_select_owner" on public.messages
  for select to authenticated
  using (
    exists (
      select 1 from public.conversations c
      join public.items i on i.id = c.item_id
      where c.id = messages.conversation_id and i.owner_id = auth.uid()
    )
  );

create policy "messages_insert_owner" on public.messages
  for insert to authenticated
  with check (
    sender = 'owner' and
    exists (
      select 1 from public.conversations c
      join public.items i on i.id = c.item_id
      where c.id = messages.conversation_id and i.owner_id = auth.uid()
    )
  );

create policy "messages_update_owner" on public.messages
  for update to authenticated
  using (
    exists (
      select 1 from public.conversations c
      join public.items i on i.id = c.item_id
      where c.id = messages.conversation_id and i.owner_id = auth.uid()
    )
  );

-- REPORTS SİYASƏTLƏRİ
create policy "reports_insert_owner" on public.reports
  for insert to authenticated
  with check (
    exists (
      select 1 from public.conversations c
      join public.items i on i.id = c.item_id
      where c.id = reports.conversation_id and i.owner_id = auth.uid()
    )
  );

-- STORAGE BUCKET (Şəkillər üçün gizli bucket)
insert into storage.buckets (id, name, public)
values ('item-photos', 'item-photos', false)
on conflict (id) do nothing;

create policy "item_photos_owner_select" on storage.objects
  for select to authenticated
  using (bucket_id = 'item-photos' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "item_photos_owner_insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'item-photos' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "item_photos_owner_update" on storage.objects
  for update to authenticated
  using (bucket_id = 'item-photos' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "item_photos_owner_delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'item-photos' and (storage.foldername(name))[1] = auth.uid()::text);
