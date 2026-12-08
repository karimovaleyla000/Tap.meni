-- Apply after 001_initial.sql before using the new item categories.
alter table public.items drop constraint if exists items_type_check;
alter table public.items add constraint items_type_check check
  (type in ('pet', 'key', 'bag', 'wallet', 'electronics', 'documents', 'bicycle', 'laptop', 'stroller', 'other'));
