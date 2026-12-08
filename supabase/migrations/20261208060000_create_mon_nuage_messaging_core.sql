create table if not exists public.mon_nuage_conversations (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  source_app text not null default 'mon-nuage' check (source_app = 'mon-nuage'),
  title text not null default '' check (char_length(title) <= 200),
  conversation_type text not null default 'direct' check (conversation_type in ('direct','group','notes')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_message_at timestamptz
);
create table if not exists public.mon_nuage_conversation_participants (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  conversation_id uuid not null references public.mon_nuage_conversations(id) on delete cascade,
  contact_id uuid not null references public.central_contacts(id) on delete cascade,
  participant_role text not null default 'participant' check (participant_role in ('participant','admin')),
  created_at timestamptz not null default now(),
  unique (owner_id, conversation_id, contact_id)
);
create table if not exists public.mon_nuage_messages (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  source_app text not null default 'mon-nuage' check (source_app = 'mon-nuage'),
  conversation_id uuid not null references public.mon_nuage_conversations(id) on delete cascade,
  sender_kind text not null default 'owner' check (sender_kind in ('owner','contact','system')),
  sender_contact_id uuid references public.central_contacts(id) on delete set null,
  body_text text not null default '' check (char_length(body_text) <= 20000),
  status text not null default 'draft' check (status in ('draft','queued','sent','delivered','read','failed')),
  delivery_provider text,
  provider_message_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  sent_at timestamptz,
  delivered_at timestamptz,
  read_at timestamptz,
  deleted_at timestamptz,
  check (jsonb_typeof(metadata) = 'object')
);
create index if not exists mon_nuage_conversations_owner_recent_idx
  on public.mon_nuage_conversations(owner_id, last_message_at desc nulls last);
create index if not exists mon_nuage_participants_conversation_idx
  on public.mon_nuage_conversation_participants(owner_id, conversation_id);
create index if not exists mon_nuage_messages_conversation_recent_idx
  on public.mon_nuage_messages(owner_id, conversation_id, created_at desc)
  where deleted_at is null;
alter table public.mon_nuage_conversations enable row level security;
alter table public.mon_nuage_conversation_participants enable row level security;
alter table public.mon_nuage_messages enable row level security;
drop policy if exists mon_nuage_conversations_owner_all on public.mon_nuage_conversations;
create policy mon_nuage_conversations_owner_all on public.mon_nuage_conversations
  for all to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()) and source_app = 'mon-nuage');
drop policy if exists mon_nuage_participants_owner_all on public.mon_nuage_conversation_participants;
create policy mon_nuage_participants_owner_all on public.mon_nuage_conversation_participants
  for all to authenticated using (owner_id = (select auth.uid()) and exists (
    select 1 from public.mon_nuage_conversations c where c.id = conversation_id and c.owner_id = (select auth.uid()) and c.source_app = 'mon-nuage'
  )) with check (owner_id = (select auth.uid()) and exists (
    select 1 from public.mon_nuage_conversations c where c.id = conversation_id and c.owner_id = (select auth.uid()) and c.source_app = 'mon-nuage'
  ) and exists (
    select 1 from public.central_contacts cc where cc.id = contact_id and cc.owner_id = (select auth.uid()) and cc.archived_at is null
  ));
drop policy if exists mon_nuage_messages_owner_all on public.mon_nuage_messages;
create policy mon_nuage_messages_owner_all on public.mon_nuage_messages
  for all to authenticated using (owner_id = (select auth.uid()) and source_app = 'mon-nuage')
  with check (owner_id = (select auth.uid()) and source_app = 'mon-nuage' and exists (
    select 1 from public.mon_nuage_conversations c where c.id = conversation_id and c.owner_id = (select auth.uid()) and c.source_app = 'mon-nuage'
  ));
grant select, insert, update, delete on public.mon_nuage_conversations to authenticated;
grant select, insert, update, delete on public.mon_nuage_conversation_participants to authenticated;
grant select, insert, update, delete on public.mon_nuage_messages to authenticated;
