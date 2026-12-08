do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'mon_nuage_conversations'
  ) then
    alter publication supabase_realtime
      add table public.mon_nuage_conversations;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'mon_nuage_messages'
  ) then
    alter publication supabase_realtime
      add table public.mon_nuage_messages;
  end if;
end
$$;
