-- Jigsaw telemetry: private aggregate samples for Arcade opening onward.
-- No timer, reward, leaderboard, progress or legacy receipt changes.
begin;
alter table elf_arcade_private.jigsaw_table_progress
 add column telemetry_eligible boolean not null default false,
 add column active_ms bigint not null default 0 check(active_ms>=0),
 add column attempt_active_ms bigint not null default 0 check(attempt_active_ms>=0 and attempt_active_ms<=active_ms);
create table elf_arcade_private.jigsaw_telemetry_acks(
 generation uuid not null references elf_arcade_private.jigsaw_table_progress(generation) on delete cascade,
 save_id uuid not null,accepted_delta int not null check(accepted_delta>=0),primary key(generation,save_id)
);
create table elf_arcade_private.jigsaw_telemetry_samples(
 generation uuid primary key,piece_count int not null check(piece_count in(9,16,25,36,49,64)),
 active_ms bigint not null check(active_ms>0),completed_at timestamptz not null
);
alter table elf_arcade_private.jigsaw_telemetry_acks enable row level security;
alter table elf_arcade_private.jigsaw_telemetry_samples enable row level security;
revoke all on elf_arcade_private.jigsaw_telemetry_acks,elf_arcade_private.jigsaw_telemetry_samples from public,anon,authenticated,service_role;
create function elf_arcade_private.jigsaw_telemetry_enabled(ts timestamptz) returns boolean language sql immutable set search_path='' as $$
 select ts>='2027-01-01T00:00:00Z'::timestamptz
$$;
-- A fresh generation starts measurement only on/after the approved release.
-- A renewed reservation resets its time budget, but not total accepted time.
do $patch$
declare src text; old text; replacement text;
begin
 src:=pg_get_functiondef('public.elf_jigsaw_begin(text,int,uuid,boolean)'::regprocedure);
 old:='player_id,picture,grid,generation,seed,tokens,updated_at)';replacement:='player_id,picture,grid,generation,seed,tokens,updated_at,telemetry_eligible)';
 if (length(src)-length(replace(src,old,'')))/length(old)<>1 then raise exception 'Unexpected Jigsaw begin insert';end if;
 src:=replace(src,old,replacement);
 old:='from generate_series(1,p_grid*p_grid)),ts)';replacement:='from generate_series(1,p_grid*p_grid)),ts,elf_arcade_private.jigsaw_telemetry_enabled(ts))';
 if (length(src)-length(replace(src,old,'')))/length(old)<>1 then raise exception 'Unexpected Jigsaw generation';end if;
 src:=replace(src,old,replacement);
 old:='completed_attempt=null,updated_at=ts returning';replacement:='completed_attempt=null,updated_at=ts,telemetry_eligible=excluded.telemetry_eligible,active_ms=0,attempt_active_ms=0 returning';
 if (length(src)-length(replace(src,old,'')))/length(old)<>1 then raise exception 'Unexpected Jigsaw reset';end if;
 src:=replace(src,old,replacement);
 old:='set attempt_id=r.id,updated_at=ts';replacement:='set attempt_id=r.id,updated_at=ts,attempt_active_ms=0';
 if (length(src)-length(replace(src,old,'')))/length(old)<>1 then raise exception 'Unexpected Jigsaw reservation';end if;
 execute replace(src,old,replacement);
