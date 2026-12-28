-- Village and Workshop: scoped continuous native replay contracts with
-- authoritative caps/metadata, unchanged old receipts and same weekly seed.
begin;
create function elf_arcade_private.extended_int(v jsonb,lo int,hi int) returns boolean
language sql immutable set search_path='' as $$
 select case when jsonb_typeof(v)='number' and v::text~'^[0-9]{1,9}$' then (v::text)::int between lo and hi else false end
$$;
create function elf_arcade_private.extended_replay_valid(r elf_arcade_private.attempts,p_trace jsonb,p_score int,p_ticks int,elapsed int)
returns boolean language plpgsql immutable set search_path='' as $$
declare term text:=p_trace->>'terminal';obj int;max_ticks int;hz int;is_village boolean:=r.validator='village-endurance-replay-v2';last_action jsonb;
begin
 if r.validator not in ('village-endurance-replay-v2','workshop-watch-endurance-v2') then return false;end if;
 max_ticks:=case when is_village then 45000 else 144000 end;hz:=case when is_village then 25 else 20 end;
 if r.game_id is distinct from (case when is_village then 'christmas-village-hunt' else 'workshop-watch' end)
 or r.challenge->>'rules' is distinct from 'endurance-v2' or r.challenge->>'version' is distinct from r.validator
 or r.challenge->'max_ticks' is distinct from to_jsonb(max_ticks) or r.challenge->'tick_hz' is distinct from to_jsonb(hz)
 or r.challenge->>'max_bytes' is distinct from '1048576' or p_ticks not between 1 and max_ticks or p_ticks*1000.0/hz>elapsed+(case when is_village then 250 else 500 end)
 or p_score not between 0 and (case when is_village then 5000000 else 10000000 end)
 or octet_length(p_trace::text)>1048576 or not(p_trace ?& array['ticks','objective','terminal','reward_ticks','eligible'])
 or p_trace->'ticks' is distinct from to_jsonb(p_ticks) or jsonb_typeof(p_trace->'eligible') is distinct from 'boolean'
 or not elf_arcade_private.extended_int(p_trace->'objective',0,case when is_village then 45000 else 1000000 end)
 or not elf_arcade_private.extended_int(p_trace->'reward_ticks',0,p_ticks) then return false;end if;
 obj:=(p_trace->>'objective')::int;
 if is_village then
  if not(p_trace ?& array['controls','delivered','houses','stages','gifts','lives']) or p_trace-array['ticks','controls','objective','terminal','reward_ticks','eligible','delivered','houses','stages','gifts','lives']<>'{}'::jsonb
  or jsonb_typeof(p_trace->'controls') is distinct from 'string' or length(p_trace->>'controls')<>p_ticks*5
  or (p_trace->>'controls')!~'^[A-Za-z0-9+/]+$'
  or not elf_arcade_private.extended_int(p_trace->'delivered',0,45000)
  or not elf_arcade_private.extended_int(p_trace->'houses',0,45000)
  or not elf_arcade_private.extended_int(p_trace->'stages',0,3750)
  or not elf_arcade_private.extended_int(p_trace->'gifts',0,45000)
  or not elf_arcade_private.extended_int(p_trace->'lives',0,3) then return false;end if;
  return coalesce(obj=(p_trace->>'delivered')::int+(p_trace->>'houses')::int
   and (p_trace->>'delivered')::int between (p_trace->>'stages')::int*12 and (p_trace->>'stages')::int*12+11
   and (p_trace->>'houses')::int<=7*((p_trace->>'stages')::int+1)
   and (p_trace->>'gifts')::int>=obj
   and ((term='caught' and p_trace->>'lives'='0') or (term='ranked-cap' and p_ticks=max_ticks and (p_trace->>'lives')::int>0)),false);
 end if;
 if not(p_trace ?& array['actions','prefix_reason']) or p_trace-array['ticks','actions','objective','terminal','reward_ticks','eligible','prefix_reason']<>'{}'::jsonb
 or r.challenge->>'max_actions' is distinct from '12000' or jsonb_typeof(p_trace->'actions') is distinct from 'array'
 or jsonb_array_length(p_trace->'actions')>12000 then return false;end if;
 last_action:=p_trace->'actions'->-1;
 return coalesce((term='lost' and p_trace->'prefix_reason'='null'::jsonb)
 or (term='ranked-cap' and ((p_ticks=max_ticks and p_trace->>'prefix_reason'='time')
 or (p_ticks<max_ticks and p_trace->>'prefix_reason'='actions' and jsonb_array_length(p_trace->'actions')=12000 and last_action->0=to_jsonb(p_ticks-1)))),false);
