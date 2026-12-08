-- Qualifie explicitement la table storage.objects dans les politiques
-- pour éviter toute ambiguïté avec le paramètre name de storage.foldername.
drop policy if exists mon_univers_storage_v2_select on storage.objects;
drop policy if exists mon_univers_storage_v2_insert on storage.objects;
drop policy if exists mon_univers_storage_v2_update on storage.objects;
drop policy if exists mon_univers_storage_v2_delete on storage.objects;

create policy mon_univers_storage_v2_select
on storage.objects for select to authenticated
using (
  bucket_id in ('mon-univers-private','mon-univers')
  and (storage.foldername(storage.objects.name))[1] = (select auth.uid())::text
  and exists (
    select 1 from public.app_access aa
    join public.managed_apps ma on ma.id = aa.app_id
    where aa.user_id = (select auth.uid())
      and ma.slug = (storage.foldername(storage.objects.name))[2]
  )
);

create policy mon_univers_storage_v2_insert
on storage.objects for insert to authenticated
with check (
  bucket_id in ('mon-univers-private','mon-univers')
  and (storage.foldername(storage.objects.name))[1] = (select auth.uid())::text
  and exists (
    select 1 from public.app_access aa
    join public.managed_apps ma on ma.id = aa.app_id
    where aa.user_id = (select auth.uid())
      and ma.slug = (storage.foldername(storage.objects.name))[2]
      and aa.access_level in ('admin','user')
  )
);

create policy mon_univers_storage_v2_update
on storage.objects for update to authenticated
using (
  bucket_id in ('mon-univers-private','mon-univers')
  and (storage.foldername(storage.objects.name))[1] = (select auth.uid())::text
  and exists (
    select 1 from public.app_access aa
    join public.managed_apps ma on ma.id = aa.app_id
    where aa.user_id = (select auth.uid())
      and ma.slug = (storage.foldername(storage.objects.name))[2]
      and aa.access_level in ('admin','user')
  )
)
with check (
  bucket_id in ('mon-univers-private','mon-univers')
  and (storage.foldername(storage.objects.name))[1] = (select auth.uid())::text
  and exists (
    select 1 from public.app_access aa
    join public.managed_apps ma on ma.id = aa.app_id
    where aa.user_id = (select auth.uid())
      and ma.slug = (storage.foldername(storage.objects.name))[2]
      and aa.access_level in ('admin','user')
  )
);

create policy mon_univers_storage_v2_delete
on storage.objects for delete to authenticated
using (
  bucket_id in ('mon-univers-private','mon-univers')
  and (storage.foldername(storage.objects.name))[1] = (select auth.uid())::text
  and exists (
    select 1 from public.app_access aa
    join public.managed_apps ma on ma.id = aa.app_id
    where aa.user_id = (select auth.uid())
      and ma.slug = (storage.foldername(storage.objects.name))[2]
      and aa.access_level = 'admin'
  )
);