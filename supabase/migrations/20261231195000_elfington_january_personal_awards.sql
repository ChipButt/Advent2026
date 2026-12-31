-- Add permanent, server-backed Elfington milestones. Existing awards and their
-- earned/shown dates (and any featured selection) are preserved. The January
-- collection is based on completed UK days, not visits or client claims.
begin;
create function elf_admin_private.elfington_award_metrics(a uuid)
returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object(
  'resolutions',(select count(*) from (
   select uk_day from elf_resolution_private.completions
    where player_id=a and season='2027-01'
    group by uk_day having count(distinct key)=5
  ) d),
  'wellness',(select count(*) from (
   select id from elf_resolution_private.wellness_sessions where player_id=a and status='complete'
   union all select id from elf_resolution_private.kitchen_sessions where player_id=a and status='complete'
   union all select id from elf_resolution_private.hydration_sessions where player_id=a and status='complete'
  ) s),
  'arcade',(select count(*) from elf_arcade_private.attempts where player_id=a and status='finished')
 );
$$;
revoke all on function elf_admin_private.elfington_award_metrics(uuid) from public,anon,authenticated,service_role;
-- Append only to the installed award function (existing historical rules,
-- placement records and receipt packaging remain byte-for-byte intact).
do $awards$
declare src text:=pg_get_functiondef('elf_admin_private.winter_awards(uuid)'::regprocedure);
 anchor text:='return jsonb_build_object(''metrics'',m,''earned'',';
 addition text:=$body$
 m:=m||elf_admin_private.elfington_award_metrics(a);
 insert into elf_admin_private.winter_earned(player_id,collection,milestone)
 select a,c,n from (values ('resolutions',array[1,3,7,15,25]),('wellness',array[1,5,15,30]),('arcade',array[1,10,25,50,100])) t(c,ns)
 cross join lateral unnest(ns) n where (m->>c)::bigint>=n on conflict do nothing;
 $body$;
begin
 if position(anchor in src)=0 then raise exception 'Personal awards prerequisite differs';end if;
 if position('elf_admin_private.elfington_award_metrics(a)' in src)>0 then raise exception 'Personal awards migration already included';end if;
 execute replace(src,anchor,addition||anchor);
end $awards$;
commit;