end $$;
do $patch$
declare p record;src text;occ int;target regprocedure;
begin
 for p in select * from (values
 ('public.elf_arcade_commit_knockdown_round(uuid,uuid,uuid,jsonb,int,int,int)',1,$o$elf_arcade_private.valid_int(p_trace->'round',0,100000)$o$,$n$elf_arcade_private.extended_int(p_trace->'round',0,100000)$n$),
 ('elf_arcade_private.continuous_replay_spec(text)',1,
 $o$'max_ticks',432000,'max_bytes',1048576$o$,
 $n$'max_ticks',case when version='village-endurance-replay-v2' then 45000 when version='workshop-watch-endurance-v2' then 144000 else 432000 end,'max_bytes',1048576$n$),
 ('elf_arcade_private.continuous_replay_spec(text)',1,
 $o$('santas-sorting-shift','sorting-shift-replay-v1','sorting-shift-replay-v2',2,6700000,11614,12000,array['failed'])$o$,
 $n$('santas-sorting-shift','sorting-shift-replay-v1','sorting-shift-replay-v2',2,6700000,11614,12000,array['failed']),
 ('christmas-village-hunt','village-hunt-replay-v1','village-endurance-replay-v2',5,5000000,45000,500,array['caught']),
 ('workshop-watch','workshop-watch-replay-v1','workshop-watch-endurance-v2',0,10000000,1000000,200,array['lost'])$n$),
 ('elf_arcade_private.continuous_replay_game(text)',1,$o$'gift-bubble-shooter','santas-sorting-shift'$o$,$n$'gift-bubble-shooter','santas-sorting-shift','christmas-village-hunt','workshop-watch'$n$),
 ('elf_arcade_private.continuous_replay_valid(elf_arcade_private.attempts,jsonb,integer,integer,integer)',1,$o$begin
 if s is null$o$,$n$begin
 if r.validator in ('village-endurance-replay-v2','workshop-watch-endurance-v2') then return elf_arcade_private.extended_replay_valid(r,p_trace,p_score,p_ticks,elapsed);end if;
 if s is null$n$),
 ('elf_arcade_private.continuous_replay_eligible(text,jsonb,integer,integer)',1,$o$else false end,false)$o$,$n$when 'village-endurance-replay-v2' then (p_trace->>'objective')::int>=1 and p_ticks>=25
 when 'workshop-watch-endurance-v2' then (p_trace->>'objective')::int>=3 and p_ticks>=20
 else false end,false)$n$),
 ('elf_arcade_private.challenge(text)',1,$o$when 'village-hunt-replay-v1' then$o$,$n$when 'village-endurance-replay-v2' then return elf_arcade_private.fixed_replay_challenge('village-endurance-replay-v2',45000,25)||jsonb_build_object('rules','endurance-v2','max_bytes',1048576);
 when 'workshop-watch-endurance-v2' then return elf_arcade_private.fixed_replay_challenge('workshop-watch-endurance-v2',144000,20)||jsonb_build_object('rules','endurance-v2','max_bytes',1048576,'max_actions',12000);
 when 'village-hunt-replay-v1' then$n$),
 ('public.elf_arcade_prepare_replay(uuid)',1,$o$'sorting-shift-replay-v2','village-hunt-replay-v1'$o$,$n$'sorting-shift-replay-v2','village-endurance-replay-v2','workshop-watch-endurance-v2','village-hunt-replay-v1'$n$),
 ('public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int)',1,$o$'sorting-shift-replay-v2','village-hunt-replay-v1'$o$,$n$'sorting-shift-replay-v2','village-endurance-replay-v2','workshop-watch-endurance-v2','village-hunt-replay-v1'$n$),
 ('public.elf_arcade_finish(uuid,jsonb)',1,$o$'sorting-shift-replay-v2','village-hunt-replay-v1'$o$,$n$'sorting-shift-replay-v2','village-endurance-replay-v2','workshop-watch-endurance-v2','village-hunt-replay-v1'$n$),
 ('public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int)',1,$o$(p_trace-'controls')||jsonb_build_object('verifier',r.validator,'rules','endurance-v2'$o$,$n$(p_trace-array['controls','actions'])||jsonb_build_object('verifier',r.validator,'rules','endurance-v2'$n$),
 ('elf_arcade_private.finish_receipt(elf_arcade_private.attempts)',1,$o$||elf_arcade_private.balance(r.player_id)$o$,$n$||case when r.validator='village-endurance-replay-v2' and r.trace->>'terminal'='ranked-cap' then jsonb_build_object('ranked_prefix_reason','time','ranked_prefix_minutes',30)
 when r.validator='workshop-watch-endurance-v2' and r.trace->>'terminal'='ranked-cap' then jsonb_build_object('ranked_prefix_reason',r.trace->>'prefix_reason') else '{}'::jsonb end
 ||elf_arcade_private.balance(r.player_id)$n$)
 ) as x(sig,n,old_text,new_text)
 loop
 target:=to_regprocedure(p.sig);if target is null then raise exception 'Village/Workshop prerequisite missing: %',p.sig;end if;
 src:=pg_get_functiondef(target);occ:=(length(src)-length(replace(src,p.old_text,'')))/length(p.old_text);
 if occ<>p.n then raise exception 'Village/Workshop migration incompatible % expected % found %',p.sig,p.n,occ;end if;
 execute replace(src,p.old_text,p.new_text);
 end loop;
end $patch$;
insert into elf_arcade_private.ranked_week_challenges(game_id,validator,week_start,challenge,initial_secret)
select w.game_id,m.version,w.week_start,w.challenge||jsonb_build_object('version',m.version,'rules','endurance-v2','max_ticks',m.ticks,'tick_hz',m.hz,'max_bytes',1048576)||case when m.version='workshop-watch-endurance-v2' then jsonb_build_object('max_actions',12000) else '{}'::jsonb end,w.initial_secret
from elf_arcade_private.ranked_week_challenges w join (values
 ('christmas-village-hunt','village-hunt-replay-v1','village-endurance-replay-v2',45000,25),
 ('workshop-watch','workshop-watch-replay-v1','workshop-watch-endurance-v2',144000,20)
) m(game_id,legacy,version,ticks,hz) on m.game_id=w.game_id and m.legacy=w.validator
where w.week_start>=elf_arcade_private.uk_week(now()) on conflict(game_id,validator,week_start) do nothing;
update elf_arcade_private.games g set validator=m.version from (values
 ('christmas-village-hunt','village-hunt-replay-v1','village-endurance-replay-v2'),
 ('workshop-watch','workshop-watch-replay-v1','workshop-watch-endurance-v2')
) m(game_id,legacy,version) where g.id=m.game_id and g.validator=m.legacy;
revoke all on function elf_arcade_private.extended_int(jsonb,int,int),elf_arcade_private.extended_replay_valid(elf_arcade_private.attempts,jsonb,int,int,int) from public,anon,authenticated,service_role;
commit;
