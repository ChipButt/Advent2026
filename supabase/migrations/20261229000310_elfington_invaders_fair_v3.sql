-- Snowball Defence v3: same movement speed across ranked inputs. Preserve
-- v1/v2 attempts, immutable score policies and weekly seed; isolate v3 boards.
begin;
do $patch$
declare p record;src text;occ int;target regprocedure;
begin
 for p in select * from (values
 ('elf_arcade_private.continuous_replay_spec(text)',1,
 $o$('santa-invaders','invaders-replay-v1','invaders-replay-v2',2,7200000,175000,350,array['over'])$o$,
 $n$('santa-invaders','invaders-replay-v1','invaders-replay-v2',2,7200000,175000,350,array['over']),
 ('santa-invaders','invaders-replay-v2','invaders-replay-v3',2,7200000,175000,350,array['over'])$n$),
 ('elf_arcade_private.score_policy(text,text)',1,
 $o$p.validator=coalesce(elf_arcade_private.continuous_replay_spec(p_validator)->>'legacy',p_validator)$o$,
 $n$p.validator=case when p_validator='invaders-replay-v3' then 'invaders-replay-v1' else coalesce(elf_arcade_private.continuous_replay_spec(p_validator)->>'legacy',p_validator) end$n$),
 ('elf_arcade_private.continuous_replay_eligible(text,jsonb,integer,integer)',1,
 $o$when 'invaders-replay-v2' then (p_trace->>'objective')::int>=5 and p_score>=100$o$,
 $n$when 'invaders-replay-v2' then (p_trace->>'objective')::int>=5 and p_score>=100
 when 'invaders-replay-v3' then (p_trace->>'objective')::int>=5 and p_score>=100$n$),
 ('elf_arcade_private.challenge(text)',1,
 $o$when 'invaders-replay-v2' then return elf_arcade_private.fixed_replay_challenge('invaders-replay-v2',432000,60)||jsonb_build_object('rules','endurance-v2','max_bytes',1048576);$o$,
 $n$when 'invaders-replay-v2' then return elf_arcade_private.fixed_replay_challenge('invaders-replay-v2',432000,60)||jsonb_build_object('rules','endurance-v2','max_bytes',1048576);
 when 'invaders-replay-v3' then return elf_arcade_private.fixed_replay_challenge('invaders-replay-v3',432000,60)||jsonb_build_object('rules','endurance-v2','max_bytes',1048576);$n$),
 ('public.elf_arcade_prepare_replay(uuid)',1,$o$'invaders-replay-v2','chimney-endurance-replay-v2'$o$,$n$'invaders-replay-v2','invaders-replay-v3','chimney-endurance-replay-v2'$n$),
 ('public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int)',1,$o$'invaders-replay-v2','chimney-endurance-replay-v2'$o$,$n$'invaders-replay-v2','invaders-replay-v3','chimney-endurance-replay-v2'$n$),
 ('public.elf_arcade_finish(uuid,jsonb)',1,$o$'invaders-replay-v2','chimney-endurance-replay-v2'$o$,$n$'invaders-replay-v2','invaders-replay-v3','chimney-endurance-replay-v2'$n$),
 ('public.elf_arcade_prepare_replay(uuid)',1,
 $o$(elf_arcade_private.continuous_replay_spec(validator)->>'game'=id and elf_arcade_private.continuous_replay_spec(validator)->>'legacy'=r.validator)$o$,
 $n$(elf_arcade_private.continuous_replay_spec(validator)->>'game'=id and elf_arcade_private.continuous_replay_spec(validator)->>'legacy'=r.validator) or (id='santa-invaders' and validator='invaders-replay-v3' and r.validator='invaders-replay-v1')$n$),
 ('public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int)',1,
 $o$(elf_arcade_private.continuous_replay_spec(validator)->>'game'=id and elf_arcade_private.continuous_replay_spec(validator)->>'legacy'=r.validator)$o$,
 $n$(elf_arcade_private.continuous_replay_spec(validator)->>'game'=id and elf_arcade_private.continuous_replay_spec(validator)->>'legacy'=r.validator) or (id='santa-invaders' and validator='invaders-replay-v3' and r.validator='invaders-replay-v1')$n$)
 ) as x(sig,n,old_text,new_text)
 loop
  target:=to_regprocedure(p.sig);if target is null then raise exception 'Invaders fairness migration prerequisite missing: %',p.sig;end if;
  src:=pg_get_functiondef(target);occ:=(length(src)-length(replace(src,p.old_text,'')))/length(p.old_text);
  if occ<>p.n then raise exception 'Invaders fairness migration incompatible % expected % found %',p.sig,p.n,occ;end if;
  execute replace(src,p.old_text,p.new_text);
 end loop;
end $patch$;
insert into elf_arcade_private.ranked_week_challenges(game_id,validator,week_start,challenge,initial_secret)
select game_id,'invaders-replay-v3',week_start,challenge||jsonb_build_object('version','invaders-replay-v3'),initial_secret
from elf_arcade_private.ranked_week_challenges where game_id='santa-invaders' and validator='invaders-replay-v2' and week_start>=elf_arcade_private.uk_week(now()) on conflict(game_id,validator,week_start) do nothing;
update elf_arcade_private.games set validator='invaders-replay-v3' where id='santa-invaders' and validator='invaders-replay-v2';
commit;
