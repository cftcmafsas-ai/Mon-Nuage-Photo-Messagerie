alter table public.mon_nuage_conversation_participants
  alter column contact_id drop not null,
  add column if not exists user_id uuid references auth.users(id) on delete cascade;
create unique index if not exists mon_nuage_participants_user_unique
  on public.mon_nuage_conversation_participants(conversation_id,user_id)
  where user_id is not null;
create unique index if not exists mon_nuage_participants_contact_unique
  on public.mon_nuage_conversation_participants(conversation_id,contact_id)
  where contact_id is not null;
alter table public.mon_nuage_messages
  add column if not exists sender_user_id uuid references auth.users(id) on delete set null;
alter table public.mon_nuage_messages
  drop constraint if exists mon_nuage_messages_sender_kind_check;
alter table public.mon_nuage_messages
  add constraint mon_nuage_messages_sender_kind_check
  check (sender_kind in ('owner','contact','participant','system'));
create table if not exists public.mon_nuage_conversation_invitations (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  conversation_id uuid not null references public.mon_nuage_conversations(id) on delete cascade,
  invited_email text not null,
  token_hash text not null unique,
  expires_at timestamptz not null default (now() + interval '7 days'),
  accepted_at timestamptz,
  accepted_by uuid references auth.users(id) on delete set null,
  revoked_at timestamptz,
  created_at timestamptz not null default now(),
  check (invited_email = lower(trim(invited_email))),
  check (length(invited_email) between 5 and 254)
);
create index if not exists mon_nuage_invitations_owner_idx
  on public.mon_nuage_conversation_invitations(owner_id,created_at desc);
create index if not exists mon_nuage_invitations_email_idx
  on public.mon_nuage_conversation_invitations(invited_email,expires_at)
  where accepted_at is null and revoked_at is null;
alter table public.mon_nuage_conversation_invitations enable row level security;
drop policy if exists mon_nuage_conversations_owner_all on public.mon_nuage_conversations;
create policy mon_nuage_conversations_owner_all on public.mon_nuage_conversations
 for all to authenticated
 using (owner_id = (select auth.uid()) or exists (
   select 1 from public.mon_nuage_conversation_participants p
   where p.conversation_id = id and p.user_id = (select auth.uid())
 ))
 with check (owner_id = (select auth.uid()) and source_app = 'mon-nuage');
drop policy if exists mon_nuage_messages_owner_all on public.mon_nuage_messages;
create policy mon_nuage_messages_owner_all on public.mon_nuage_messages
 for all to authenticated
 using (source_app = 'mon-nuage' and (
   owner_id = (select auth.uid()) or exists (
     select 1 from public.mon_nuage_conversation_participants p
     where p.conversation_id = mon_nuage_messages.conversation_id and p.user_id = (select auth.uid())
   )
 ))
 with check (source_app = 'mon-nuage' and (
   owner_id = (select auth.uid()) or exists (
     select 1 from public.mon_nuage_conversation_participants p
     where p.conversation_id = mon_nuage_messages.conversation_id and p.user_id = (select auth.uid())
   )
 ));
drop policy if exists mon_nuage_participants_owner_all on public.mon_nuage_conversation_participants;
create policy mon_nuage_participants_owner_all on public.mon_nuage_conversation_participants
 for all to authenticated
 using (owner_id = (select auth.uid()) or user_id = (select auth.uid()))
 with check (owner_id = (select auth.uid()) and exists (
   select 1 from public.mon_nuage_conversations c
   where c.id = conversation_id and c.owner_id = (select auth.uid()) and c.source_app = 'mon-nuage'
 ));
drop policy if exists mon_nuage_invitations_owner_all on public.mon_nuage_conversation_invitations;
create policy mon_nuage_invitations_owner_all on public.mon_nuage_conversation_invitations
 for all to authenticated using (owner_id = (select auth.uid()))
 with check (owner_id = (select auth.uid()));
grant select,insert,update,delete on public.mon_nuage_conversation_invitations to authenticated;
