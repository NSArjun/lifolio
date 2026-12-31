-- Lifolio sync schema. Run once in the Supabase SQL editor (safe to re-run).
-- Sign-in comes from Clerk (Supabase → Authentication → Third-party → Clerk),
-- so the user id is the Clerk user id in the token's `sub` claim.

-- ---------- Records ----------
create sequence if not exists public.lifolio_rev;

create table if not exists public.lifolio_docs (
  user_id    text        not null default (auth.jwt() ->> 'sub'),
  doc_id     text        not null,                 -- "settings", "tasks/<id>", "journal/2027-01-04", …
  data       jsonb,                                -- null once deleted
  deleted    boolean     not null default false,
  updated_at timestamptz not null,                 -- when the edit was made on the device (last write wins)
  device_id  text,
  v          int         not null default 1,       -- app schema version that wrote it
  rev        bigint      not null default nextval('public.lifolio_rev'),  -- server order, the pull cursor
  primary key (user_id, doc_id)
);
create index if not exists lifolio_docs_user_rev on public.lifolio_docs (user_id, rev);

alter table public.lifolio_docs enable row level security;

drop policy if exists "lifolio read own" on public.lifolio_docs;
create policy "lifolio read own" on public.lifolio_docs
  for select to authenticated using (user_id = (auth.jwt() ->> 'sub'));

drop policy if exists "lifolio insert own" on public.lifolio_docs;
create policy "lifolio insert own" on public.lifolio_docs
  for insert to authenticated with check (user_id = (auth.jwt() ->> 'sub'));

drop policy if exists "lifolio update own" on public.lifolio_docs;
create policy "lifolio update own" on public.lifolio_docs
  for update to authenticated
  using (user_id = (auth.jwt() ->> 'sub'))
  with check (user_id = (auth.jwt() ->> 'sub'));

grant select, insert, update on public.lifolio_docs to authenticated;
grant usage on sequence public.lifolio_rev to authenticated;

-- Upsert a batch; an older edit never overwrites a newer one. Returns rows written.
create or replace function public.lifolio_push(docs jsonb)
returns int
language sql
security invoker
set search_path = public
as $$
  with input as (
    select d ->> 'doc_id'                              as doc_id,
           d -> 'data'                                 as data,
           coalesce((d ->> 'deleted')::boolean, false) as deleted,
           (d ->> 'updated_at')::timestamptz           as updated_at,
           d ->> 'device_id'                           as device_id,
           coalesce((d ->> 'v')::int, 1)               as v
    from jsonb_array_elements(docs) d
  ), written as (
    insert into public.lifolio_docs as t (user_id, doc_id, data, deleted, updated_at, device_id, v)
    select auth.jwt() ->> 'sub', doc_id, data, deleted, updated_at, device_id, v from input
    on conflict (user_id, doc_id) do update
      set data = excluded.data, deleted = excluded.deleted, updated_at = excluded.updated_at,
          device_id = excluded.device_id, v = excluded.v, rev = nextval('public.lifolio_rev')
      where excluded.updated_at >= t.updated_at
    returning 1
  )
  select count(*)::int from written;
$$;
grant execute on function public.lifolio_push(jsonb) to authenticated;

-- Live updates: other devices get a ping when a record changes.
do $$ begin
  alter publication supabase_realtime add table public.lifolio_docs;
exception when duplicate_object then null;
end $$;

-- ---------- Photos ----------
insert into storage.buckets (id, name, public)
values ('images', 'images', false)
on conflict (id) do nothing;

drop policy if exists "lifolio photos read own" on storage.objects;
create policy "lifolio photos read own" on storage.objects
  for select to authenticated
  using (bucket_id = 'images' and (storage.foldername(name))[1] = (auth.jwt() ->> 'sub'));

drop policy if exists "lifolio photos add own" on storage.objects;
create policy "lifolio photos add own" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'images' and (storage.foldername(name))[1] = (auth.jwt() ->> 'sub'));

drop policy if exists "lifolio photos replace own" on storage.objects;
create policy "lifolio photos replace own" on storage.objects
  for update to authenticated
  using (bucket_id = 'images' and (storage.foldername(name))[1] = (auth.jwt() ->> 'sub'));
