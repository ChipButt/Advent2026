-- Crystal Burst, former Bubble Burst. Same deterministic v2 engine, new
-- score-v4 calibration: 5000 raw per ticket, ten display points per ticket.
-- Separate validator namespace keeps every prior challenge, receipt and
-- leaderboard row immutable (including currently active older attempts).
begin;
do $patch$
declare p record;src text;occ int;target regprocedure;
begin
 for p in select * from (values
 ('elf_arcade_private.continuous_replay_spec(text)',1,
 $o$('gift-bubble-shooter','bubble-replay-v1','bubble-replay-v2',2,700000000,810000,10000,array['lose'])$o$,
 $n$('gift-bubble-shooter','bubble-replay-v1','bubble-replay-v2',2,700000000,810000,10000,array['lose']),
 ('gift-bubble-shooter','bubble-replay-v2','bubble-replay-v3',2,700000000,810000,5000,array['lose'])$n$),
 ('elf_arcade_private.score_policy(text,text)',1,
 $o$('gift-bubble-shooter','bubble-replay-v1','native',10000,0,0),$o$,
 $n$('gift-bubble-shooter','bubble-replay-v1','native',10000,0,0),('gift-bubble-shooter','bubble-replay-v3','native',5000,0,0),$n$),
 ('elf_arcade_private.score_policy(text,text)',1,
 $o$p.validator=case when p_validator in ('invaders-replay-v3','invaders-replay-v4') then 'invaders-replay-v1'$o$,
 $n$p.validator=case when p_validator='bubble-replay-v3' then p_validator when p_validator in ('invaders-replay-v3','invaders-replay-v4') then 'invaders-replay-v1'$n$),
 ('elf_arcade_private.continuous_replay_eligible(text,jsonb,integer,integer)',1,
 $o$when 'bubble-replay-v2' then (p_trace->>'objective')::int>=1 and p_score>=300 and p_ticks>=120$o$,
 $n$when 'bubble-replay-v2' then (p_trace->>'objective')::int>=1 and p_score>=300 and p_ticks>=120
 when 'bubble-replay-v3' then (p_trace->>'objective')::int>=1 and p_score>=300 and p_ticks>=120$n$),
 ('elf_arcade_private.challenge(text)',1,
 $o$when 'bubble-replay-v2' then return elf_arcade_private.fixed_replay_challenge('bubble-replay-v2',432000,60)||jsonb_build_object('rules','endurance-v2','max_bytes',1048576);$o$,
 $n$when 'bubble-replay-v2' then return elf_arcade_private.fixed_replay_challenge('bubble-replay-v2',432000,60)||jsonb_build_object('rules','endurance-v2','max_bytes',1048576);
 when 'bubble-replay-v3' then return elf_arcade_private.fixed_replay_challenge('bubble-replay-v3',432000,60)||jsonb_build_object('rules','endurance-v2','max_bytes',1048576);$n$),
 ('public.elf_arcade_prepare_replay(uuid)',1,$o$'bubble-replay-v2','sorting-shift-replay-v2'$o$,$n$'bubble-replay-v2','bubble-replay-v3','sorting-shift-replay-v2'$n$),
 ('public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int)',1,$o$'bubble-replay-v2','sorting-shift-replay-v2'$o$,$n$'bubble-replay-v2','bubble-replay-v3','sorting-shift-replay-v2'$n$),
 ('public.elf_arcade_finish(uuid,jsonb)',1,$o$'bubble-replay-v2','sorting-shift-replay-v2'$o$,$n$'bubble-replay-v2','bubble-replay-v3','sorting-shift-replay-v2'$n$),
 ('public.elf_arcade_prepare_replay(uuid)',1,
 $o$(elf_arcade_private.continuous_replay_spec(validator)->>'game'=id and elf_arcade_private.continuous_replay_spec(validator)->>'legacy'=r.validator)$o$,
 $n$(elf_arcade_private.continuous_replay_spec(validator)->>'game'=id and elf_arcade_private.continuous_replay_spec(validator)->>'legacy'=r.validator) or (id='gift-bubble-shooter' and validator='bubble-replay-v3' and r.validator='bubble-replay-v1')$n$),
 ('public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int)',1,
 $o$(elf_arcade_private.continuous_replay_spec(validator)->>'game'=id and elf_arcade_private.continuous_replay_spec(validator)->>'legacy'=r.validator)$o$,
 $n$(elf_arcade_private.continuous_replay_spec(validator)->>'game'=id and elf_arcade_private.continuous_replay_spec(validator)->>'legacy'=r.validator) or (id='gift-bubble-shooter' and validator='bubble-replay-v3' and r.validator='bubble-replay-v1')$n$)
 ) as x(sig,n,old_text,new_text)
 loop
  target:=to_regprocedure(p.sig);if target is null then raise exception 'Crystal Burst prerequisite missing: %',p.sig;end if;
  src:=pg_get_functiondef(target);occ:=(length(src)-length(replace(src,p.old_text,'')))/length(p.old_text);
  if occ<>p.n then raise exception 'Crystal Burst migration incompatible % expected % found %',p.sig,p.n,occ;end if;
  execute replace(src,p.old_text,p.new_text);
 end loop;
end $patch$;
insert into elf_arcade_private.ranked_week_challenges(game_id,validator,week_start,challenge,initial_secret)
select game_id,'bubble-replay-v3',week_start,challenge||jsonb_build_object('version','bubble-replay-v3'),initial_secret
from elf_arcade_private.ranked_week_challenges where game_id='gift-bubble-shooter' and validator='bubble-replay-v2' and week_start>=elf_arcade_private.uk_week(now())
on conflict(game_id,validator,week_start) do nothing;
update elf_arcade_private.games set label='Crystal Burst',validator='bubble-replay-v3'
where id='gift-bubble-shooter' and validator='bubble-replay-v2';
commit;
