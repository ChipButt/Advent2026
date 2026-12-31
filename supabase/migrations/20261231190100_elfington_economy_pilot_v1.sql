-- PROVISIONAL: user economy approval required before deployment.
-- New attempts only. All existing attempts, receipts and balances retain pins.
begin;
alter table elf_arcade_private.attempts add column economy_pilot_v1 boolean not null default false;
create function elf_arcade_private.economy_pilot_applies(g text,v text) returns boolean language sql immutable set search_path='' as $$
 select (g,v) in (('christmas-dash','dash-endurance-replay-v3'),('santa-letter-sort','letter-sort-v1'),('north-pole-pizzeria','cookie-co-replay-v1'),('fleet-battle','fleet-v1'),('shift-in-maze','shift-maze-v1'),('word-tiles','word-tiles-ai-v2'),('jigsaw','jigsaw-v1'))
$$;
create function elf_arcade_private.pin_economy_pilot_v1() returns trigger language plpgsql security definer set search_path='' as $$
declare prior_pin boolean;
begin
 new.economy_pilot_v1:=coalesce(new.reward_policy='score-v4' and elf_arcade_private.economy_pilot_applies(new.game_id,new.validator)
 and case new.game_id when 'north-pole-pizzeria' then new.challenge->>'rules'='endurance-prefix-v3' when 'word-tiles' then new.challenge->>'match_rules'='word-full-match-v3' when 'jigsaw' then new.challenge->>'rules'='table-v3' else true end,false);
 if new.economy_pilot_v1 and new.game_id='jigsaw' then
  select r.economy_pilot_v1 into prior_pin from elf_arcade_private.jigsaw_table_progress p join elf_arcade_private.attempts r on r.id=p.attempt_id where p.player_id=new.player_id and p.generation::text=new.challenge->>'generation';
  if found then new.economy_pilot_v1:=prior_pin;end if;
 end if;
 return new;
end $$;
create trigger pin_economy_pilot_v1 before insert on elf_arcade_private.attempts for each row execute function elf_arcade_private.pin_economy_pilot_v1();
-- Only called after existing verified score and eligibility guard. Never award
-- idle/invalid/abandoned play. Raw engine score stays in its historical field.
create function elf_arcade_private.economy_pilot_points(g text,p_raw int,p_trace jsonb,p_original int) returns int language sql immutable set search_path='' as $$
 select case when coalesce(p_original,0)<=0 then coalesce(p_original,0)
 when g='christmas-dash' then (p_raw::bigint*10/1400)::int
 when g='santa-letter-sort' then p_raw/100
 when g='north-pole-pizzeria' and (p_trace->>'objective') ~ '^[0-9]{1,4}$' then least(5,(p_trace->>'objective')::int)*8 + greatest(0,(p_trace->>'objective')::int-5)*9
 when g='fleet-battle' then 4*p_original
 when g='shift-in-maze' and p_raw between 1 and 40 then 60+1440/(24+p_raw)
 when g='word-tiles' then p_raw/2
 -- Jigsaw raw is its original, uniquely mapped piece-count points.
 when g='jigsaw' then coalesce((array[40,80,160,240,400,600])[array_position(array[20,40,60,90,120,160],p_raw)],p_original)
 else p_original end
$$;
create function elf_arcade_private.economy_pilot_descriptor(g text) returns jsonb language sql immutable set search_path='' as $$
 select jsonb_build_object('economy_scoring','economy-pilot-v1')||
 case g
 when 'christmas-dash' then jsonb_build_object('raw_score_step',1400)
 when 'santa-letter-sort' then jsonb_build_object('raw_score_step',1000)
 when 'north-pole-pizzeria' then jsonb_build_object('cookie_points_version','orders-steady-v1')
 when 'word-tiles' then jsonb_build_object('raw_score_step',20)
 when 'jigsaw' then jsonb_build_object('jigsaw_reward_units',jsonb_build_array(4,8,16,24,40,60))
 when 'fleet-battle' then jsonb_build_object('completion_floor_points',220,'perfect_points',312,'points_description','Fewer shots earn more points on a victory.')
 when 'shift-in-maze' then jsonb_build_object('points_description','Complete the maze. Fewer turns earn more points.')
 else '{}'::jsonb end
