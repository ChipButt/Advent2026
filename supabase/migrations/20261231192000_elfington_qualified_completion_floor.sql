-- Approved product direction: a genuinely qualified completed game earns at
-- least one unit. Old starts, receipts and balances stay unchanged. No idle
-- payout, no arbitrary reward cap, no automatic reward for unqualified fails.
begin;
alter table elf_arcade_private.attempts add column qualified_completion_floor_v1 boolean not null default false;
create function elf_arcade_private.pin_qualified_completion_floor_v1() returns trigger language plpgsql security definer set search_path='' as $$
declare prior_pin boolean;
begin
 new.qualified_completion_floor_v1:=new.reward_policy='score-v4' and exists(select 1 from elf_arcade_private.games g where g.id=new.game_id and g.validator=new.validator and g.active);
 if new.qualified_completion_floor_v1 and new.game_id='jigsaw' then
  select r.qualified_completion_floor_v1 into prior_pin from elf_arcade_private.jigsaw_table_progress p join elf_arcade_private.attempts r on r.id=p.attempt_id where p.player_id=new.player_id and p.generation::text=new.challenge->>'generation';
  if found then new.qualified_completion_floor_v1:=prior_pin;end if;
 end if;
 return new;
end $$;
create trigger pin_qualified_completion_floor_v1 before insert on elf_arcade_private.attempts for each row execute function elf_arcade_private.pin_qualified_completion_floor_v1();
create function elf_arcade_private.qualified_completion_points(g text,p_raw int,p_trace jsonb,p_points int,eligible boolean) returns int language sql immutable set search_path='' as $$
 select case
 when not coalesce(eligible,false) or coalesce(p_raw,0)<=0 or p_points is null then p_points
 -- These table-game failures are intentionally not completed wins/puzzles.
 when g in ('fleet-battle','mahjong','shift-in-maze') and p_points<=0 then p_points
 -- Terminal results have already passed each game's existing validation and
 -- meaningful-progress eligibility threshold. No elapsed-time-only reward.
 when coalesce(p_trace->>'terminal','') not in ('cashout','interrupted') and coalesce(p_trace->>'interrupted','false')<>'true' then greatest(10,p_points)
 -- Cash-out grants no extra bonus just for quitting. Only a fully verified
 -- stage/board/round already cleared qualifies for the same floor.
 when g='gift-bubble-shooter' and coalesce((p_trace->>'completed_levels')::int,0)>0 then greatest(10,p_points)
 when g in ('ice-links','santas-arrow-escape','snowy-sweets','star-battle') and coalesce((p_trace->>'objective')::int,0)>0 then greatest(10,p_points)
 when g='christmas-potion-sort' and coalesce((p_trace->>'cleared_boards')::int,0)>0 then greatest(10,p_points)
 when g='snow-shoveller' and coalesce((p_trace->>'districts')::int,0)>0 then greatest(10,p_points)
 when g='snowball-knockdown' and coalesce((p_trace->>'cleared_rounds')::int,0)>0 then greatest(10,p_points)
 else p_points end
$$;
create function elf_arcade_private.qualified_completion_catalog(g text,v text) returns jsonb language sql immutable set search_path='' as $$
 select elf_arcade_private.economy_pilot_catalog(g,v)||jsonb_build_object('qualified_completion_floor_points',10)
$$;
do $patch$
declare p record; f text; n int;
begin
 for p in select * from (values
 ('elf_arcade_private.complete_ranked(elf_arcade_private.attempts,integer,jsonb,timestamptz,boolean)',1,$o$if r.economy_pilot_v1 then points:=elf_arcade_private.economy_pilot_points(r.game_id,p_score,p_trace,points);end if;gross:=points/10;$o$,$n$if r.economy_pilot_v1 then points:=elf_arcade_private.economy_pilot_points(r.game_id,p_score,p_trace,points);end if;if r.qualified_completion_floor_v1 then points:=elf_arcade_private.qualified_completion_points(r.game_id,p_score,p_trace,points,eligible);end if;gross:=points/10;$n$),
 ('elf_arcade_private.reward_descriptor(elf_arcade_private.attempts)',1,$o$case when r.game_id='jigsaw' then jsonb_build_object('perfect_points',(array[40,80,160,240,400,600])[(r.challenge->>'grid')::int-2]) else '{}'::jsonb end else '{}'::jsonb end$o$,$n$case when r.game_id='jigsaw' then jsonb_build_object('perfect_points',(array[40,80,160,240,400,600])[(r.challenge->>'grid')::int-2]) else '{}'::jsonb end else '{}'::jsonb end||case when r.qualified_completion_floor_v1 then jsonb_build_object('qualified_completion_floor_points',10) else '{}'::jsonb end$n$),
 ('public.elf_arcade_catalog()',2,$o$elf_arcade_private.economy_pilot_catalog(id,validator)$o$,$n$elf_arcade_private.qualified_completion_catalog(id,validator)$n$)
 ) x(sig,expected,old_text,new_text)
 loop
 f:=pg_get_functiondef(p.sig::regprocedure); n:=(length(f)-length(replace(f,p.old_text,'')))/length(p.old_text);
 if n<>p.expected then raise exception 'Completion floor prerequisite % expected % got %',p.sig,p.expected,n;end if;
 execute replace(f,p.old_text,p.new_text);
 end loop;
end $patch$;
revoke all on function elf_arcade_private.pin_qualified_completion_floor_v1(),elf_arcade_private.qualified_completion_points(text,int,jsonb,int,boolean),elf_arcade_private.qualified_completion_catalog(text,text) from public,anon,authenticated,service_role;
commit;
