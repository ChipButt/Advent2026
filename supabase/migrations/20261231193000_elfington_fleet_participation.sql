-- Natural Fleet defeat consolation only; no ranked win, abandon or historical change.
begin;
alter table elf_arcade_private.attempts add column fleet_participation_v1 boolean not null default false;
create function elf_arcade_private.pin_fleet_participation_v1() returns trigger language plpgsql security definer set search_path='' as $$
begin
 new.fleet_participation_v1:=new.game_id='fleet-battle' and new.validator='fleet-v1' and new.reward_policy='score-v4';return new;
end $$;
create trigger pin_fleet_participation_v1 before insert on elf_arcade_private.attempts for each row execute function elf_arcade_private.pin_fleet_participation_v1();
create function elf_arcade_private.fleet_participation_eligible(st jsonb) returns boolean language sql immutable set search_path='' as $$
 select coalesce(st->>'phase'='lost' and (st->>'own_sunk')::int=5 and (st->>'enemy_sunk')::int<5 and jsonb_array_length(st->'own_shots')>=17 and jsonb_array_length(st->'own_shots')=jsonb_array_length(st->'enemy_shots') and exists(select 1 from jsonb_array_elements(st->'own_shots') s where s->>'hit'='true'),false)
$$;
do $patch$
declare p record; f text; n int;
begin
 for p in select * from (values
 ('public.elf_arcade_action(uuid,uuid,jsonb)',1,$o$elsif v_next->>'phase'='lost' then$o$,$n$elsif r.fleet_participation_v1 and elf_arcade_private.fleet_participation_eligible(v_next) then
  sc:=jsonb_array_length(v_next->'own_shots');
  -- false means not a ranked victory; no level-completion or leaderboard entry.
  r:=elf_arcade_private.complete_ranked(r,sc,jsonb_build_object('actions',st.seq,'validator',r.validator,'terminal','fleet-defeat','fleet_participation',true),ts,false);
 elsif v_next->>'phase'='lost' then$n$),
 ('elf_arcade_private.complete_ranked(elf_arcade_private.attempts,integer,jsonb,timestamptz,boolean)',1,$o$gross:=points/10;$o$,$n$if r.fleet_participation_v1 and p_trace->>'terminal'='fleet-defeat' and p_trace->>'fleet_participation'='true' and exists(select 1 from elf_arcade_private.action_state s where s.attempt_id=r.id and elf_arcade_private.fleet_participation_eligible(s.secret) and jsonb_array_length(s.secret->'own_shots')=p_score) then points:=10;end if;gross:=points/10;$n$),
 ('elf_arcade_private.reward_descriptor(elf_arcade_private.attempts)',1,$o$case when r.qualified_completion_floor_v1 then jsonb_build_object('qualified_completion_floor_points',10) else '{}'::jsonb end$o$,$n$case when r.qualified_completion_floor_v1 then jsonb_build_object('qualified_completion_floor_points',10) else '{}'::jsonb end||case when r.fleet_participation_v1 then jsonb_build_object('fleet_participation_points',10) else '{}'::jsonb end$n$),
 ('elf_arcade_private.qualified_completion_catalog(text,text)',1,$o$jsonb_build_object('qualified_completion_floor_points',10)$o$,$n$jsonb_build_object('qualified_completion_floor_points',10)||case when g='fleet-battle' and v='fleet-v1' then jsonb_build_object('fleet_participation_points',10) else '{}'::jsonb end$n$),
 ('elf_arcade_private.public_arcade_score(elf_arcade_private.attempts)',1,$o$select case when r.reward_policy='score-v4'$o$,$n$select case when r.trace->>'terminal'='fleet-defeat' then null when r.reward_policy='score-v4'$n$),
 ('elf_arcade_private.finish_receipt(elf_arcade_private.attempts)',1,$o$||elf_resolution_private.receipt(r.id)$o$,$n$||case when r.trace->>'terminal'='fleet-defeat' then jsonb_build_object('fleet_defeat',true) else '{}'::jsonb end||elf_resolution_private.receipt(r.id)$n$)
 ) x(sig,expected,old_text,new_text)
 loop
 f:=pg_get_functiondef(p.sig::regprocedure);n:=(length(f)-length(replace(f,p.old_text,'')))/length(p.old_text);
 if n<>p.expected then raise exception 'Fleet participation prerequisite % expected % got %',p.sig,p.expected,n;end if;
 execute replace(f,p.old_text,p.new_text);
 end loop;
end $patch$;
revoke all on function elf_arcade_private.pin_fleet_participation_v1(),elf_arcade_private.fleet_participation_eligible(jsonb) from public,anon,authenticated,service_role;
commit;
