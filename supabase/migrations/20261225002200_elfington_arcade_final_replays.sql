begin;
update elf_arcade_private.games set validator='village-hunt-replay-v1',ranked_enabled=false,score_unit='points',ranking='desc',min_ms=1000,reason='Awaiting native village replay integration.' where id='christmas-village-hunt';
update elf_arcade_private.games set validator='sweets-replay-v1',ranked_enabled=false,score_unit='points',ranking='desc',min_ms=6000,reason='Awaiting native match-three replay integration.' where id='snowy-sweets';
update elf_arcade_private.games set validator='workshop-watch-replay-v1',ranked_enabled=false,score_unit='points',ranking='desc',min_ms=1000,reason='Awaiting native tower-defence replay integration.' where id='workshop-watch';
create or replace function elf_arcade_private.fixed_replay_challenge(v text,n integer,hz int) returns jsonb language sql volatile set search_path='' as $$
 select jsonb_build_object('version',v,'seed',floor(random()*4294967296)::bigint,'max_ticks',n,'tick_hz',hz)
$$;
create or replace function elf_arcade_private.challenge(v text) returns jsonb language plpgsql volatile set search_path='' as $$
begin
 case v when 'mahjong-v1' then return elf_arcade_private.mahjong_challenge();
 when 'star-battle-v1' then return elf_arcade_private.star_challenge();
 when 'potion-sort-v1' then return elf_arcade_private.potion_challenge();
 when 'ice-links-v1' then return elf_arcade_private.ice_challenge();
 when 'arrow-escape-v1' then return elf_arcade_private.arrow_challenge();
 when 'shift-maze-v1' then return elf_arcade_private.maze_challenge();
 when 'jigsaw-v1' then return elf_arcade_private.jigsaw_challenge();
 when 'christmas-dash-replay-v1' then return jsonb_build_object('version','christmas-dash-replay-v1','seed',floor(random()*4294967296)::bigint,'tick_hz',60,'max_ticks',7200);
 when 'cookie-co-replay-v1' then return jsonb_build_object('version','cookie-co-replay-v1','seed',floor(random()*4294967296)::bigint,'duration_ms',180000);
 when 'chimney-replay-v1' then return jsonb_build_object('version','chimney-replay-v1','seed',floor(random()*4294967296)::bigint,'tick_hz',60,'max_ticks',7200);
 when 'stack-replay-v1' then return jsonb_build_object('version','stack-replay-v1','seed',floor(random()*4294967296)::bigint,'tick_hz',60,'max_ticks',7200);
 when 'sorting-shift-replay-v1' then return jsonb_build_object('version','sorting-shift-replay-v1','seed',floor(random()*4294967296)::bigint,'tick_hz',60,'max_ticks',7200);
 when 'knockdown-replay-v1' then return jsonb_build_object('version','knockdown-replay-v1','seed',floor(random()*4294967296)::bigint,'max_ticks',1500,'max_rounds',3);
 when 'bubble-replay-v1' then return jsonb_build_object('version','bubble-replay-v1','seed',floor(random()*4294967296)::bigint,'max_ticks',9600,'tick_hz',60);
 when 'block-breaker-replay-v1' then return elf_arcade_private.fixed_replay_challenge('block-breaker-replay-v1',9600,60);
 when 'invaders-replay-v1' then return elf_arcade_private.fixed_replay_challenge('invaders-replay-v1',9600,60);
 when 'snow-shoveller-replay-v1' then return elf_arcade_private.fixed_replay_challenge('snow-shoveller-replay-v1',3600,20);
 when 'crossing-replay-v1' then return elf_arcade_private.fixed_replay_challenge('crossing-replay-v1',9600,60);
 when 'ski-replay-v1' then return elf_arcade_private.fixed_replay_challenge('ski-replay-v1',9600,60);
 when 'village-hunt-replay-v1' then return elf_arcade_private.fixed_replay_challenge('village-hunt-replay-v1',6000,25);
 when 'sweets-replay-v1' then return jsonb_build_object('version','sweets-replay-v1','seed',floor(random()*4294967296)::bigint,'max_moves',24);
 when 'workshop-watch-replay-v1' then return elf_arcade_private.fixed_replay_challenge('workshop-watch-replay-v1',18000,20);
 else raise exception 'Ranked validation unavailable';end case;
