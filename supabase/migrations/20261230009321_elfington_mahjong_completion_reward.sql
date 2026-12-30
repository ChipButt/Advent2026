-- Mahjong only: valid completed board always earns 50 points, plus a speed
-- bonus of 50 to 0 decaying by 10 per completed 30 seconds of active play.
-- Future starts only; no rewrite of historical balances, active attempts or
-- scoring for other games. Complete traces only, no award for abandonment.
begin;
alter table elf_arcade_private.attempts add column mahjong_clear_v2 boolean not null default false;
create function elf_arcade_private.pin_mahjong_clear_v2() returns trigger language plpgsql security definer set search_path='' as $$
begin
 new.mahjong_clear_v2:=new.game_id='mahjong' and new.validator='mahjong-v1' and new.reward_policy='score-v4';
 if new.mahjong_clear_v2 then new.expires_at:='infinity'::timestamptz;end if;
 return new;
end $$;
create trigger pin_mahjong_clear_v2 before insert on elf_arcade_private.attempts for each row execute function elf_arcade_private.pin_mahjong_clear_v2();
create function elf_arcade_private.mahjong_clear_points(p_elapsed_ms integer) returns integer language sql immutable set search_path='' as $$
 select greatest(50,100-10*(greatest(0,coalesce(p_elapsed_ms,2147483647))/30000))
$$;
create function elf_arcade_private.mahjong_clear_policy() returns jsonb language sql immutable set search_path='' as $$
 select jsonb_build_object('scoring_version','mahjong-clear-v2','completion_floor_points',50,'perfect_points',100,'speed_bonus_points',50,'speed_bonus_step_points',10,'speed_bonus_step_ms',30000,'points_description','Complete the board for 50 points or more; faster clears earn extra points.')
$$;
do $patch$
declare p record;src text;target regprocedure;occ int;
begin
 for p in select * from (values
 ('elf_arcade_private.fair_puzzle_points(elf_arcade_private.attempts,jsonb,integer,boolean)',1,$o$begin
$o$,$n$begin
 if r.mahjong_clear_v2 then
  if eligible is not true or p_score is null or p_score<0 or not coalesce(elf_arcade_private.validate('mahjong-v1',r.challenge,p_trace),false) then return 0;end if;
  return elf_arcade_private.mahjong_clear_points(p_score);
 end if;
$n$),
 ('elf_arcade_private.reward_descriptor(elf_arcade_private.attempts)',1,$o$when r.weekly_exclusive then jsonb_build_object('reward_currency','snowball','weekly_exclusive',true,'summary','1 Snowball per 10 points.','daily_cap',10) else '{}'::jsonb end$o$,$n$when r.weekly_exclusive then jsonb_build_object('reward_currency','snowball','weekly_exclusive',true,'summary','1 Snowball per 10 points.','daily_cap',10) else '{}'::jsonb end||case when r.mahjong_clear_v2 then elf_arcade_private.mahjong_clear_policy() else '{}'::jsonb end$n$),
 ('elf_arcade_private.current_arcade_catalog_policy(text,text)',1,$o$select (case when p_game=$o$,$n$select (case when p_game='mahjong' and p_validator='mahjong-v1' then elf_arcade_private.fair_catalog_policy(p_game,p_validator)||elf_arcade_private.mahjong_clear_policy() when p_game=$n$)
 ) as x(sig,n,old_text,new_text)
 loop
 target:=to_regprocedure(p.sig);if target is null then raise exception 'Mahjong reward prerequisite missing %',p.sig;end if;
 src:=pg_get_functiondef(target);occ:=(length(src)-length(replace(src,p.old_text,'')))/length(p.old_text);
 if occ<>p.n then raise exception 'Mahjong reward incompatible: % expected % got %',p.sig,p.n,occ;end if;
 execute replace(src,p.old_text,p.new_text);
 end loop;
end $patch$;
revoke all on function elf_arcade_private.pin_mahjong_clear_v2(),elf_arcade_private.mahjong_clear_points(integer),elf_arcade_private.mahjong_clear_policy() from public,anon,authenticated,service_role;
commit;
