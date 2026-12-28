-- Continuous v2 ranked proofs for selected native games. Preserve old engines,
-- copied attempts, receipts, policies and weekly seeds. Exact-cap prefix
-- settlement pays once; actual gameplay can continue to a genuine terminal.
begin;
create function elf_arcade_private.continuous_replay_spec(v text) returns jsonb language sql immutable set search_path='' as $$
 select jsonb_build_object('game',game_id,'legacy',legacy,'version',version,'width',width,'max_score',max_score,'max_objective',max_objective,'raw_step',raw_step,'terminals',terminals,'max_ticks',432000,'max_bytes',1048576)
 from (values
 ('christmas-dash','christmas-dash-replay-v1','dash-endurance-replay-v2',1,2000000,310000,2500,array['crash']),
 ('snowy-crossing','crossing-replay-v1','crossing-endurance-replay-v2',1,1000000,45000,80,array['crash']),
 ('block-breaker','block-breaker-replay-v1','block-breaker-replay-v2',2,1000000,421,600,array['gameOver','victory']),
 ('santa-invaders','invaders-replay-v1','invaders-replay-v2',2,7200000,175000,350,array['over']),
 ('chimney-drop-in','chimney-replay-v1','chimney-endurance-replay-v2',2,6000000,1000000,3000,array['over'])
 ) s(game_id,legacy,version,width,max_score,max_objective,raw_step,terminals) where s.version=v
$$;
create function elf_arcade_private.continuous_replay_game(g text) returns boolean language sql immutable set search_path='' as $$
 select g in ('christmas-dash','snowy-crossing','block-breaker','santa-invaders','chimney-drop-in')
$$;
-- The service-role RPC is the only caller of this bounded settlement guard;
-- Edge has already replayed the precise engine and calculated all fields.
create function elf_arcade_private.continuous_replay_valid(r elf_arcade_private.attempts,p_trace jsonb,p_score int,p_ticks int,elapsed int) returns boolean language plpgsql immutable set search_path='' as $$
declare s jsonb:=elf_arcade_private.continuous_replay_spec(r.validator); obj int; terminal text;extra text[]:='{}';
begin
 if s is null or r.game_id is distinct from s->>'game' or r.challenge->>'rules' is distinct from 'endurance-v2' or r.challenge->>'version' is distinct from r.validator
 or r.challenge->>'max_ticks' is distinct from '432000' or r.challenge->>'tick_hz' is distinct from '60' or r.challenge->>'max_bytes' is distinct from '1048576'
 or p_ticks not between 1 and 432000 or p_ticks*1000.0/60>elapsed+250
 or p_score not between 0 and (s->>'max_score')::int or octet_length(p_trace::text)>1048576
 or not(p_trace ?& array['ticks','controls','objective','terminal','reward_ticks','eligible'])
 or p_trace->'ticks' is distinct from to_jsonb(p_ticks) or jsonb_typeof(p_trace->'eligible') is distinct from 'boolean'
 or jsonb_typeof(p_trace->'controls') is distinct from 'string' or length(p_trace->>'controls')<>p_ticks*(s->>'width')::int
 or (p_trace->>'controls')!~'^[A-Za-z0-9+/]+$' or jsonb_typeof(p_trace->'objective') is distinct from 'number' or (p_trace->>'objective')!~'^[0-9]{1,7}$' then return false;end if;
 obj:=(p_trace->>'objective')::int;terminal:=p_trace->>'terminal';
 if obj>(s->>'max_objective')::int or not coalesce((s->'terminals') ? terminal or (terminal='ranked-cap' and p_ticks=432000),false) then return false;end if;
 if r.validator='dash-endurance-replay-v2' then
  extra:=array['gifts'];
  if jsonb_typeof(p_trace->'gifts') is distinct from 'number' or (p_trace->>'gifts')!~'^[0-9]{1,5}$' then return false;end if;
  if (p_trace->>'gifts')::int>30000 or p_score not between obj*3+25*(p_trace->>'gifts')::int and obj*3+25*(p_trace->>'gifts')::int+2 then return false;end if;
 elsif r.validator='crossing-endurance-replay-v2' then
  extra:=array['parcels'];
  if jsonb_typeof(p_trace->'parcels') is distinct from 'number' or (p_trace->>'parcels')!~'^[0-9]{1,5}$' then return false;end if;
  if (p_trace->>'parcels')::int>45000 or p_score<>obj+15*(p_trace->>'parcels')::int then return false;end if;
 end if;
 return p_trace-(array['ticks','controls','objective','terminal','reward_ticks','eligible']||extra)='{}'::jsonb;