$$;
create function elf_arcade_private.economy_pilot_catalog(g text,v text) returns jsonb language sql immutable set search_path='' as $$
 select elf_arcade_private.current_arcade_catalog_policy(g,v)||case when elf_arcade_private.economy_pilot_applies(g,v) then elf_arcade_private.economy_pilot_descriptor(g) else '{}'::jsonb end
$$;
-- Read-time leaderboard projection keeps all comparable scores in the new
-- scale, without updating archived score, reward points or receipts. The
-- original score on a player's old receipt remains exactly as settled.
create function elf_arcade_private.economy_pilot_comparable(r elf_arcade_private.attempts,p_original int) returns int language sql immutable set search_path='' as $$
 select case when r.economy_pilot_v1 or not elf_arcade_private.economy_pilot_applies(r.game_id,r.validator) or r.reward_policy<>'score-v4' or r.status<>'finished' then p_original
 when r.game_id='north-pole-pizzeria' and r.challenge->>'rules'<>'endurance-prefix-v3' then p_original
 when r.game_id='word-tiles' and r.challenge->>'match_rules' is distinct from 'word-full-match-v3' then p_original
 when r.game_id='jigsaw' and r.challenge->>'rules' is distinct from 'table-v3' then p_original
 else elf_arcade_private.economy_pilot_points(r.game_id,r.score,r.trace,p_original) end
$$;
do $patch$
declare rec record;f text; n int;
begin
 for rec in select * from (values
 ('elf_arcade_private.complete_ranked(elf_arcade_private.attempts,integer,jsonb,timestamptz,boolean)',1,$o$points:=elf_arcade_private.fair_puzzle_points(r,p_trace,p_score,eligible);gross:=points/10;$o$,$n$points:=elf_arcade_private.fair_puzzle_points(r,p_trace,p_score,eligible);if r.economy_pilot_v1 then points:=elf_arcade_private.economy_pilot_points(r.game_id,p_score,p_trace,points);end if;gross:=points/10;$n$),
 ('elf_arcade_private.reward_descriptor(elf_arcade_private.attempts)',1,$o$case when r.fleet_win_v2 then elf_arcade_private.fleet_win_policy() else '{}'::jsonb end$o$,$n$case when r.fleet_win_v2 then elf_arcade_private.fleet_win_policy() else '{}'::jsonb end||case when r.economy_pilot_v1 then elf_arcade_private.economy_pilot_descriptor(r.game_id)||case when r.game_id='jigsaw' then jsonb_build_object('perfect_points',(array[40,80,160,240,400,600])[(r.challenge->>'grid')::int-2]) else '{}'::jsonb end else '{}'::jsonb end$n$),
 ('public.elf_arcade_catalog()',2,$o$elf_arcade_private.current_arcade_catalog_policy(id,validator)$o$,$n$elf_arcade_private.economy_pilot_catalog(id,validator)$n$),
 ('elf_arcade_private.public_arcade_score(elf_arcade_private.attempts)',1,$o$when r.reward_policy='score-v4' then r.reward_points$o$,$n$when r.reward_policy='score-v4' then elf_arcade_private.economy_pilot_comparable(r,r.reward_points)$n$),
 ('public.elf_arcade_overall_high_scores(text,integer)',2,$o$elf_arcade_private.fleet_win_points(r.score)$o$,$n$4*elf_arcade_private.fleet_win_points(r.score)$n$)
 ) as p(sig,expected,old,new)
 loop
 f:=pg_get_functiondef(rec.sig::regprocedure);n:=(length(f)-length(replace(f,rec.old,'')))/length(rec.old);
 if n<>rec.expected then raise exception 'Economy pilot prerequisite % expected % got %',rec.sig,rec.expected,n;end if;
 execute replace(f,rec.old,rec.new);
 end loop;
end $patch$;
revoke all on function elf_arcade_private.economy_pilot_applies(text,text),elf_arcade_private.pin_economy_pilot_v1(),elf_arcade_private.economy_pilot_points(text,int,jsonb,int),elf_arcade_private.economy_pilot_descriptor(text),elf_arcade_private.economy_pilot_catalog(text,text),elf_arcade_private.economy_pilot_comparable(elf_arcade_private.attempts,int) from public,anon,authenticated,service_role;
commit;