end $$;
create or replace function public.elf_arcade_finish(p_attempt_id uuid,p_trace jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_arcade_private.actor();r elf_arcade_private.attempts;g elf_arcade_private.games;ts timestamptz;d date;elapsed int;n int;pending int;
begin
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 select * into r from elf_arcade_private.attempts where id=p_attempt_id and player_id=a for update;
 if not found then raise exception 'Attempt unavailable' using errcode='42501';end if;
 -- Retry exact request after a lost response; another trace never changes score or pays twice.
 if r.status='finished' then return elf_arcade_private.finish_receipt(r);end if;
 if r.status<>'active' then return jsonb_build_object('attempt_id',r.id,'status',r.status);end if;
 ts:=clock_timestamp();d:=(ts at time zone 'Europe/London')::date;
 if ts>=r.expires_at or not elf_arcade_private.is_open() then
  update elf_arcade_private.attempts set status='expired' where id=r.id;
  return jsonb_build_object('attempt_id',r.id,'status','expired');
 end if;
 select * into g from elf_arcade_private.games where id=r.game_id and elf_arcade_private.game_ranked(games) and validator=r.validator;
 if r.validator in ('christmas-dash-replay-v1','cookie-co-replay-v1','chimney-replay-v1','stack-replay-v1','sorting-shift-replay-v1','knockdown-replay-v1','bubble-replay-v1','block-breaker-replay-v1','invaders-replay-v1','snow-shoveller-replay-v1','crossing-replay-v1','ski-replay-v1','village-hunt-replay-v1','sweets-replay-v1','workshop-watch-replay-v1') then raise exception 'Use the verified replay service';end if;
 if r.validator in ('fleet-v1','word-tiles-v1','word-salad-v1','fourfold-v1','festive-blocks-v1','letter-sort-v1') then raise exception 'Use authoritative game actions';end if;
 elapsed:=floor(extract(epoch from (ts-r.started_at))*1000)::int;
 if not found or not elf_admin_private.elfington_ammo_enabled() then raise exception 'Ranked game unavailable';end if;
 if elapsed<g.min_ms or not elf_arcade_private.validate(r.validator,r.challenge,p_trace) then
  update elf_arcade_private.attempts set failures=failures+1,status=case when failures>=7 then 'invalid' else 'active' end where id=r.id returning * into r;
  return jsonb_build_object('attempt_id',r.id,'status','invalid_trace','retryable',r.status='active','reason','Invalid or incomplete play trace.');
 end if;
 r:=elf_arcade_private.complete_ranked(r,case when r.validator='shift-maze-v1' then jsonb_array_length(p_trace) else elapsed end,p_trace,ts,true);
 return elf_arcade_private.finish_receipt(r);
end $$;
create or replace function public.elf_arcade_prepare_replay(p_attempt_id uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_arcade_private.actor();r elf_arcade_private.attempts;ts timestamptz;g elf_arcade_private.games;
begin
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 select * into r from elf_arcade_private.attempts where id=p_attempt_id and player_id=a for update;
 if not found or r.validator not in ('christmas-dash-replay-v1','cookie-co-replay-v1','chimney-replay-v1','stack-replay-v1','sorting-shift-replay-v1','knockdown-replay-v1','bubble-replay-v1','block-breaker-replay-v1','invaders-replay-v1','snow-shoveller-replay-v1','crossing-replay-v1','ski-replay-v1','village-hunt-replay-v1','sweets-replay-v1','workshop-watch-replay-v1') then raise exception 'Attempt unavailable' using errcode='42501';end if;
 if r.status='finished' then return jsonb_build_object('status','finished','result',elf_arcade_private.finish_receipt(r));end if;
 if r.status<>'active' then return jsonb_build_object('status',r.status);end if;
 ts:=clock_timestamp();
 if r.expires_at<=ts or not elf_arcade_private.is_open() then update elf_arcade_private.attempts set status='expired' where id=r.id;return jsonb_build_object('status','expired');end if;
 select * into g from elf_arcade_private.games where id=r.game_id and validator=r.validator and elf_arcade_private.game_ranked(games);
 if not found then raise exception 'Ranked replay unavailable';end if;
 if r.failures>=8 then return jsonb_build_object('status','verification_limit');end if;
 if r.last_verify_at>ts-interval '1 second' then raise exception 'Wait before retrying verification';end if;
 update elf_arcade_private.attempts set last_verify_at=ts,failures=failures+1 where id=r.id;
 return jsonb_build_object('status','active','attempt_id',r.id,'actor_id',a,'session_id',auth.jwt()->>'session_id','challenge',r.challenge,'elapsed_ms',floor(extract(epoch from (ts-r.started_at))*1000)::int);
end $$;
-- The Edge verifier alone calls this service-role-only RPC after computing a score with pinned engine.
-- It must not be granted to a browser/user role. Re-check actor session, existing PIN guard and moderation.
create or replace function public.elf_arcade_commit_replay(p_attempt_id uuid,p_actor uuid,p_session uuid,p_trace jsonb,p_score int,p_ticks int)
 returns jsonb language plpgsql security definer set search_path='' as $$
declare r elf_arcade_private.attempts;g elf_arcade_private.games;ts timestamptz;elapsed int;
begin
 if p_actor is null or p_session is null or not exists(select 1 from auth.sessions where id=p_session and user_id=p_actor and (not_after is null or not_after>now()))
 or exists(select 1 from auth.users where id=p_actor and raw_app_meta_data->>'elf_force_password_change'='true')
 or elf_admin_private.moderation_state(p_actor)->>'status'<>'active' then raise exception 'Competitor session unavailable' using errcode='42501';end if;
 if exists(select 1 from public.elf_family_pins where player_id=p_actor) or exists(select 1 from public.elf_family_members where parent_id=p_actor or child_id=p_actor) then
  if not exists(select 1 from public.elf_family_play_sessions p join public.elf_family_devices d on d.token_hash=p.device_hash where p.session_id=p_session and p.player_id=p_actor and d.expires_at>now()) then raise exception 'Unlock your competitor profile first' using errcode='42501';end if;
 end if;
 perform pg_advisory_xact_lock(hashtextextended(p_actor::text,715));
 select * into r from elf_arcade_private.attempts where id=p_attempt_id and player_id=p_actor for update;
 if not found or r.validator not in ('christmas-dash-replay-v1','cookie-co-replay-v1','chimney-replay-v1','stack-replay-v1','sorting-shift-replay-v1','knockdown-replay-v1','bubble-replay-v1','block-breaker-replay-v1','invaders-replay-v1','snow-shoveller-replay-v1','crossing-replay-v1','ski-replay-v1','village-hunt-replay-v1','sweets-replay-v1','workshop-watch-replay-v1') then raise exception 'Attempt unavailable' using errcode='42501';end if;
 if r.status='finished' then return elf_arcade_private.finish_receipt(r);end if;
 if r.status<>'active' then return jsonb_build_object('attempt_id',r.id,'status',r.status);end if;
 ts:=clock_timestamp();elapsed:=floor(extract(epoch from(ts-r.started_at))*1000)::int;
 if ts>=r.expires_at or not elf_arcade_private.is_open() then update elf_arcade_private.attempts set status='expired' where id=r.id;return jsonb_build_object('status','expired');end if;
 select * into g from elf_arcade_private.games where id=r.game_id and validator=r.validator and elf_arcade_private.game_ranked(games);
 if not found or r.last_verify_at is null or r.last_verify_at<ts-interval '2 minutes' then raise exception 'Verification unavailable';end if;
 if p_score is null or p_ticks is null or p_trace is null or jsonb_typeof(p_trace) is distinct from 'object' then raise exception 'Invalid verified replay';end if;
 if r.validator='christmas-dash-replay-v1' then
  if p_score not between 0 and 100000 or p_ticks not between 1 and 7200 or p_ticks*1000.0/60>elapsed+250 or octet_length(p_trace::text)>65536
  or not elf_arcade_private.valid_int(p_trace->'ticks',1,7200) or (p_trace->>'ticks')::int<>p_ticks or jsonb_typeof(p_trace->'actions') is distinct from 'array' then raise exception 'Invalid verified replay';end if;
  if jsonb_array_length(p_trace->'actions')>900 then raise exception 'Replay exceeds the action limit';end if;
  r:=elf_arcade_private.complete_ranked(r,p_score,jsonb_build_object('verifier',r.validator,'ticks',p_ticks,'trace',p_trace,'digest',encode(sha256(convert_to(p_trace::text,'UTF8')),'hex')),ts,p_score>=500 and p_ticks>=600 and elapsed>=g.min_ms);
 elsif r.validator='cookie-co-replay-v1' then
  if p_score not between 0 and 4500 or p_ticks<>180000 or elapsed+250<180000 or octet_length(p_trace::text)>262144 or p_trace->>'ticks' is distinct from '180000' or jsonb_typeof(p_trace->'orders') is distinct from 'array' then raise exception 'Invalid verified cookie replay';end if;
  if jsonb_array_length(p_trace->'orders')>45 then raise exception 'Replay exceeds order limit';end if;
  -- Keep a compact verified receipt/digest; avoid huge repeated brush payloads filling free-tier storage.
  r:=elf_arcade_private.complete_ranked(r,p_score,jsonb_build_object('verifier',r.validator,'ticks',p_ticks,'orders',jsonb_array_length(p_trace->'orders'),'digest',encode(sha256(convert_to(p_trace::text,'UTF8')),'hex')),ts,p_score>=140 and jsonb_array_length(p_trace->'orders')>=2);
 elsif r.validator='knockdown-replay-v1' then
  if p_score not between 0 and 1000000 or p_ticks not between 1 and 1500 or p_ticks*1000.0/60>elapsed+250 or octet_length(p_trace::text)>8192 or not elf_arcade_private.valid_int(p_trace->'ticks',1,1500) or (p_trace->>'ticks')::int<>p_ticks or jsonb_typeof(p_trace->'rounds') is distinct from 'array' or not elf_arcade_private.valid_int(p_trace->'objective',0,1000) then raise exception 'Invalid verified knockdown replay';end if;
  if jsonb_array_length(p_trace->'rounds') not between 1 and 3 then raise exception 'Replay exceeds round limit';end if;
  r:=elf_arcade_private.complete_ranked(r,p_score,jsonb_build_object('verifier',r.validator,'ticks',p_ticks,'rounds',jsonb_array_length(p_trace->'rounds'),'objective',p_trace->'objective','digest',encode(sha256(convert_to(p_trace::text,'UTF8')),'hex')),ts,p_score>=300 and (p_trace->>'objective')::int>=3);
 elsif r.validator='bubble-replay-v1' then
  if p_score not between 0 and 1000000 or p_ticks not between 1 and 9600 or p_ticks*1000.0/60>elapsed+250 or octet_length(p_trace::text)>32768 or not elf_arcade_private.valid_int(p_trace->'ticks',1,9600) or (p_trace->>'ticks')::int<>p_ticks or jsonb_typeof(p_trace->'actions') is distinct from 'array' or not elf_arcade_private.valid_int(p_trace->'objective',0,1000) then raise exception 'Invalid verified bubble replay';end if;
  if jsonb_array_length(p_trace->'actions')>400 then raise exception 'Replay exceeds cannon input limit';end if;
  r:=elf_arcade_private.complete_ranked(r,p_score,jsonb_build_object('verifier',r.validator,'ticks',p_ticks,'actions',jsonb_array_length(p_trace->'actions'),'objective',p_trace->'objective','digest',encode(sha256(convert_to(p_trace::text,'UTF8')),'hex')),ts,p_score>=300 and p_ticks>=120 and (p_trace->>'objective')::int>=1);
 elsif r.validator='workshop-watch-replay-v1' then
  if p_score not between 0 and 1000000 or p_ticks not between 1 and 18000 or p_ticks*1000.0/20>elapsed+500 or octet_length(p_trace::text)>65536
  or jsonb_typeof(p_trace->'ticks') is distinct from 'number' or (p_trace->>'ticks')!~'^[0-9]{1,5}
  if p_score not between 0 and 1000000 or p_ticks<>24 or elapsed<6000 or octet_length(p_trace::text)>4096 or jsonb_typeof(p_trace->'moves') is distinct from 'array' or p_trace->>'objective' is distinct from '24' then raise exception 'Invalid verified match-three replay';end if;
  if jsonb_array_length(p_trace->'moves')<>24 then raise exception 'Incomplete match-three replay';end if;
  r:=elf_arcade_private.complete_ranked(r,p_score,jsonb_build_object('verifier',r.validator,'ticks',p_ticks,'moves',24,'objective',24,'digest',encode(sha256(convert_to(p_trace::text,'UTF8')),'hex')),ts,true);
 elsif r.validator in ('block-breaker-replay-v1','invaders-replay-v1','snow-shoveller-replay-v1','crossing-replay-v1','ski-replay-v1','village-hunt-replay-v1') then
  if p_score not between 0 and (case when r.validator='snow-shoveller-replay-v1' then 11000 else 1000000 end)
  or p_ticks not between 1 and (case when r.validator='snow-shoveller-replay-v1' then 3600 when r.validator='village-hunt-replay-v1' then 6000 else 9600 end)
  or p_ticks*1000.0/(case when r.validator='snow-shoveller-replay-v1' then 20 when r.validator='village-hunt-replay-v1' then 25 else 60 end)>elapsed+250
  or octet_length(p_trace::text)>262144 or not elf_arcade_private.valid_int(p_trace->'ticks',1,9600) or (p_trace->>'ticks')::int<>p_ticks
  or jsonb_typeof(p_trace->'actions') is distinct from 'array'
  or jsonb_typeof(p_trace->'objective') is distinct from 'number' or (p_trace->>'objective')!~'^[0-9]{1,6}$' then raise exception 'Invalid verified arcade replay';end if;
  if jsonb_array_length(p_trace->'actions')>(case when r.validator='snow-shoveller-replay-v1' then p_ticks*2 when r.validator='village-hunt-replay-v1' then 7200 else p_ticks end) then raise exception 'Replay exceeds input limit';end if;
  r:=elf_arcade_private.complete_ranked(r,p_score,jsonb_build_object('verifier',r.validator,'ticks',p_ticks,'actions',jsonb_array_length(p_trace->'actions'),'objective',p_trace->'objective','digest',encode(sha256(convert_to(p_trace::text,'UTF8')),'hex')),ts,
  (case r.validator when 'block-breaker-replay-v1' then p_ticks>=120 and (p_trace->>'objective')::int>=5 and p_score>=500
  when 'invaders-replay-v1' then (p_trace->>'objective')::int>=5 and p_score>=100
  when 'snow-shoveller-replay-v1' then p_ticks>=40 and (p_trace->>'objective')::int>=1
  when 'crossing-replay-v1' then (p_trace->>'objective')::int>=8 and p_score>=10
  when 'ski-replay-v1' then (p_trace->>'objective')::int>=2 and p_score>=75 when 'village-hunt-replay-v1' then p_ticks>=25 and (p_trace->>'objective')::int>=1 else false end));
 else
  if p_score not between 0 and 1000000 or p_ticks not between 1 and 7200 or p_ticks*1000.0/60>elapsed+250 or octet_length(p_trace::text)>262144 or not elf_arcade_private.valid_int(p_trace->'ticks',1,7200) or (p_trace->>'ticks')::int<>p_ticks or jsonb_typeof(p_trace->'actions') is distinct from 'array' or not elf_arcade_private.valid_int(p_trace->'objective',0,1000) then raise exception 'Invalid verified physics replay';end if;
  if jsonb_array_length(p_trace->'actions')>(case when r.validator='sorting-shift-replay-v1' then 800 else p_ticks end) then raise exception 'Replay exceeds input limit';end if;
  -- The service-only verifier adds objective count calculated by the pinned engine, never supplied by the browser.
  r:=elf_arcade_private.complete_ranked(r,p_score,jsonb_build_object('verifier',r.validator,'ticks',p_ticks,'objective',p_trace->'objective','actions',jsonb_array_length(p_trace->'actions'),'digest',encode(sha256(convert_to(p_trace::text,'UTF8')),'hex')),ts,p_ticks>=600 and jsonb_array_length(p_trace->'actions')>=4 and (case when r.validator='chimney-replay-v1' then (p_trace->>'objective')::int>=2 and p_score>=500 when r.validator='sorting-shift-replay-v1' then (p_trace->>'objective')::int>=6 and p_score>=600 else (p_trace->>'objective')::int>=1 and p_score>=1500 end));
 end if;
 return elf_arcade_private.finish_receipt(r);
end $$;
revoke all on all functions in schema elf_arcade_private from public,anon,authenticated,service_role;
revoke all on function public.elf_arcade_prepare_replay(uuid),public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int) from public,anon,authenticated,service_role;
grant execute on function public.elf_arcade_prepare_replay(uuid) to authenticated;
grant execute on function public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int) to service_role;
commit; or (p_trace->>'ticks')::int<>p_ticks
  or jsonb_typeof(p_trace->'actions') is distinct from 'array' or jsonb_typeof(p_trace->'objective') is distinct from 'number' or (p_trace->>'objective')!~'^[0-9]{1,6}
  if p_score not between 0 and 1000000 or p_ticks<>24 or elapsed<6000 or octet_length(p_trace::text)>4096 or jsonb_typeof(p_trace->'moves') is distinct from 'array' or p_trace->>'objective' is distinct from '24' then raise exception 'Invalid verified match-three replay';end if;
  if jsonb_array_length(p_trace->'moves')<>24 then raise exception 'Incomplete match-three replay';end if;
  r:=elf_arcade_private.complete_ranked(r,p_score,jsonb_build_object('verifier',r.validator,'ticks',p_ticks,'moves',24,'objective',24,'digest',encode(sha256(convert_to(p_trace::text,'UTF8')),'hex')),ts,true);
 elsif r.validator in ('block-breaker-replay-v1','invaders-replay-v1','snow-shoveller-replay-v1','crossing-replay-v1','ski-replay-v1','village-hunt-replay-v1') then
  if p_score not between 0 and (case when r.validator='snow-shoveller-replay-v1' then 11000 else 1000000 end)
  or p_ticks not between 1 and (case when r.validator='snow-shoveller-replay-v1' then 3600 when r.validator='village-hunt-replay-v1' then 6000 else 9600 end)
  or p_ticks*1000.0/(case when r.validator='snow-shoveller-replay-v1' then 20 when r.validator='village-hunt-replay-v1' then 25 else 60 end)>elapsed+250
  or octet_length(p_trace::text)>262144 or not elf_arcade_private.valid_int(p_trace->'ticks',1,9600) or (p_trace->>'ticks')::int<>p_ticks
  or jsonb_typeof(p_trace->'actions') is distinct from 'array'
  or jsonb_typeof(p_trace->'objective') is distinct from 'number' or (p_trace->>'objective')!~'^[0-9]{1,6}$' then raise exception 'Invalid verified arcade replay';end if;
  if jsonb_array_length(p_trace->'actions')>(case when r.validator='snow-shoveller-replay-v1' then p_ticks*2 when r.validator='village-hunt-replay-v1' then 7200 else p_ticks end) then raise exception 'Replay exceeds input limit';end if;
  r:=elf_arcade_private.complete_ranked(r,p_score,jsonb_build_object('verifier',r.validator,'ticks',p_ticks,'actions',jsonb_array_length(p_trace->'actions'),'objective',p_trace->'objective','digest',encode(sha256(convert_to(p_trace::text,'UTF8')),'hex')),ts,
  (case r.validator when 'block-breaker-replay-v1' then p_ticks>=120 and (p_trace->>'objective')::int>=5 and p_score>=500
  when 'invaders-replay-v1' then (p_trace->>'objective')::int>=5 and p_score>=100
  when 'snow-shoveller-replay-v1' then p_ticks>=40 and (p_trace->>'objective')::int>=1
  when 'crossing-replay-v1' then (p_trace->>'objective')::int>=8 and p_score>=10
  when 'ski-replay-v1' then (p_trace->>'objective')::int>=2 and p_score>=75 when 'village-hunt-replay-v1' then p_ticks>=25 and (p_trace->>'objective')::int>=1 else false end));
 else
  if p_score not between 0 and 1000000 or p_ticks not between 1 and 7200 or p_ticks*1000.0/60>elapsed+250 or octet_length(p_trace::text)>262144 or not elf_arcade_private.valid_int(p_trace->'ticks',1,7200) or (p_trace->>'ticks')::int<>p_ticks or jsonb_typeof(p_trace->'actions') is distinct from 'array' or not elf_arcade_private.valid_int(p_trace->'objective',0,1000) then raise exception 'Invalid verified physics replay';end if;
  if jsonb_array_length(p_trace->'actions')>(case when r.validator='sorting-shift-replay-v1' then 800 else p_ticks end) then raise exception 'Replay exceeds input limit';end if;
  -- The service-only verifier adds objective count calculated by the pinned engine, never supplied by the browser.
  r:=elf_arcade_private.complete_ranked(r,p_score,jsonb_build_object('verifier',r.validator,'ticks',p_ticks,'objective',p_trace->'objective','actions',jsonb_array_length(p_trace->'actions'),'digest',encode(sha256(convert_to(p_trace::text,'UTF8')),'hex')),ts,p_ticks>=600 and jsonb_array_length(p_trace->'actions')>=4 and (case when r.validator='chimney-replay-v1' then (p_trace->>'objective')::int>=2 and p_score>=500 when r.validator='sorting-shift-replay-v1' then (p_trace->>'objective')::int>=6 and p_score>=600 else (p_trace->>'objective')::int>=1 and p_score>=1500 end));
 end if;
 return elf_arcade_private.finish_receipt(r);
