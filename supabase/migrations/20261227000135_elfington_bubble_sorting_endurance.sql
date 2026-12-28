-- Extend the shared continuous-proof contract for Bubble Burst and Sorting
-- Shift. Keep legacy attempts, reward policy, and pinned weekly seeds intact.
begin;
do $patch$
declare p record;src text;occ int;target regprocedure;
begin
 for p in select * from (values
 ('elf_arcade_private.continuous_replay_spec(text)',1,
 $o$('chimney-drop-in','chimney-replay-v1','chimney-endurance-replay-v2',2,6000000,1000000,3000,array['over'])$o$,
 $n$('chimney-drop-in','chimney-replay-v1','chimney-endurance-replay-v2',2,6000000,1000000,3000,array['over']),
 ('gift-bubble-shooter','bubble-replay-v1','bubble-replay-v2',2,700000000,810000,10000,array['lose']),
 ('santas-sorting-shift','sorting-shift-replay-v1','sorting-shift-replay-v2',2,6700000,11614,12000,array['failed'])$n$),
 ('elf_arcade_private.continuous_replay_game(text)',1,$o$'santa-invaders','chimney-drop-in'$o$,$n$'santa-invaders','chimney-drop-in','gift-bubble-shooter','santas-sorting-shift'$n$),
 ('elf_arcade_private.continuous_replay_eligible(text,jsonb,integer,integer)',1,
 $o$else false end,false)$o$,
 $n$when 'bubble-replay-v2' then (p_trace->>'objective')::int>=1 and p_score>=300 and p_ticks>=120
 when 'sorting-shift-replay-v2' then (p_trace->>'objective')::int>=6 and p_score>=600 and p_ticks>=600 and (p_trace->>'reward_ticks')::int>=4
 else false end,false)$n$),
 ('elf_arcade_private.challenge(text)',1,$o$when 'chimney-endurance-replay-v2' then return elf_arcade_private.fixed_replay_challenge('chimney-endurance-replay-v2',432000,60)||jsonb_build_object('rules','endurance-v2','max_bytes',1048576);$o$,
 $n$when 'chimney-endurance-replay-v2' then return elf_arcade_private.fixed_replay_challenge('chimney-endurance-replay-v2',432000,60)||jsonb_build_object('rules','endurance-v2','max_bytes',1048576);
 when 'bubble-replay-v2' then return elf_arcade_private.fixed_replay_challenge('bubble-replay-v2',432000,60)||jsonb_build_object('rules','endurance-v2','max_bytes',1048576);
 when 'sorting-shift-replay-v2' then return elf_arcade_private.fixed_replay_challenge('sorting-shift-replay-v2',432000,60)||jsonb_build_object('rules','endurance-v2','max_bytes',1048576);$n$),
 ('public.elf_arcade_prepare_replay(uuid)',1,$o$'chimney-endurance-replay-v2','village-hunt-replay-v1'$o$,$n$'chimney-endurance-replay-v2','bubble-replay-v2','sorting-shift-replay-v2','village-hunt-replay-v1'$n$),
 ('public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int)',1,$o$'chimney-endurance-replay-v2','village-hunt-replay-v1'$o$,$n$'chimney-endurance-replay-v2','bubble-replay-v2','sorting-shift-replay-v2','village-hunt-replay-v1'$n$),
 ('public.elf_arcade_finish(uuid,jsonb)',1,$o$'chimney-endurance-replay-v2','village-hunt-replay-v1'$o$,$n$'chimney-endurance-replay-v2','bubble-replay-v2','sorting-shift-replay-v2','village-hunt-replay-v1'$n$)
 ) as x(sig,n,old_text,new_text)
 loop
  target:=to_regprocedure(p.sig);if target is null then raise exception 'Bubble/Sorting endurance prerequisite missing: %',p.sig;end if;
  src:=pg_get_functiondef(target);occ:=(length(src)-length(replace(src,p.old_text,'')))/length(p.old_text);
  if occ<>p.n then raise exception 'Bubble/Sorting endurance migration incompatible % expected % found %',p.sig,p.n,occ;end if;
  execute replace(src,p.old_text,p.new_text);
 end loop;
end $patch$;
insert into elf_arcade_private.ranked_week_challenges(game_id,validator,week_start,challenge,initial_secret)
select w.game_id,m.version,w.week_start,w.challenge||jsonb_build_object('version',m.version,'rules','endurance-v2','max_ticks',432000,'tick_hz',60,'max_bytes',1048576),w.initial_secret
from elf_arcade_private.ranked_week_challenges w join (values
 ('gift-bubble-shooter','bubble-replay-v1','bubble-replay-v2'),
 ('santas-sorting-shift','sorting-shift-replay-v1','sorting-shift-replay-v2')
) m(game_id,legacy,version) on m.game_id=w.game_id and m.legacy=w.validator
where w.week_start>=elf_arcade_private.uk_week(now()) on conflict(game_id,validator,week_start) do nothing;
update elf_arcade_private.games g set validator=m.version from (values
 ('gift-bubble-shooter','bubble-replay-v1','bubble-replay-v2'),
 ('santas-sorting-shift','sorting-shift-replay-v1','sorting-shift-replay-v2')
) m(game_id,legacy,version) where g.id=m.game_id and g.validator=m.legacy;
commit;
