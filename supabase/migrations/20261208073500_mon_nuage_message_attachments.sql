create table if not exists public.mon_nuage_message_attachments (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references auth.users(id) on delete cascade,
 conversation_id uuid not null references public.mon_nuage_conversations(id) on delete cascade,
 message_id uuid not null references public.mon_nuage_messages(id) on delete cascade,
 uploader_user_id uuid not null references auth.users(id) on delete cascade,
 bucket_id text not null default 'mon-nuage-message-attachments',
 object_path text not null unique,
 file_name text not null,
 mime_type text not null,
 file_size bigint not null check (file_size > 0 and file_size <= 20971520),
 created_at timestamptz not null default now()
);
create index if not exists mon_nuage_message_attachments_message_idx
 on public.mon_nuage_message_attachments(message_id,created_at);
alter table public.mon_nuage_message_attachments enable row level security;
revoke all on public.mon_nuage_message_attachments from anon, authenticated;
grant all on public.mon_nuage_message_attachments to service_role;
drop policy if exists mon_nuage_message_attachments_participant_select on storage.objects;
create policy mon_nuage_message_attachments_participant_select
 on storage.objects for select to authenticated
 using (
  bucket_id='mon-nuage-message-attachments'
  and exists(select 1 from public.mon_nuage_conversations c
   where c.id=((storage.foldername(name))[2])::uuid
    and c.owner_id=((storage.foldername(name))[1])::uuid
    and c.source_app='mon-nuage'
    and (c.owner_id=(select auth.uid()) or exists(
      select 1 from public.mon_nuage_conversation_participants p
      where p.conversation_id=c.id and p.user_id=(select auth.uid())
    )))
 );
drop policy if exists mon_nuage_message_attachments_uploader_insert on storage.objects;
create policy mon_nuage_message_attachments_uploader_insert
 on storage.objects for insert to authenticated
 with check (
  bucket_id='mon-nuage-message-attachments'
  and (storage.foldername(name))[3]=(select auth.uid())::text
  and exists(select 1 from public.mon_nuage_conversations c
   where c.id=((storage.foldername(name))[2])::uuid
    and c.owner_id=((storage.foldername(name))[1])::uuid
    and c.source_app='mon-nuage'
    and (c.owner_id=(select auth.uid()) or exists(
      select 1 from public.mon_nuage_conversation_participants p
      where p.conversation_id=c.id and p.user_id=(select auth.uid())
    )))
 );
drop policy if exists mon_nuage_message_attachments_uploader_delete on storage.objects;
create policy mon_nuage_message_attachments_uploader_delete
 on storage.objects for delete to authenticated
 using (
  bucket_id='mon-nuage-message-attachments'
  and (storage.foldername(name))[3]=(select auth.uid())::text
 );