end $$;
revoke all on all functions in schema elf_arcade_private from public,anon,authenticated,service_role;
revoke all on function public.elf_arcade_prepare_replay(uuid),public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int) from public,anon,authenticated,service_role;
grant execute on function public.elf_arcade_prepare_replay(uuid) to authenticated;
grant execute on function public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int) to service_role;
commit; then raise exception 'Invalid verified workshop replay';end if;
  if jsonb_array_length(p_trace->'actions')>512 then raise exception 'Replay exceeds tower input limit';end if;
  r:=elf_arcade_private.complete_ranked(r,p_score,jsonb_build_object('verifier',r.validator,'ticks',p_ticks,'actions',jsonb_array_length(p_trace->'actions'),'objective',p_trace->'objective','digest',encode(sha256(convert_to(p_trace::text,'UTF8')),'hex')),ts,p_ticks>=20 and (p_trace->>'objective')::int>=3);
 elsif r.validator='sweets-replay-v1' then
  if p_score not between 0 and 1000000 or p_ticks<>24 or elapsed<6000 or octet_length(p_trace::text)>4096 or jsonb_typeof(p_trace->'moves') is distinct from 'array' or p_trace->>'objective' is distinct from '24' then raise exception 'Invalid verified match-three replay';end if;
  if jsonb_array_length(p_trace->'moves')<>24 then raise exception 'Incomplete match-three replay';end if;
  r:=elf_arcade_private.complete_ranked(r,p_score,jsonb_build_object('verifier',r.validator,'ticks',p_ticks,'moves',24,'objective',24,'digest',encode(sha256(convert_to(p_trace::text,'UTF8')),'hex')),ts,true);
 elsif r.validator in ('block-breaker-replay-v1','invaders-replay-v1','snow-shoveller-replay-v1','crossing-replay-v1','ski-replay-v1','village-hunt-replay-v1') then
  if p_score not between 0 and (case when r.validator='snow-shoveller-replay-v1' then 11000 else 1000000 end)
  or p_ticks not between 1 and (case when r.validator='snow-shoveller-replay-v1' then 3600 when r.validator='village-hunt-replay-v1' then 6000 else 9600 end)
  or p_ticks*1000.0/(case when r.validator='snow-shoveller-replay-v1' then 20 when r.validator='village-hunt-replay-v1' then 25 else 60 end)>elapsed+250
  or octet_length(p_trace::text)>262144 or not elf_arcade_private.valid_int(p_trace->'ticks',1,9600) or (p_trace->>'ticks')::int<>p_ticks
  or jsonb_typeof(p_trace->'actions') is distinct from 'array'
  or jsonb_typeof(p_trace->'objective') is distinct from 'number' or (p_trace->>'objective')!~'^[0-9]{1,6}$' then raise exception 'Invalid verified arcade replay';end if;
  if jsonb_array_length(p_trace->'actions')>(case when r.validator='snow-shoveller-replay-v1' then p_ticks*2 when r.validator='village-hunt-replay-v1' then 7200 else p_ticks end) then raise exception 'Replay exceeds input limit';end if;
  r:=elf_arcade_private.complete_ranked(r,p_score,jsonb_build_object('verifier',r.validator,'ticks',p_ticks,'actions',jsonb_array_length(p_trace->'actions'),'objective',p_trace->'objective','digest',encode(sha256(convert_to(p_trace::text,'UTF8')),'hex')),ts,
  (case r.validator when 'block-breaker-replay-v1' then p_ticks>=120 and (p_trace->>'objective')::int>=5 and p_score>=500
  when 'invaders-replay-v1' then (p_trace->>'objective')::int>=5 and p_score>=100
  when 'snow-shoveller-replay-v1' then p_ticks>=40 and (p_trace->>'objective')::int>=1
  when 'crossing-replay-v1' then (p_trace->>'objective')::int>=8 and p_score>=10
  when 'ski-replay-v1' then (p_trace->>'objective')::int>=2 and p_score>=75 when 'village-hunt-replay-v1' then p_ticks>=25 and (p_trace->>'objective')::int>=1 else false end));
 else
  if p_score not between 0 and 1000000 or p_ticks not between 1 and 7200 or p_ticks*1000.0/60>elapsed+250 or octet_length(p_trace::text)>262144 or not elf_arcade_private.valid_int(p_trace->'ticks',1,7200) or (p_trace->>'ticks')::int<>p_ticks or jsonb_typeof(p_trace->'actions') is distinct from 'array' or not elf_arcade_private.valid_int(p_trace->'objective',0,1000) then raise exception 'Invalid verified physics replay';end if;
  if jsonb_array_length(p_trace->'actions')>(case when r.validator='sorting-shift-replay-v1' then 800 else p_ticks end) then raise exception 'Replay exceeds input limit';end if;
  -- The service-only verifier adds objective count calculated by the pinned engine, never supplied by the browser.
  r:=elf_arcade_private.complete_ranked(r,p_score,jsonb_build_object('verifier',r.validator,'ticks',p_ticks,'objective',p_trace->'objective','actions',jsonb_array_length(p_trace->'actions'),'digest',encode(sha256(convert_to(p_trace::text,'UTF8')),'hex')),ts,p_ticks>=600 and jsonb_array_length(p_trace->'actions')>=4 and (case when r.validator='chimney-replay-v1' then (p_trace->>'objective')::int>=2 and p_score>=500 when r.validator='sorting-shift-replay-v1' then (p_trace->>'objective')::int>=6 and p_score>=600 else (p_trace->>'objective')::int>=1 and p_score>=1500 end));
 end if;
 return elf_arcade_private.finish_receipt(r);
end $$;
revoke all on all functions in schema elf_arcade_private from public,anon,authenticated,service_role;
revoke all on function public.elf_arcade_prepare_replay(uuid),public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int) from public,anon,authenticated,service_role;
grant execute on function public.elf_arcade_prepare_replay(uuid) to authenticated;
grant execute on function public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int) to service_role;
commit;