end $patch$;
create function elf_arcade_private.jigsaw_save_with_telemetry(p_attempt_id uuid,p_generation uuid,p_revision int,p_placed jsonb,p_loose jsonb,p_active_ms_delta int,p_save_id uuid) returns jsonb language plpgsql volatile security definer set search_path='' as $$
declare a uuid:=elf_arcade_private.actor();p elf_arcade_private.jigsaw_table_progress;r elf_arcade_private.attempts;ts timestamptz;pl jsonb;points int;ack int:=0;prior_ack int;timed boolean:=p_save_id is not null;enabled boolean;out jsonb;
begin
 if (timed and (p_active_ms_delta is null or p_active_ms_delta<0)) or (not timed and p_active_ms_delta is not null) then raise exception 'Invalid Jigsaw telemetry input';end if;
 if p_attempt_id is null or p_generation is null or p_revision is null or p_revision<0 then raise exception 'Invalid Jigsaw save';end if;
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));ts:=clock_timestamp();
 select * into r from elf_arcade_private.attempts where id=p_attempt_id and player_id=a for update;
 if not found or not elf_arcade_private.jigsaw_is_table(r) or r.challenge->>'generation' is distinct from p_generation::text then raise exception 'Attempt unavailable' using errcode='42501';end if;
 if r.status='finished' then
  out:=jsonb_build_object('status','finished','attempt_id',r.id,'generation',p_generation,'revision',(r.challenge->>'revision')::int,'placed',r.challenge->'placed','loose',r.challenge->'loose','placed_count',jsonb_array_length(r.challenge->'placed'),'result',elf_arcade_private.finish_receipt(r));
  if timed then out:=out||jsonb_build_object('telemetry_enabled',coalesce((r.challenge->>'telemetry_eligible')::boolean,false),'active_ms',coalesce((r.challenge->>'telemetry_active_ms')::bigint,0),'active_ms_accepted',case when r.challenge->>'telemetry_final_save_id'=p_save_id::text then coalesce((r.challenge->>'telemetry_final_delta')::int,0) else 0 end,'save_id_acknowledged',coalesce(r.challenge->>'telemetry_final_save_id'=p_save_id::text,false));end if;
  return out;
 end if;
 select * into p from elf_arcade_private.jigsaw_table_progress where player_id=a and generation=p_generation for update;
 if not found or p.attempt_id is distinct from r.id then raise exception 'This Jigsaw save has been replaced' using errcode='42501';end if;
 if r.status<>'active' or ts>=r.expires_at or not elf_arcade_private.is_open() then
  if r.status='active' then update elf_arcade_private.attempts set status='expired' where id=r.id;end if;
  return elf_arcade_private.jigsaw_table_state(p,'expired')||case when timed then jsonb_build_object('telemetry_enabled',p.telemetry_eligible,'active_ms',p.active_ms,'active_ms_accepted',0,'save_id_acknowledged',false) else '{}'::jsonb end;
 end if;
 if not exists(select 1 from elf_arcade_private.games where id='jigsaw' and elf_arcade_private.game_ranked(games)) then raise exception 'This cabinet is not available';end if;
 if elf_arcade_private.pause_is_open(r.id) then raise exception 'Resume before saving';end if;
 if not elf_arcade_private.jigsaw_table_validate(p.grid,p.tokens,p_placed,p_loose) then raise exception 'Invalid Jigsaw piece placement';end if;
 select coalesce(jsonb_agg(value order by (value->>1)::int,(value->>2)::int),'[]'::jsonb) into pl from jsonb_array_elements(p_placed);
 -- A logical save ID is accepted at most once; conflicts without ACK may
 -- retry with the same ID. Never interpret a new delta as a duplicate.
 if timed and p.telemetry_eligible then
  select accepted_delta into prior_ack from elf_arcade_private.jigsaw_telemetry_acks where generation=p_generation and save_id=p_save_id;
  if found then
   out:=elf_arcade_private.jigsaw_table_state(p,case when pl=p.placed and p_loose=p.loose then 'active' else 'conflict' end);
   return out||jsonb_build_object('telemetry_enabled',true,'active_ms',p.active_ms,'active_ms_accepted',prior_ack,'save_id_acknowledged',true);
  end if;
 end if;
 if p_revision<>p.revision then
  if p_revision=p.revision-1 and pl=p.placed and p_loose=p.loose and (not timed or not p.telemetry_eligible) then return elf_arcade_private.jigsaw_table_state(p)||case when timed then jsonb_build_object('telemetry_enabled',false,'active_ms',0,'active_ms_accepted',0,'save_id_acknowledged',true) else '{}'::jsonb end;end if;
  return elf_arcade_private.jigsaw_table_state(p,'conflict')||case when timed then jsonb_build_object('telemetry_enabled',p.telemetry_eligible,'active_ms',p.active_ms,'active_ms_accepted',0,'save_id_acknowledged',false) else '{}'::jsonb end;
 end if;
 if not (pl @> p.placed) then raise exception 'Previously snapped Jigsaw pieces cannot be removed';end if;
 enabled:=p.telemetry_eligible and timed;
 -- No sample may contain untimed saves, a prelaunch interval, forged time,
 -- or arbitrarily many IDs. Disable measurement, not the puzzle, on failure.
 if enabled and (p.attempt_active_ms+p_active_ms_delta>elf_arcade_private.active_ms_between(r.id,r.started_at,ts)::bigint+1000
 or (select count(*) from elf_arcade_private.jigsaw_telemetry_acks where generation=p_generation)>=20000) then enabled:=false;end if;
 if enabled then ack:=p_active_ms_delta;
 else
  if p.telemetry_eligible then delete from elf_arcade_private.jigsaw_telemetry_acks where generation=p_generation;end if;
 end if;
 if pl=p.placed and p_loose=p.loose and ack=0 and enabled=p.telemetry_eligible then
  if enabled then insert into elf_arcade_private.jigsaw_telemetry_acks(generation,save_id,accepted_delta) values(p_generation,p_save_id,0);end if;
  return elf_arcade_private.jigsaw_table_state(p)||case when timed then jsonb_build_object('telemetry_enabled',enabled,'active_ms',p.active_ms,'active_ms_accepted',0,'save_id_acknowledged',true) else '{}'::jsonb end;
 end if;
 update elf_arcade_private.jigsaw_table_progress set placed=pl,loose=p_loose,revision=revision+1,updated_at=ts,
 telemetry_eligible=enabled,active_ms=case when enabled then active_ms+ack else 0 end,
 attempt_active_ms=case when enabled then attempt_active_ms+ack else 0 end
 where generation=p_generation returning * into p;
 if enabled then insert into elf_arcade_private.jigsaw_telemetry_acks(generation,save_id,accepted_delta) values(p_generation,p_save_id,ack);end if;
 update elf_arcade_private.attempts set challenge=challenge||jsonb_build_object('placed',p.placed,'loose',p.loose,'revision',p.revision) where id=r.id returning * into r;
 if jsonb_array_length(p.placed)=p.grid*p.grid then
  points:=elf_arcade_private.jigsaw_points(p.grid);
  -- Completion and sample are committed with the same authoritative receipt;
  -- no partial, duplicate, scrapped or pre-launch puzzle is a sample.
  if enabled and p.active_ms>0 and elf_arcade_private.jigsaw_telemetry_enabled(ts) then
   insert into elf_arcade_private.jigsaw_telemetry_samples(generation,piece_count,active_ms,completed_at) values(p_generation,p.grid*p.grid,p.active_ms,ts);
  end if;
  if timed then
   update elf_arcade_private.attempts set challenge=challenge||jsonb_build_object('telemetry_eligible',enabled,'telemetry_active_ms',p.active_ms,'telemetry_final_save_id',p_save_id,'telemetry_final_delta',ack) where id=r.id returning * into r;
  end if;
  delete from elf_arcade_private.jigsaw_telemetry_acks where generation=p_generation;
  r:=elf_arcade_private.complete_ranked(r,points,p.placed,ts,true);
  update elf_arcade_private.jigsaw_table_progress set completed_attempt=r.id where generation=p_generation returning * into p;
  return elf_arcade_private.jigsaw_table_state(p,'finished')||jsonb_build_object('result',elf_arcade_private.finish_receipt(r))||case when timed then jsonb_build_object('telemetry_enabled',enabled,'active_ms',p.active_ms,'active_ms_accepted',ack,'save_id_acknowledged',true) else '{}'::jsonb end;
 end if;
 return elf_arcade_private.jigsaw_table_state(p)||case when timed then jsonb_build_object('telemetry_enabled',enabled,'active_ms',p.active_ms,'active_ms_accepted',ack,'save_id_acknowledged',true) else '{}'::jsonb end;
