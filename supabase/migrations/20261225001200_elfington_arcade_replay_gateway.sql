-- Versioned deterministic replay gateway for CPU-bounded trusted server verification.
-- Disabled until a real native fixed-step adapter and deployed verifier pass integration tests.
begin;
alter table elf_arcade_private.attempts add column last_verify_at timestamptz;
update elf_arcade_private.games set validator='christmas-dash-replay-v1',ranked_enabled=false,score_unit='points',ranking='desc',min_ms=10000,reason='Free play while deterministic server replay is being integrated.' where id='christmas-dash';
create or replace function elf_arcade_private.challenge(v text) returns jsonb language plpgsql volatile set search_path='' as $$
begin
 case v when 'mahjong-v1' then return elf_arcade_private.mahjong_challenge();
 when 'star-battle-v1' then return elf_arcade_private.star_challenge();
 when 'potion-sort-v1' then return elf_arcade_private.potion_challenge();
 when 'ice-links-v1' then return elf_arcade_private.ice_challenge();
 when 'arrow-escape-v1' then return elf_arcade_private.arrow_challenge();
 when 'shift-maze-v1' then return elf_arcade_private.maze_challenge();
 when 'christmas-dash-replay-v1' then return jsonb_build_object('version','christmas-dash-replay-v1','seed',floor(random()*4294967296)::bigint,'tick_hz',60,'max_ticks',7200);
 else raise exception 'Ranked validation unavailable';end case;
end $$;
-- Bound every accepted value before parsing; malformed input cannot cause an unlimited replay loop.
create or replace function public.elf_arcade_catalog() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare a uuid:=elf_arcade_private.actor();w text:=elf_arcade_private.weekly_game(now());o boolean:=elf_arcade_private.is_open();begin
 return jsonb_build_object('open',o,'opens_at','2027-01-01T00:00:00Z','server_now',now(),'wallet',elf_arcade_private.balance(a),'daily_caps',jsonb_build_object('tickets',10,'snowballs',10),'weekly',case when o and w is not null then jsonb_build_object('game_id',w,'week_start',elf_arcade_private.uk_week(now()),'reward_kind','snowball','daily_cap',10) else null end,
 'games',(select jsonb_agg(jsonb_build_object('id',id,'label',label,'ranked',elf_arcade_private.game_ranked(g),'reason',case when not elf_arcade_private.game_ranked(g) then reason else null end,'mode',case when elf_arcade_private.game_ranked(g) then 'ranked' else 'practice' end,'score_unit',case when elf_arcade_private.game_ranked(g) then score_unit else null end,'ranking',case when elf_arcade_private.game_ranked(g) then ranking else null end,'ticket_cap',10,'reward_per_clear',reward) order by label) from elf_arcade_private.games g where active));
end $$;
create or replace function elf_arcade_private.finish_receipt(r elf_arcade_private.attempts) returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('attempt_id',r.id,'status',r.status,'score',r.score,'reward_kind',rec.kind,
 'tickets_awarded',case when rec.kind='ticket' then rec.amount else 0 end,
 'snowballs_awarded',case when rec.kind='snowball' then rec.amount else 0 end,
 'personal_best',(select case when g.ranking='desc' then max(score) else min(score) end from elf_arcade_private.attempts where player_id=r.player_id and game_id=r.game_id and status='finished'))
 ||elf_arcade_private.balance(r.player_id)
 from elf_arcade_private.receipts rec join elf_arcade_private.games g on g.id=r.game_id where rec.attempt_id=r.id
