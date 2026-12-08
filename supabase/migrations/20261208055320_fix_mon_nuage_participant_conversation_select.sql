-- Correct participant access: compare the participant conversation_id with the conversation row id.
drop policy if exists mon_nuage_conversations_owner_all on public.mon_nuage_conversations;
create policy mon_nuage_conversations_owner_all on public.mon_nuage_conversations
 for all to authenticated
 using (
   owner_id = (select auth.uid())
   or exists (
     select 1
     from public.mon_nuage_conversation_participants p
     where p.conversation_id = mon_nuage_conversations.id
       and p.user_id = (select auth.uid())
   )
 )
 with check (owner_id = (select auth.uid()) and source_app = 'mon-nuage');