-- 맑음드라이브: 파일·폴더 목록 테이블, 비공개 Storage 버킷, 본인 데이터만 다루는 RLS 정책

create table public.items (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users (id) on delete cascade,
  parent_id uuid references public.items (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 255),
  type text not null check (type in ('file', 'folder')),
  size bigint check (size >= 0),
  mime_type text,
  storage_path text unique,
  starred boolean not null default false,
  trashed boolean not null default false,
  created_at timestamptz not null default now(),
  check ((type = 'file') = (storage_path is not null))
);

create index items_owner_idx on public.items (owner);
create index items_parent_id_idx on public.items (parent_id);

alter table public.items enable row level security;

-- 상위 폴더도 본인 소유여야 한다.
create or replace function public.owns_folder(folder_id uuid)
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select folder_id is null or exists (
    select 1 from public.items
    where id = folder_id and type = 'folder' and owner = (select auth.uid())
  )
$$;

create policy "items_select_own" on public.items
  for select to authenticated
  using (owner = (select auth.uid()));

create policy "items_insert_own" on public.items
  for insert to authenticated
  with check (
    owner = (select auth.uid())
    and public.owns_folder(parent_id)
    and (storage_path is null or storage_path like (select auth.uid())::text || '/%')
  );

create policy "items_update_own" on public.items
  for update to authenticated
  using (owner = (select auth.uid()))
  with check (owner = (select auth.uid()) and public.owns_folder(parent_id));

create policy "items_delete_own" on public.items
  for delete to authenticated
  using (owner = (select auth.uid()));

-- 비공개 버킷: 파일 하나 50MB까지. 경로는 <user id>/<item id>
insert into storage.buckets (id, name, public, file_size_limit)
values ('drive', 'drive', false, 52428800)
on conflict (id) do nothing;

create policy "drive_select_own" on storage.objects
  for select to authenticated
  using (bucket_id = 'drive' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "drive_insert_own" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'drive' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "drive_delete_own" on storage.objects
  for delete to authenticated
  using (bucket_id = 'drive' and (storage.foldername(name))[1] = (select auth.uid())::text);
