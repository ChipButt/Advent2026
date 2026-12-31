-- Fleet Battle only: fair completion floor plus a fewer-shots bonus.
-- New attempts pin this version. Existing active runs and receipts do not change.
begin;
alter table elf_arcade_private.attempts add column fleet_win_v2 boolean not null default false;
create function elf_arcade_private.pin_fleet_win_v2() returns trigger language plpgsql security definer set search_path='' as $$
begin
 new.fleet_win_v2:=new.game_id='fleet-battle' and new.validator='fleet-v1' and new.reward_policy='score-v4';
 return new;
end $$;
create trigger pin_fleet_win_v2 before insert on elf_arcade_private.attempts for each row execute function elf_arcade_private.pin_fleet_win_v2();
create function elf_arcade_private.fleet_win_points(p_shots integer) returns integer language sql immutable set search_path='' as $$
 select case when p_shots between 17 and 100 then 30+4500/(75+p_shots) else 0 end
$$;
create function elf_arcade_private.fleet_win_policy() returns jsonb language sql immutable set search_path='' as $$
 select jsonb_build_object('scoring_version','fleet-win-v2','completion_floor_points',55,'perfect_points',78,'points_description','Win the battle for at least 55 points; fewer shots earn more points.')
$$;
do $patch$
declare p record;src text;target regprocedure;occ int;
begin
 for p in select * from (values
 ('elf_arcade_private.fair_puzzle_points(elf_arcade_private.attempts,jsonb,integer,boolean)',1,$o$begin
$o$,$n$begin
 if r.fleet_win_v2 then
  if eligible is not true or p_score is null or p_score not between 17 and 100 then return 0;end if;
  select secret into st from elf_arcade_private.action_state where attempt_id=r.id;
  if st is null or st->>'phase' is distinct from 'won' or coalesce((st->>'enemy_sunk')::int,0)<>5 or jsonb_array_length(st->'own_shots') is distinct from p_score then return 0;end if;
  return elf_arcade_private.fleet_win_points(p_score);
 end if;
$n$),
 ('elf_arcade_private.reward_descriptor(elf_arcade_private.attempts)',1,$o$case when r.mahjong_clear_v2 then elf_arcade_private.mahjong_clear_policy() else '{}'::jsonb end$o$,$n$case when r.mahjong_clear_v2 then elf_arcade_private.mahjong_clear_policy() else '{}'::jsonb end||case when r.fleet_win_v2 then elf_arcade_private.fleet_win_policy() else '{}'::jsonb end$n$),
 ('elf_arcade_private.current_arcade_catalog_policy(text,text)',1,$o$select (case when p_game=$o$,$n$select (case when p_game='fleet-battle' and p_validator='fleet-v1' then elf_arcade_private.fair_catalog_policy(p_game,p_validator)||elf_arcade_private.fleet_win_policy() when p_game=$n$),
 -- The overall board compares raw verified shots on the same display scale,
 -- including older wins; no historical score/receipt/wallet field is written.
 ('public.elf_arcade_overall_high_scores(text,integer)',1,$o$elf_arcade_private.public_arcade_score(r) score,$o$,$n$case when g.id='fleet-battle' then elf_arcade_private.fleet_win_points(r.score) else elf_arcade_private.public_arcade_score(r) end score,$n$),
 ('public.elf_arcade_overall_high_scores(text,integer)',1,$o$order by r.player_id,elf_arcade_private.public_arcade_score(r) desc,raw_tie$o$,$n$order by r.player_id,case when g.id='fleet-battle' then elf_arcade_private.fleet_win_points(r.score) else elf_arcade_private.public_arcade_score(r) end desc,raw_tie$n$)
 ) as x(sig,n,old_text,new_text)
 loop
 target:=to_regprocedure(p.sig);if target is null then raise exception 'Fleet reward prerequisite missing %',p.sig;end if;
 src:=pg_get_functiondef(target);occ:=(length(src)-length(replace(src,p.old_text,'')))/length(p.old_text);
 if occ<>p.n then raise exception 'Fleet reward incompatible % expected % got %',p.sig,p.n,occ;end if;
 execute replace(src,p.old_text,p.new_text);
 end loop;
end $patch$;
revoke all on function elf_arcade_private.pin_fleet_win_v2(),elf_arcade_private.fleet_win_points(integer),elf_arcade_private.fleet_win_policy() from public,anon,authenticated,service_role;
commit;
