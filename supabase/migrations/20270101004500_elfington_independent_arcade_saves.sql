-- Independent saved progress per cabinet; still only one running Arcade lease per player.
begin;

create unique index arcade_one_active_per_game on elf_arcade_private.attempts(player_id,game_id) where status='active';
drop index elf_arcade_private.arcade_one_active;

-- All callers hold the player advisory transaction lock. A recently touched
-- segment on another cabinet is never silently taken over. Stale abandoned
-- segments are closed at their last legitimate heartbeat, retaining the save.
create function elf_arcade_private.ensure_one_running_game(p_actor uuid,p_game text,p_now timestamptz)
returns void language plpgsql security definer set search_path='' as $$
begin
 if exists(select 1 from elf_arcade_private.run_segments t join elf_arcade_private.attempts r on r.id=t.attempt_id
   where r.player_id=p_actor and r.game_id<>p_game and r.status='active' and t.ended_at is null and t.touched_at+interval '8 seconds'>p_now)
 then raise exception 'Another Arcade game is open on another screen. Save and close it first.';end if;
 update elf_arcade_private.run_saves s set parked=true
 where exists(select 1 from elf_arcade_private.run_segments t join elf_arcade_private.attempts r on r.id=t.attempt_id
   where r.id=s.attempt_id and r.player_id=p_actor and r.game_id<>p_game and r.status='active' and t.ended_at is null);
 update elf_arcade_private.run_segments t set ended_at=least(p_now,t.touched_at+interval '3 seconds')
 from elf_arcade_private.attempts r where r.id=t.attempt_id and r.player_id=p_actor and r.game_id<>p_game and r.status='active' and t.ended_at is null;
end $$;
revoke all on function elf_arcade_private.ensure_one_running_game(uuid,text,timestamptz) from public,anon,authenticated,service_role;

-- Preserve the exact current reward/start implementations, changing only
-- the per-game active-attempt predicate and cross-cabinet lease check.
do $patch$
declare src text; old text; new text; spec record;
begin
 for spec in select * from (values
 ('public.elf_arcade_start_level(text,uuid,bigint)',
  $o$if exists(select 1 from elf_arcade_private.attempts where player_id=a and status='active') then raise exception 'A ranked game is already in progress';end if;$o$,
  $n$if exists(select 1 from elf_arcade_private.attempts where player_id=a and game_id=p_game_id and status='active') then raise exception 'This game already has a saved run';end if;
  perform elf_arcade_private.ensure_one_running_game(a,p_game_id,ts);
  if exists(select 1 from elf_arcade_private.attempts q where q.player_id=a and q.game_id<>p_game_id and q.status='active' and not elf_arcade_private.jigsaw_is_table(q) and not exists(select 1 from elf_arcade_private.run_saves s where s.attempt_id=q.id)) then raise exception 'Another game is still opening. Save or close that game first.';end if;$n$),
 ('public.elf_arcade_start_level(text,uuid,bigint)',
  $o$where player_id=a and started_at>ts-interval '10 seconds'$o$,
  $n$where player_id=a and game_id=p_game_id and started_at>ts-interval '10 seconds'$n$),
 ('public.elf_jigsaw_begin(text,integer,uuid,boolean)',
  $o$if exists(select 1 from elf_arcade_private.attempts q where q.player_id=a and q.status='active' and not elf_arcade_private.jigsaw_is_table(q)) then raise exception 'A ranked game is already in progress';end if;$o$,
  $n$perform elf_arcade_private.ensure_one_running_game(a,'jigsaw',ts);if exists(select 1 from elf_arcade_private.attempts q where q.player_id=a and q.status='active' and q.game_id<>'jigsaw' and not exists(select 1 from elf_arcade_private.run_saves s where s.attempt_id=q.id)) then raise exception 'Another game is still opening. Save or close that game first.';end if;$n$),
 ('public.elf_arcade_run_open(uuid,uuid)',
  $o$if r.status<>'active' then return elf_arcade_private.run_view(r,s);end if;$o$,
  $n$if r.status<>'active' then return elf_arcade_private.run_view(r,s);end if;perform elf_arcade_private.ensure_one_running_game(a,r.game_id,ts);$n$),
 ('public.elf_arcade_run_save(uuid,uuid,bigint,uuid,jsonb,boolean,boolean)',
  $o$if s.revision<>p_revision or s.parked then return elf_arcade_private.run_view(r,s)||jsonb_build_object('conflict',true);end if;$o$,
  $n$if s.revision<>p_revision or s.parked then return elf_arcade_private.run_view(r,s)||jsonb_build_object('conflict',true);end if;perform elf_arcade_private.ensure_one_running_game(a,r.game_id,ts);$n$)
 ) as p(signature,needle,replacement) loop
  src:=pg_get_functiondef(spec.signature::regprocedure);
  if length(src)-length(replace(src,spec.needle,''))<>length(spec.needle) then raise exception 'Independent save prerequisite mismatch: %',spec.signature;end if;
  execute replace(src,spec.needle,spec.replacement);
 end loop;
end $patch$;

-- Only that player's requested cabinet may be discovered. Prefer an
-- unfinished acknowledgement before a later save of the same cabinet.
-- Keep no-argument legacy RPC unchanged for older installed versions.
create function public.elf_arcade_saved_run(p_game_id text) returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_arcade_private.actor();r elf_arcade_private.attempts;s elf_arcade_private.run_saves;
begin
 perform elf_arcade_private.run_session(a);
 if p_game_id is null or not exists(select 1 from elf_arcade_private.games where id=p_game_id) then return null;end if;
 select a0.* into r from elf_arcade_private.attempts a0 join elf_arcade_private.run_saves s0 on s0.attempt_id=a0.id
 where a0.player_id=a and a0.game_id=p_game_id and (a0.status='active' or (a0.status='finished' and s0.end_requested and not s0.acknowledged))
 order by (a0.status='finished') desc,a0.started_at desc limit 1;
 if not found then return null;end if;
 select * into s from elf_arcade_private.run_saves where attempt_id=r.id;
 return elf_arcade_private.run_view(r,s);
end $$;
revoke all on function public.elf_arcade_saved_run(text) from public,anon,service_role;
grant execute on function public.elf_arcade_saved_run(text) to authenticated;

-- Jigsaw has its own one-picture lifetime and completion-only score. It
-- must not manufacture telemetry while another cabinet is actively running.
do $jigsaw$
declare src text;needle text:='select * into p from elf_arcade_private.jigsaw_table_progress where player_id=a and generation=p_generation for update;';
begin
 src:=pg_get_functiondef('elf_arcade_private.jigsaw_save_with_telemetry(uuid,uuid,integer,jsonb,jsonb,integer,uuid)'::regprocedure);
 if length(src)-length(replace(src,needle,''))<>length(needle) then raise exception 'Independent Jigsaw prerequisite mismatch';end if;
 execute replace(src,needle,'perform elf_arcade_private.ensure_one_running_game(a,''jigsaw'',ts);'||needle);
end $jigsaw$;
commit;