end $$;
create function elf_arcade_private.continuous_replay_eligible(v text,p_trace jsonb,p_score int,p_ticks int) returns boolean language sql immutable set search_path='' as $$
 select coalesce((p_trace->>'eligible')::boolean and (p_trace->>'reward_ticks')::int>0 and case v
 when 'dash-endurance-replay-v2' then p_score>=500 and p_ticks>=600
 when 'crossing-endurance-replay-v2' then (p_trace->>'objective')::int>=8 and p_score>=10
 when 'block-breaker-replay-v2' then (p_trace->>'objective')::int>=5 and p_score>=500 and p_ticks>=120
 when 'invaders-replay-v2' then (p_trace->>'objective')::int>=5 and p_score>=100
 when 'chimney-endurance-replay-v2' then (p_trace->>'objective')::int>=2 and p_score>=500 and p_ticks>=600 and (p_trace->>'reward_ticks')::int>=30
 else false end,false)
$$;
do $patch$
declare p record;src text;occ int;target regprocedure;
begin
 for p in select * from (values
 ('elf_arcade_private.indexed_game(text)',1,$o$and v<>'ski-endurance-replay-v2'$o$,$n$and v<>'ski-endurance-replay-v2' and elf_arcade_private.continuous_replay_spec(v) is null$n$),
 ('elf_arcade_private.score_policy(text,text)',1,$o$p.validator=p_validator$o$,$n$p.validator=coalesce(elf_arcade_private.continuous_replay_spec(p_validator)->>'legacy',p_validator)$n$),
 ('elf_arcade_private.challenge(text)',1,$o$when 'ski-endurance-replay-v2' then return elf_arcade_private.fixed_replay_challenge('ski-endurance-replay-v2',432000,60)||jsonb_build_object('rules','endurance-v2','max_bytes',1048576);$o$,$n$when 'ski-endurance-replay-v2' then return elf_arcade_private.fixed_replay_challenge('ski-endurance-replay-v2',432000,60)||jsonb_build_object('rules','endurance-v2','max_bytes',1048576);
 when 'dash-endurance-replay-v2' then return elf_arcade_private.fixed_replay_challenge('dash-endurance-replay-v2',432000,60)||jsonb_build_object('rules','endurance-v2','max_bytes',1048576);
 when 'crossing-endurance-replay-v2' then return elf_arcade_private.fixed_replay_challenge('crossing-endurance-replay-v2',432000,60)||jsonb_build_object('rules','endurance-v2','max_bytes',1048576);
 when 'block-breaker-replay-v2' then return elf_arcade_private.fixed_replay_challenge('block-breaker-replay-v2',432000,60)||jsonb_build_object('rules','endurance-v2','max_bytes',1048576);
 when 'invaders-replay-v2' then return elf_arcade_private.fixed_replay_challenge('invaders-replay-v2',432000,60)||jsonb_build_object('rules','endurance-v2','max_bytes',1048576);
 when 'chimney-endurance-replay-v2' then return elf_arcade_private.fixed_replay_challenge('chimney-endurance-replay-v2',432000,60)||jsonb_build_object('rules','endurance-v2','max_bytes',1048576);$n$),
 ('elf_arcade_private.current_arcade_catalog_policy(text,text)',1,$o$p_game='tiny-ski-run' and p_validator='ski-endurance-replay-v2'$o$,$n$(p_game='tiny-ski-run' and p_validator='ski-endurance-replay-v2') or elf_arcade_private.continuous_replay_spec(p_validator)->>'game'=p_game$n$),
 ('elf_arcade_private.reward_descriptor(elf_arcade_private.attempts)',1,$o$r.validator='ski-endurance-replay-v2' and r.challenge->>'rules'='endurance-v2'$o$,$n$(r.validator='ski-endurance-replay-v2' or elf_arcade_private.continuous_replay_spec(r.validator) is not null) and r.challenge->>'rules'='endurance-v2'$n$),
 ('elf_arcade_private.fair_puzzle_points(elf_arcade_private.attempts,jsonb,integer,boolean)',1,$o$begin
 if elf_arcade_private.jigsaw_is_table(r)$o$,$n$begin
 if elf_arcade_private.continuous_replay_spec(r.validator) is not null then
  return case when eligible is true and p_score between 0 and (elf_arcade_private.continuous_replay_spec(r.validator)->>'max_score')::int then (p_score::bigint*10/(elf_arcade_private.continuous_replay_spec(r.validator)->>'raw_step')::int)::int else 0 end;
 end if;
 if elf_arcade_private.jigsaw_is_table(r)$n$),
 ('public.elf_arcade_level_leaderboard(text,int,bigint)',1,$o$(g.id<>'tiny-ski-run' or r.validator='ski-endurance-replay-v2')$o$,$n$(g.id<>'tiny-ski-run' or r.validator='ski-endurance-replay-v2') and (not elf_arcade_private.continuous_replay_game(g.id) or r.validator=g.validator)$n$),
 ('elf_arcade_private.finish_receipt(elf_arcade_private.attempts)',2,$o$(r.game_id<>'tiny-ski-run' or t.validator=r.validator)$o$,$n$(r.game_id<>'tiny-ski-run' or t.validator=r.validator) and (not elf_arcade_private.continuous_replay_game(r.game_id) or t.validator=r.validator)$n$),
 ('elf_arcade_private.finish_receipt(elf_arcade_private.attempts)',1,$o$when r.validator='ski-endurance-replay-v2' then jsonb_build_object('ranked_prefix'$o$,$n$when (r.validator='ski-endurance-replay-v2' or elf_arcade_private.continuous_replay_spec(r.validator) is not null) then jsonb_build_object('ranked_prefix'$n$),
 ('public.elf_arcade_start_level(text,uuid,bigint)',1,$o$when g.validator='ski-endurance-replay-v2' then interval '2 hours 15 minutes'$o$,$n$when g.validator='ski-endurance-replay-v2' or elf_arcade_private.continuous_replay_spec(g.validator) is not null then interval '2 hours 15 minutes'$n$),
 ('public.elf_arcade_prepare_replay(uuid)',1,$o$'ski-endurance-replay-v2','village-hunt-replay-v1','sweets-replay-v1'$o$,$n$'ski-endurance-replay-v2','dash-endurance-replay-v2','crossing-endurance-replay-v2','block-breaker-replay-v2','invaders-replay-v2','chimney-endurance-replay-v2','village-hunt-replay-v1','sweets-replay-v1'$n$),
 ('public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int)',1,$o$'ski-endurance-replay-v2','village-hunt-replay-v1','sweets-replay-v1'$o$,$n$'ski-endurance-replay-v2','dash-endurance-replay-v2','crossing-endurance-replay-v2','block-breaker-replay-v2','invaders-replay-v2','chimney-endurance-replay-v2','village-hunt-replay-v1','sweets-replay-v1'$n$),
 ('public.elf_arcade_finish(uuid,jsonb)',1,$o$'ski-endurance-replay-v2','village-hunt-replay-v1','sweets-replay-v1'$o$,$n$'ski-endurance-replay-v2','dash-endurance-replay-v2','crossing-endurance-replay-v2','block-breaker-replay-v2','invaders-replay-v2','chimney-endurance-replay-v2','village-hunt-replay-v1','sweets-replay-v1'$n$),
 ('public.elf_arcade_prepare_replay(uuid)',1,$o$(id='tiny-ski-run' and validator='ski-endurance-replay-v2' and r.validator='ski-replay-v1')$o$,$n$(id='tiny-ski-run' and validator='ski-endurance-replay-v2' and r.validator='ski-replay-v1') or (elf_arcade_private.continuous_replay_spec(validator)->>'game'=id and elf_arcade_private.continuous_replay_spec(validator)->>'legacy'=r.validator)$n$),
 ('public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int)',1,$o$(id='tiny-ski-run' and validator='ski-endurance-replay-v2' and r.validator='ski-replay-v1')$o$,$n$(id='tiny-ski-run' and validator='ski-endurance-replay-v2' and r.validator='ski-replay-v1') or (elf_arcade_private.continuous_replay_spec(validator)->>'game'=id and elf_arcade_private.continuous_replay_spec(validator)->>'legacy'=r.validator)$n$),
 ('public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int)',1,$o$elsif r.validator='ski-endurance-replay-v2' then$o$,$n$elsif elf_arcade_private.continuous_replay_spec(r.validator) is not null then
  if not elf_arcade_private.continuous_replay_valid(r,p_trace,p_score,p_ticks,elapsed) then raise exception 'Invalid verified continuous replay';end if;
  r:=elf_arcade_private.complete_ranked(r,p_score,(p_trace-'controls')||jsonb_build_object('verifier',r.validator,'rules','endurance-v2','digest',encode(sha256(convert_to(p_trace::text,'UTF8')),'hex')),ts,elf_arcade_private.continuous_replay_eligible(r.validator,p_trace,p_score,p_ticks));
 elsif r.validator='ski-endurance-replay-v2' then$n$)
 ) as x(signature,expected,old_text,new_text)
 loop
  target:=to_regprocedure(p.signature);if target is null then raise exception 'Continuous replay prerequisite missing: %',p.signature;end if;
  src:=pg_get_functiondef(target);occ:=(length(src)-length(replace(src,p.old_text,'')))/length(p.old_text);
  if occ<>p.expected then raise exception 'Continuous replay migration incompatible % expected % found %',p.signature,p.expected,occ;end if;
  execute replace(src,p.old_text,p.new_text);
 end loop;
end $patch$;
-- Copy existing pinned weekly seed, keeping old namespace and attempt rows.
insert into elf_arcade_private.ranked_week_challenges(game_id,validator,week_start,challenge,initial_secret)
select w.game_id,m.version,w.week_start,w.challenge||jsonb_build_object('version',m.version,'rules','endurance-v2','max_ticks',432000,'tick_hz',60,'max_bytes',1048576),w.initial_secret
from elf_arcade_private.ranked_week_challenges w join (values
('christmas-dash','christmas-dash-replay-v1','dash-endurance-replay-v2'),
 ('snowy-crossing','crossing-replay-v1','crossing-endurance-replay-v2'),
 ('block-breaker','block-breaker-replay-v1','block-breaker-replay-v2'),
 ('santa-invaders','invaders-replay-v1','invaders-replay-v2'),
 ('chimney-drop-in','chimney-replay-v1','chimney-endurance-replay-v2')
) m(game_id,legacy,version) on m.game_id=w.game_id and m.legacy=w.validator
where w.week_start>=elf_arcade_private.uk_week(now()) on conflict(game_id,validator,week_start) do nothing;
update elf_arcade_private.games g set validator=m.version from (values
('christmas-dash','christmas-dash-replay-v1','dash-endurance-replay-v2'),
 ('snowy-crossing','crossing-replay-v1','crossing-endurance-replay-v2'),
 ('block-breaker','block-breaker-replay-v1','block-breaker-replay-v2'),
 ('santa-invaders','invaders-replay-v1','invaders-replay-v2'),
 ('chimney-drop-in','chimney-replay-v1','chimney-endurance-replay-v2')
) m(game_id,legacy,version) where g.id=m.game_id and g.validator=m.legacy;
revoke all on function elf_arcade_private.continuous_replay_spec(text),elf_arcade_private.continuous_replay_game(text),elf_arcade_private.continuous_replay_valid(elf_arcade_private.attempts,jsonb,int,int,int),elf_arcade_private.continuous_replay_eligible(text,jsonb,int,int) from public,anon,authenticated,service_role;
commit;