end $$;


-- Keep the previous signature and behaviour, with telemetry opt-in by the new
-- clearly named API, rather than an ambiguous PostgREST overload.
create or replace function public.elf_jigsaw_save(p_attempt_id uuid,p_generation uuid,p_revision int,p_placed jsonb,p_loose jsonb)
returns jsonb language sql volatile security definer set search_path='' as $$
 select elf_arcade_private.jigsaw_save_with_telemetry(p_attempt_id,p_generation,p_revision,p_placed,p_loose,null,null)
$$;
create function public.elf_jigsaw_save_timed(p_attempt_id uuid,p_generation uuid,p_revision int,p_placed jsonb,p_loose jsonb,p_active_ms_delta int,p_save_id uuid)
returns jsonb language plpgsql volatile security definer set search_path='' as $$
begin
 if p_save_id is null or p_active_ms_delta is null then raise exception 'Invalid Jigsaw telemetry input';end if;
 return elf_arcade_private.jigsaw_save_with_telemetry(p_attempt_id,p_generation,p_revision,p_placed,p_loose,p_active_ms_delta,p_save_id);
end $$;
-- Owner/operator-only aggregate: no player, generation or individual times.
create function elf_arcade_private.jigsaw_duration_summary() returns table(piece_count int,completed_samples bigint,median_active_ms bigint)
language sql stable security definer set search_path='' as $$
 select s.piece_count,count(*)::bigint,round(percentile_cont(.5) within group(order by s.active_ms))::bigint
 from elf_arcade_private.jigsaw_telemetry_samples s
 where s.completed_at>='2027-01-01T00:00:00Z'::timestamptz
 group by s.piece_count order by s.piece_count
$$;
revoke all on function elf_arcade_private.jigsaw_telemetry_enabled(timestamptz),elf_arcade_private.jigsaw_save_with_telemetry(uuid,uuid,int,jsonb,jsonb,int,uuid),elf_arcade_private.jigsaw_duration_summary() from public,anon,authenticated,service_role;
revoke all on function public.elf_jigsaw_save_timed(uuid,uuid,int,jsonb,jsonb,int,uuid) from public,anon,service_role;
grant execute on function public.elf_jigsaw_save_timed(uuid,uuid,int,jsonb,jsonb,int,uuid) to authenticated;
commit;
