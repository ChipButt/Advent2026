-- Village Dash V3: coin formations and jumpable manholes, pinned independently
-- from all earlier runner attempts. Original 2500 raw score/ticket unchanged.
begin;
do $patch$
declare p record;src text;occ int;target regprocedure;
begin
 for p in select * from (values
 ('elf_arcade_private.continuous_replay_spec(text)',1,
 $o$('christmas-dash','christmas-dash-replay-v1','dash-endurance-replay-v2',1,2000000,310000,2500,array['crash'])$o$,
 $n$('christmas-dash','christmas-dash-replay-v1','dash-endurance-replay-v2',1,2000000,310000,2500,array['crash']),
 ('christmas-dash','dash-endurance-replay-v2','dash-endurance-replay-v3',1,2000000,310000,2500,array['crash'])$n$),
 ('elf_arcade_private.score_policy(text,text)',1,
 $o$p.validator=case when p_validator='bubble-replay-v3' then p_validator when p_validator in ('invaders-replay-v3','invaders-replay-v4') then 'invaders-replay-v1'$o$,
 $n$p.validator=case when p_validator='dash-endurance-replay-v3' then 'christmas-dash-replay-v1' when p_validator='bubble-replay-v3' then p_validator when p_validator in ('invaders-replay-v3','invaders-replay-v4') then 'invaders-replay-v1'$n$),
 ('elf_arcade_private.continuous_replay_eligible(text,jsonb,integer,integer)',1,
 $o$when 'dash-endurance-replay-v2' then p_score>=500 and p_ticks>=600$o$,
 $n$when 'dash-endurance-replay-v2' then p_score>=500 and p_ticks>=600
 when 'dash-endurance-replay-v3' then p_score>=500 and p_ticks>=600 and (p_trace->>'reward_ticks')::int>=600$n$),
 ('elf_arcade_private.continuous_replay_valid(elf_arcade_private.attempts,jsonb,integer,integer,integer)',1,
 $o$if r.validator='dash-endurance-replay-v2' then$o$,
 $n$if r.validator in ('dash-endurance-replay-v2','dash-endurance-replay-v3') then$n$),
 ('elf_arcade_private.continuous_replay_valid(elf_arcade_private.attempts,jsonb,integer,integer,integer)',1,
 $o$(p_trace->>'gifts')::int>30000$o$,
 $n$(p_trace->>'gifts')::int>(case when r.validator='dash-endurance-replay-v3' then 40000 else 30000 end)$n$),
 ('elf_arcade_private.challenge(text)',1,
 $o$when 'dash-endurance-replay-v2' then return elf_arcade_private.fixed_replay_challenge('dash-endurance-replay-v2',432000,60)||jsonb_build_object('rules','endurance-v2','max_bytes',1048576);$o$,
 $n$when 'dash-endurance-replay-v2' then return elf_arcade_private.fixed_replay_challenge('dash-endurance-replay-v2',432000,60)||jsonb_build_object('rules','endurance-v2','max_bytes',1048576);
 when 'dash-endurance-replay-v3' then return elf_arcade_private.fixed_replay_challenge('dash-endurance-replay-v3',432000,60)||jsonb_build_object('rules','endurance-v2','max_bytes',1048576);$n$),
 ('public.elf_arcade_prepare_replay(uuid)',1,$o$'dash-endurance-replay-v2','crossing-endurance-replay-v2'$o$,$n$'dash-endurance-replay-v2','dash-endurance-replay-v3','crossing-endurance-replay-v2'$n$),
 ('public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int)',1,$o$'dash-endurance-replay-v2','crossing-endurance-replay-v2'$o$,$n$'dash-endurance-replay-v2','dash-endurance-replay-v3','crossing-endurance-replay-v2'$n$),
 ('public.elf_arcade_finish(uuid,jsonb)',1,$o$'dash-endurance-replay-v2','crossing-endurance-replay-v2'$o$,$n$'dash-endurance-replay-v2','dash-endurance-replay-v3','crossing-endurance-replay-v2'$n$),
 ('public.elf_arcade_prepare_replay(uuid)',1,
 $o$(elf_arcade_private.continuous_replay_spec(validator)->>'game'=id and elf_arcade_private.continuous_replay_spec(validator)->>'legacy'=r.validator)$o$,
 $n$(elf_arcade_private.continuous_replay_spec(validator)->>'game'=id and elf_arcade_private.continuous_replay_spec(validator)->>'legacy'=r.validator) or (id='christmas-dash' and validator='dash-endurance-replay-v3' and r.validator='christmas-dash-replay-v1')$n$),
 ('public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int)',1,
 $o$(elf_arcade_private.continuous_replay_spec(validator)->>'game'=id and elf_arcade_private.continuous_replay_spec(validator)->>'legacy'=r.validator)$o$,
 $n$(elf_arcade_private.continuous_replay_spec(validator)->>'game'=id and elf_arcade_private.continuous_replay_spec(validator)->>'legacy'=r.validator) or (id='christmas-dash' and validator='dash-endurance-replay-v3' and r.validator='christmas-dash-replay-v1')$n$)
 ) as x(sig,n,old_text,new_text)
 loop
  target:=to_regprocedure(p.sig);if target is null then raise exception 'Dash course migration prerequisite missing: %',p.sig;end if;
  src:=pg_get_functiondef(target);occ:=(length(src)-length(replace(src,p.old_text,'')))/length(p.old_text);
  if occ<>p.n then raise exception 'Dash course migration incompatible % expected % found %',p.sig,p.n,occ;end if;
  execute replace(src,p.old_text,p.new_text);
 end loop;
end $patch$;
insert into elf_arcade_private.ranked_week_challenges(game_id,validator,week_start,challenge,initial_secret)
select game_id,'dash-endurance-replay-v3',week_start,challenge||jsonb_build_object('version','dash-endurance-replay-v3'),initial_secret
from elf_arcade_private.ranked_week_challenges where game_id='christmas-dash' and validator='dash-endurance-replay-v2' and week_start>=elf_arcade_private.uk_week(now()) on conflict(game_id,validator,week_start) do nothing;
update elf_arcade_private.games set validator='dash-endurance-replay-v3' where id='christmas-dash' and validator='dash-endurance-replay-v2';
commit;
