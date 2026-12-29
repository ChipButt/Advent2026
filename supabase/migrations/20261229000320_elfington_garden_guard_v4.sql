-- Garden Guard v4: deterministic arch ingress/grass boundary and butterfly route.
-- Preserve v1/v2/v3 attempts, immutable score policies and pinned weekly seed.
begin;
do $patch$
declare p record;src text;occ int;target regprocedure;
begin
 for p in select * from (values
 ('elf_arcade_private.continuous_replay_spec(text)',1,
 $o$('santa-invaders','invaders-replay-v2','invaders-replay-v3',2,7200000,175000,350,array['over'])$o$,
 $n$('santa-invaders','invaders-replay-v2','invaders-replay-v3',2,7200000,175000,350,array['over']),
 ('santa-invaders','invaders-replay-v3','invaders-replay-v4',2,7200000,175000,350,array['over'])$n$),
 ('elf_arcade_private.score_policy(text,text)',1,
 $o$p.validator=case when p_validator='invaders-replay-v3' then 'invaders-replay-v1'$o$,
 $n$p.validator=case when p_validator in ('invaders-replay-v3','invaders-replay-v4') then 'invaders-replay-v1'$n$),
 ('elf_arcade_private.continuous_replay_eligible(text,jsonb,integer,integer)',1,
 $o$when 'invaders-replay-v3' then (p_trace->>'objective')::int>=5 and p_score>=100$o$,
 $n$when 'invaders-replay-v3' then (p_trace->>'objective')::int>=5 and p_score>=100
 when 'invaders-replay-v4' then (p_trace->>'objective')::int>=5 and p_score>=100$n$),
 ('elf_arcade_private.challenge(text)',1,
 $o$when 'invaders-replay-v3' then return elf_arcade_private.fixed_replay_challenge('invaders-replay-v3',432000,60)||jsonb_build_object('rules','endurance-v2','max_bytes',1048576);$o$,
 $n$when 'invaders-replay-v3' then return elf_arcade_private.fixed_replay_challenge('invaders-replay-v3',432000,60)||jsonb_build_object('rules','endurance-v2','max_bytes',1048576);
 when 'invaders-replay-v4' then return elf_arcade_private.fixed_replay_challenge('invaders-replay-v4',432000,60)||jsonb_build_object('rules','endurance-v2','max_bytes',1048576);$n$),
 ('public.elf_arcade_prepare_replay(uuid)',1,$o$'invaders-replay-v3','chimney-endurance-replay-v2'$o$,$n$'invaders-replay-v3','invaders-replay-v4','chimney-endurance-replay-v2'$n$),
 ('public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int)',1,$o$'invaders-replay-v3','chimney-endurance-replay-v2'$o$,$n$'invaders-replay-v3','invaders-replay-v4','chimney-endurance-replay-v2'$n$),
 ('public.elf_arcade_finish(uuid,jsonb)',1,$o$'invaders-replay-v3','chimney-endurance-replay-v2'$o$,$n$'invaders-replay-v3','invaders-replay-v4','chimney-endurance-replay-v2'$n$),
 ('public.elf_arcade_prepare_replay(uuid)',1,
 $o$(id='santa-invaders' and validator='invaders-replay-v3' and r.validator='invaders-replay-v1')$o$,
 $n$(id='santa-invaders' and ((validator='invaders-replay-v3' and r.validator='invaders-replay-v1') or (validator='invaders-replay-v4' and r.validator in ('invaders-replay-v1','invaders-replay-v2'))))$n$),
 ('public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int)',1,
 $o$(id='santa-invaders' and validator='invaders-replay-v3' and r.validator='invaders-replay-v1')$o$,
 $n$(id='santa-invaders' and ((validator='invaders-replay-v3' and r.validator='invaders-replay-v1') or (validator='invaders-replay-v4' and r.validator in ('invaders-replay-v1','invaders-replay-v2'))))$n$)
 ) as x(sig,n,old_text,new_text)
 loop
  target:=to_regprocedure(p.sig);if target is null then raise exception 'Garden Guard v4 migration prerequisite missing: %',p.sig;end if;
  src:=pg_get_functiondef(target);occ:=(length(src)-length(replace(src,p.old_text,'')))/length(p.old_text);
  if occ<>p.n then raise exception 'Garden Guard v4 migration incompatible % expected % found %',p.sig,p.n,occ;end if;
  execute replace(src,p.old_text,p.new_text);
 end loop;
end $patch$;
insert into elf_arcade_private.ranked_week_challenges(game_id,validator,week_start,challenge,initial_secret)
select game_id,'invaders-replay-v4',week_start,challenge||jsonb_build_object('version','invaders-replay-v4'),initial_secret
from elf_arcade_private.ranked_week_challenges where game_id='santa-invaders' and validator='invaders-replay-v3' and week_start>=elf_arcade_private.uk_week(now()) on conflict(game_id,validator,week_start) do nothing;
update elf_arcade_private.games set validator='invaders-replay-v4' where id='santa-invaders' and validator='invaders-replay-v3';
commit;
