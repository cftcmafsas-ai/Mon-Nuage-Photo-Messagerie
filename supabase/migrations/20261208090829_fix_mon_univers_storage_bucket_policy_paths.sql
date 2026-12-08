-- Harmonise l'accès aux deux buckets privés historiques du stockage central.
-- Les fichiers restent cloisonnés par propriétaire et application.
drop policy if exists mon_univers_storage_single_bucket_guard on storage.objects;
drop policy if exists mon_univers_storage_select on storage.objects;
drop policy if exists mon_univers_storage_insert on storage.objects;
drop policy if exists mon_univers_storage_update on storage.objects;
drop policy if exists mon_univers_storage_delete on storage.objects;
drop policy if exists mon_univers_storage_v2_select on storage.objects;
drop policy if exists mon_univers_storage_v2_insert on storage.objects;
drop policy if exists mon_univers_storage_v2_update on storage.objects;
drop policy if exists mon_univers_storage_v2_delete on storage.objects;

create policy mon_univers_storage_v2_select
on storage.objects for select to authenticated
using (
  bucket_id in ('mon-univers-private','mon-univers')
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and exists (
    select 1 from public.app_access aa
    join public.managed_apps ma on ma.id = aa.app_id
    where aa.user_id = (select auth.uid())
      and ma.slug = (storage.foldername(name))[2]
  )
);

create policy mon_univers_storage_v2_insert
on storage.objects for insert to authenticated
with check (
  bucket_id in ('mon-univers-private','mon-univers')
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and exists (
    select 1 from public.app_access aa
    join public.managed_apps ma on ma.id = aa.app_id
    where aa.user_id = (select auth.uid())
      and ma.slug = (storage.foldername(name))[2]
      and aa.access_level in ('admin','user')
  )
);

create policy mon_univers_storage_v2_update
on storage.objects for update to authenticated
using (
  bucket_id in ('mon-univers-private','mon-univers')
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and exists (
    select 1 from public.app_access aa
    join public.managed_apps ma on ma.id = aa.app_id
    where aa.user_id = (select auth.uid())
      and ma.slug = (storage.foldername(name))[2]
      and aa.access_level in ('admin','user')
  )
)
with check (
  bucket_id in ('mon-univers-private','mon-univers')
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and exists (
    select 1 from public.app_access aa
    join public.managed_apps ma on ma.id = aa.app_id
    where aa.user_id = (select auth.uid())
      and ma.slug = (storage.foldername(name))[2]
      and aa.access_level in ('admin','user')
  )
);

create policy mon_univers_storage_v2_delete
on storage.objects for delete to authenticated
using (
  bucket_id in ('mon-univers-private','mon-univers')
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and exists (
    select 1 from public.app_access aa
    join public.managed_apps ma on ma.id = aa.app_id
    where aa.user_id = (select auth.uid())
      and ma.slug = (storage.foldername(name))[2]
      and aa.access_level = 'admin'
  )
);