$$;create or replace function elf_arcade_private.action_result(r elf_arcade_private.attempts,ack int default null) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare st elf_arcade_private.action_state;pub jsonb;begin
 select * into st from elf_arcade_private.action_state where attempt_id=r.id;
 if found then
  pub:=case r.validator when 'fleet-v1' then elf_arcade_private.fleet_public(st.secret) when 'word-tiles-v1' then elf_arcade_private.word_public(st.secret) when 'word-salad-v1' then elf_arcade_private.salad_public(st.secret) when 'fourfold-v1' then elf_arcade_private.fourfold_public(st.secret) when 'festive-blocks-v1' then st.secret else null end;
 end if;
 return jsonb_build_object('attempt_id',r.id,'game_id',r.game_id,'status',r.status,'reward_kind',r.reward_kind,'state',pub,'seq',coalesce(st.seq,0),'ack_seq',ack,
 'challenge',case when st.seq is null or st.seq=0 then r.challenge else null end,
 'result',case when r.status='finished' then elf_arcade_private.finish_receipt(r) else null end)
 ||elf_arcade_private.balance(r.player_id);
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
 if r.validator='christmas-dash-replay-v1' then raise exception 'Use the verified replay service';end if;
 if r.validator in ('fleet-v1','word-tiles-v1','word-salad-v1','fourfold-v1','festive-blocks-v1') then raise exception 'Use authoritative game actions';end if;
 elapsed:=floor(extract(epoch from (ts-r.started_at))*1000)::int;
 if not found or not elf_admin_private.elfington_ammo_enabled() then raise exception 'Ranked game unavailable';end if;
 if elapsed<g.min_ms or not elf_arcade_private.validate(r.validator,r.challenge,p_trace) then
  update elf_arcade_private.attempts set failures=failures+1,status=case when failures>=7 then 'invalid' else 'active' end where id=r.id returning * into r;
  return jsonb_build_object('attempt_id',r.id,'status','invalid_trace','retryable',r.status='active','reason','Invalid or incomplete play trace.');
 end if;
 r:=elf_arcade_private.complete_ranked(r,case when r.validator='shift-maze-v1' then jsonb_array_length(p_trace) else elapsed end,p_trace,ts,true);
 return elf_arcade_private.finish_receipt(r);
end $$;
-- Public auth-checked prepare can only expose the player's own stored seed and wall-clock budget.
-- A bounded counter and cooldown limit expensive verifier attempts, including malformed inputs.
create function public.elf_arcade_prepare_replay(p_attempt_id uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_arcade_private.actor();r elf_arcade_private.attempts;ts timestamptz;g elf_arcade_private.games;
begin
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 select * into r from elf_arcade_private.attempts where id=p_attempt_id and player_id=a for update;
 if not found or r.validator<>'christmas-dash-replay-v1' then raise exception 'Attempt unavailable' using errcode='42501';end if;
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
create function public.elf_arcade_commit_replay(p_attempt_id uuid,p_actor uuid,p_session uuid,p_trace jsonb,p_score int,p_ticks int)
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
 if not found or r.validator<>'christmas-dash-replay-v1' then raise exception 'Attempt unavailable' using errcode='42501';end if;
 if r.status='finished' then return elf_arcade_private.finish_receipt(r);end if;
 if r.status<>'active' then return jsonb_build_object('attempt_id',r.id,'status',r.status);end if;
 ts:=clock_timestamp();elapsed:=floor(extract(epoch from(ts-r.started_at))*1000)::int;
 if ts>=r.expires_at or not elf_arcade_private.is_open() then update elf_arcade_private.attempts set status='expired' where id=r.id;return jsonb_build_object('status','expired');end if;
 select * into g from elf_arcade_private.games where id=r.game_id and validator=r.validator and elf_arcade_private.game_ranked(games);
 if not found or r.last_verify_at is null or r.last_verify_at<ts-interval '2 minutes' then raise exception 'Verification unavailable';end if;
 if p_score is null or p_score not between 0 and 100000 or p_ticks is null or p_ticks not between 1 and 7200
  or p_ticks*1000.0/60>elapsed+250 or p_trace is null or jsonb_typeof(p_trace) is distinct from 'object' or octet_length(p_trace::text)>65536
  or not elf_arcade_private.valid_int(p_trace->'ticks',1,7200) or (p_trace->>'ticks')::int<>p_ticks
  or jsonb_typeof(p_trace->'actions') is distinct from 'array' then raise exception 'Invalid verified replay';end if;
 if jsonb_array_length(p_trace->'actions')>900 then raise exception 'Replay exceeds the action limit';end if;
 r:=elf_arcade_private.complete_ranked(r,p_score,jsonb_build_object('verifier',r.validator,'ticks',p_ticks,'trace',p_trace,'digest',encode(sha256(convert_to(p_trace::text,'UTF8')),'hex')),ts,p_score>=500 and p_ticks>=600 and elapsed>=g.min_ms);
 return elf_arcade_private.finish_receipt(r);
end $$;
revoke all on all functions in schema elf_arcade_private from public,anon,authenticated,service_role;
revoke all on function public.elf_arcade_prepare_replay(uuid),public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int) from public,anon,authenticated,service_role;
grant execute on function public.elf_arcade_prepare_replay(uuid) to authenticated;
grant execute on function public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int) to service_role;
commit;
