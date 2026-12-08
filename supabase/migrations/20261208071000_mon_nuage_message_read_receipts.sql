create table if not exists public.mon_nuage_message_receipts (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references auth.users(id) on delete cascade,
 conversation_id uuid not null references public.mon_nuage_conversations(id) on delete cascade,
 message_id uuid not null references public.mon_nuage_messages(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 read_at timestamptz not null default now(),
 created_at timestamptz not null default now(),
 constraint mon_nuage_message_receipts_message_user_key unique(message_id,user_id)
);
create index if not exists mon_nuage_message_receipts_conversation_idx
 on public.mon_nuage_message_receipts(conversation_id,user_id,read_at desc);
alter table public.mon_nuage_message_receipts enable row level security;
drop policy if exists mon_nuage_message_receipts_participant_select on public.mon_nuage_message_receipts;
create policy mon_nuage_message_receipts_participant_select
 on public.mon_nuage_message_receipts for select to authenticated
 using (
  owner_id=(select auth.uid())
  or exists(select 1 from public.mon_nuage_conversation_participants p
    where p.conversation_id=mon_nuage_message_receipts.conversation_id
      and p.user_id=(select auth.uid()))
 );
drop policy if exists mon_nuage_message_receipts_self_insert on public.mon_nuage_message_receipts;
create policy mon_nuage_message_receipts_self_insert
 on public.mon_nuage_message_receipts for insert to authenticated
 with check (
  user_id=(select auth.uid())
  and exists(select 1 from public.mon_nuage_conversations c
   where c.id=mon_nuage_message_receipts.conversation_id
    and c.owner_id=mon_nuage_message_receipts.owner_id
    and c.source_app='mon-nuage'
    and (c.owner_id=(select auth.uid()) or exists(
      select 1 from public.mon_nuage_conversation_participants p
      where p.conversation_id=c.id and p.user_id=(select auth.uid())
    )))
 );
do $$
begin
 if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='mon_nuage_message_receipts') then
  alter publication supabase_realtime add table public.mon_nuage_message_receipts;
 end if;
end $$;