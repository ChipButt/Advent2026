-- Snowy Sweets becomes an endless matched-week cabinet. Historical fixed rounds, receipts and validators stay pinned.
begin;
do $patch$
declare p record;src text;target regprocedure;occ int;
begin
 for p in select * from (values
 ('elf_arcade_private.continuous_replay_spec(text)',1,$o$when version='workshop-watch-endurance-v2' then 144000 else 432000 end$o$,$n$when version='workshop-watch-endurance-v2' then 144000 when version='sweets-endurance-replay-v2' then 12000 else 432000 end$n$),
 ('elf_arcade_private.continuous_replay_spec(text)',1,$o$('workshop-watch','workshop-watch-replay-v1','workshop-watch-endurance-v2',0,10000000,1000000,200,array['lost'])$o$,$n$('workshop-watch','workshop-watch-replay-v1','workshop-watch-endurance-v2',0,10000000,1000000,200,array['lost']),
 ('snowy-sweets','sweets-replay-v1','sweets-endurance-replay-v2',2,100000000,12000,3000,array['out-of-moves'])$n$),
 ('elf_arcade_private.current_arcade_catalog_policy(text,text)',1,$o$select (case when p_game='word-salad'$o$,$n$select (case when p_game='snowy-sweets' and p_validator='sweets-endurance-replay-v2' then elf_arcade_private.fair_catalog_policy(p_game,p_validator)||jsonb_build_object('raw_score_step',3000,'score_step',10,'points_description',null) when p_game='word-salad'$n$),
 ('elf_arcade_private.continuous_replay_game(text)',1,$o$'christmas-village-hunt','workshop-watch'$o$,$n$'christmas-village-hunt','workshop-watch','snowy-sweets'$n$),
 ('elf_arcade_private.continuous_replay_valid(elf_arcade_private.attempts,jsonb,integer,integer,integer)',1,$o$begin
 if r.validator in ('village-endurance-replay-v2','workshop-watch-endurance-v2')$o$,$n$begin
 if r.validator='sweets-endurance-replay-v2' then return coalesce(r.game_id='snowy-sweets' and r.challenge->>'rules'='endurance-v2' and r.challenge->>'version'=r.validator
 and r.challenge->>'max_ticks'='12000' and r.challenge->>'tick_hz'='60' and r.challenge->>'max_bytes'='1048576'
 and p_ticks between 1 and 12000 and p_ticks*120<=elapsed+750 and p_score between 0 and 100000000
 and (p_trace-array['ticks','controls','objective','terminal','reward_ticks','eligible'])='{}'::jsonb and p_trace ?& array['ticks','controls','objective','terminal','reward_ticks','eligible']
 and p_trace->'ticks'=to_jsonb(p_ticks) and p_trace->'reward_ticks'=to_jsonb(p_ticks) and jsonb_typeof(p_trace->'eligible')='boolean'
 and jsonb_typeof(p_trace->'controls')='string' and length(p_trace->>'controls')=p_ticks*2 and p_trace->>'controls'~'^[A-Za-z0-9+/]+$'
 and jsonb_typeof(p_trace->'objective')='number' and p_trace->>'objective'~'^[0-9]{1,5}$' and (p_trace->>'objective')::int<=p_ticks
 and (p_trace->>'terminal'='out-of-moves' or (p_trace->>'terminal'='ranked-cap' and p_ticks=12000)),false);end if;
 if r.validator in ('village-endurance-replay-v2','workshop-watch-endurance-v2')$n$),
 ('elf_arcade_private.continuous_replay_eligible(text,jsonb,integer,integer)',1,$o$else false end,false)$o$,$n$when 'sweets-endurance-replay-v2' then p_score>0 and p_ticks>=1
 else false end,false)$n$),
 ('elf_arcade_private.challenge(text)',1,$o$when 'village-endurance-replay-v2' then$o$,$n$when 'sweets-endurance-replay-v2' then return elf_arcade_private.fixed_replay_challenge('sweets-endurance-replay-v2',12000,60)||jsonb_build_object('rules','endurance-v2','max_bytes',1048576);
 when 'village-endurance-replay-v2' then$n$),
 ('public.elf_arcade_prepare_replay(uuid)',1,$o$'workshop-watch-endurance-v2','village-hunt-replay-v1'$o$,$n$'workshop-watch-endurance-v2','sweets-endurance-replay-v2','village-hunt-replay-v1'$n$),
 ('public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int)',1,$o$'workshop-watch-endurance-v2','village-hunt-replay-v1'$o$,$n$'workshop-watch-endurance-v2','sweets-endurance-replay-v2','village-hunt-replay-v1'$n$),
 ('public.elf_arcade_finish(uuid,jsonb)',1,$o$'workshop-watch-endurance-v2','village-hunt-replay-v1'$o$,$n$'workshop-watch-endurance-v2','sweets-endurance-replay-v2','village-hunt-replay-v1'$n$)
 ) as x(sig,n,old_text,new_text)
 loop target:=to_regprocedure(p.sig);if target is null then raise exception 'Sweets prerequisite missing %',p.sig;end if;src:=pg_get_functiondef(target);occ:=(length(src)-length(replace(src,p.old_text,'')))/length(p.old_text);if occ<>p.n then raise exception 'Sweets migration incompatible % expected % found %',p.sig,p.n,occ;end if;execute replace(src,p.old_text,p.new_text);end loop;
end $patch$;
update elf_arcade_private.games set validator='sweets-endurance-replay-v2' where id='snowy-sweets' and validator='sweets-replay-v1';
revoke all on all functions in schema elf_arcade_private from public,anon,authenticated,service_role;
commit;
