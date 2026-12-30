-- Opt-in ranked run parking. Existing/historical attempts without a durable
-- save retain every old deadline, score validator and reward rule.
begin;
create table elf_arcade_private.run_saves(
 attempt_id uuid primary key references elf_arcade_private.attempts(id) on delete cascade,
 revision bigint not null default 0 check(revision>=0),
 checkpoint jsonb, save_id uuid,
 lease_id uuid, lease_session uuid,
 updated_at timestamptz not null default clock_timestamp(),
 checkpoint_at timestamptz,
 parked boolean not null default false,
 end_requested boolean not null default false,
 acknowledged boolean not null default false,
 check(checkpoint is null or (jsonb_typeof(checkpoint)='object' and checkpoint->>'version'='1' and octet_length(checkpoint::text)<=1800000))
);
create table elf_arcade_private.run_segments(
 id bigint generated always as identity primary key,
 attempt_id uuid not null references elf_arcade_private.run_saves(attempt_id) on delete cascade,
 started_at timestamptz not null,
 touched_at timestamptz not null,
 ended_at timestamptz,
 check(touched_at>=started_at and (ended_at is null or ended_at>=started_at))
);
create unique index arcade_run_open_segment on elf_arcade_private.run_segments(attempt_id) where ended_at is null;
create index arcade_run_segments_lookup on elf_arcade_private.run_segments(attempt_id,started_at);
alter table elf_arcade_private.run_saves enable row level security;
alter table elf_arcade_private.run_segments enable row level security;
revoke all on elf_arcade_private.run_saves,elf_arcade_private.run_segments from public,anon,authenticated,service_role;
revoke all on sequence elf_arcade_private.run_segments_id_seq from public,anon,authenticated,service_role;
-- The lease bounds time recorded by a vanished page, never accepts a client clock.
-- Historical/help-only runs use their exact original active-time calculation.
create or replace function elf_arcade_private.active_ms_between(p_attempt uuid,p_from timestamptz,p_until timestamptz) returns int
 language sql stable set search_path='' as $$
 with windows as (
  select greatest(p_from,s.started_at) lo,least(p_until,coalesce(s.ended_at,s.touched_at+interval '8 seconds')) hi
  from elf_arcade_private.run_segments s where s.attempt_id=p_attempt and not exists(select 1 from elf_arcade_private.attempts r where r.id=p_attempt and r.game_id in ('santa-letter-sort','north-pole-pizzeria'))
  union all
  select p_from,p_until where not exists(select 1 from elf_arcade_private.run_saves where attempt_id=p_attempt) or exists(select 1 from elf_arcade_private.attempts r where r.id=p_attempt and r.game_id in ('santa-letter-sort','north-pole-pizzeria'))
 ), clipped as (
 select greatest(interval '0',(hi-lo)-coalesce((select sum(greatest(interval '0',least(coalesce(q.resumed_at,hi),hi)-greatest(q.started_at,lo))) from elf_arcade_private.attempt_pauses q where q.attempt_id=p_attempt and q.started_at<hi and coalesce(q.resumed_at,hi)>lo),interval '0')) active
 from windows where hi>lo
 )
 select least(2147483647,greatest(0,floor(extract(epoch from coalesce(sum(active),interval '0'))*1000)))::int from clipped
$$;
create function elf_arcade_private.run_session(a uuid) returns uuid language plpgsql stable security definer set search_path='' as $$
declare sid uuid:=nullif(auth.jwt()->>'session_id','')::uuid;
begin
 if sid is null or not exists(select 1 from auth.sessions where id=sid and user_id=a and (not_after is null or not_after>now())) then raise exception 'Competitor session unavailable' using errcode='42501';end if;
 return sid;
end $$;
create function elf_arcade_private.run_view(r elf_arcade_private.attempts,s elf_arcade_private.run_saves) returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('attempt_id',r.id,'game_id',r.game_id,'request_id',r.request_id,
 'status',r.status,'revision',coalesce(s.revision,0),'checkpoint',s.checkpoint,'save_id',s.save_id,
 'parked',coalesce(s.parked,false),'end_requested',coalesce(s.end_requested,false),'checkpoint_saved_at',s.checkpoint_at,
 'ranked_level',r.challenge->'ranked_level','server_now',clock_timestamp(),
 'effective_elapsed_ms',elf_arcade_private.active_ms_between(r.id,r.started_at,coalesce(r.completed_at,clock_timestamp())),
 'result',case when r.status='finished' then elf_arcade_private.finish_receipt(r) end)
 ||case when r.game_id='santa-letter-sort' and r.status='active' then jsonb_build_object('state',elf_arcade_private.action_result(r)->'state','seq',elf_arcade_private.action_result(r)->'seq') else '{}'::jsonb end
$$;
-- No sensitive challenge or account information is returned to another actor.
create function public.elf_arcade_saved_run() returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_arcade_private.actor();r elf_arcade_private.attempts;s elf_arcade_private.run_saves;
begin
 perform elf_arcade_private.run_session(a);
 select a0.* into r from elf_arcade_private.attempts a0 join elf_arcade_private.run_saves s0 on s0.attempt_id=a0.id
 where a0.player_id=a and (a0.status='active' or (a0.status='finished' and s0.end_requested and not s0.acknowledged)) order by (a0.status='active') desc,a0.started_at desc limit 1;
 if not found then return null;end if;
 select * into s from elf_arcade_private.run_saves where attempt_id=r.id;
 return elf_arcade_private.run_view(r,s);
end $$;
-- Caller owns the actor advisory lock and attempt row lock. Advance only
-- expired letters (never invent player input or change accepted score).
create function elf_arcade_private.run_reconcile_letters(r elf_arcade_private.attempts,ts timestamptz) returns elf_arcade_private.attempts
language plpgsql security definer set search_path='' as $$
declare st elf_arcade_private.action_state;due timestamptz;next jsonb;sc int;req uuid;steps int:=0;
begin
 if r.status<>'active' or not elf_arcade_private.letter_is_endurance(r) then return r;end if;
 select * into st from elf_arcade_private.action_state where attempt_id=r.id for update;
 while st.secret->>'phase'='battle' and steps<3 loop
  due:=to_timestamp(((st.secret->>'issued_ms')::bigint+(st.secret->>'duration_ms')::int+350)::double precision/1000);
  exit when due>ts;
  -- Round to the exact integer millisecond used by letter_step.
  next:=elf_arcade_private.letter_step(st.secret,'{"type":"timeout"}'::jsonb,due+interval '1 millisecond');
  req:=gen_random_uuid();
  update elf_arcade_private.action_state set secret=next,seq=seq+1,last_action_at=due where attempt_id=r.id returning * into st;
  insert into elf_arcade_private.letter_endurance_receipts values(r.id,req,st.seq,sha256(convert_to('{"type":"timeout"}','UTF8')));
  steps:=steps+1;
 end loop;
 if st.secret->>'phase'='done' then
  sc:=greatest(0,coalesce((st.secret->>'score')::int,0));
  r:=elf_arcade_private.complete_ranked(r,sc,jsonb_build_object('actions',st.seq,'validator',r.validator,'terminal','out-of-stamps','background_timeouts',steps),ts,coalesce((st.secret->>'correct')::int,0)>=6 and sc>=600);
 end if;
 return r;
end $$;
revoke all on function elf_arcade_private.run_reconcile_letters(elf_arcade_private.attempts,timestamptz) from public,anon,authenticated,service_role;
create function public.elf_arcade_run_open(p_attempt_id uuid,p_lease_id uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_arcade_private.actor();sid uuid:=elf_arcade_private.run_session(a);r elf_arcade_private.attempts;s elf_arcade_private.run_saves;t elf_arcade_private.run_segments;ts timestamptz;
begin
 if p_lease_id is null or p_attempt_id is null then raise exception 'Invalid run reference';end if;
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));ts:=clock_timestamp();
 select * into r from elf_arcade_private.attempts where id=p_attempt_id and player_id=a for update;
 if not found then raise exception 'Attempt unavailable' using errcode='42501';end if;
 select * into s from elf_arcade_private.run_saves where attempt_id=r.id for update;
 if r.status<>'active' then return elf_arcade_private.run_view(r,s);end if;
 if not elf_arcade_private.is_open() or r.expires_at<=ts then raise exception 'Attempt unavailable';end if;
 -- Only explicitly-integrated native adapters may opt in. No historical migration.
 if r.game_id not in ('mahjong','ice-links','santas-arrow-escape','star-battle','shift-in-maze','christmas-potion-sort','snowball-knockdown','snow-shoveller','word-tiles','fleet-battle','word-salad','fourfold','festive-blocks','santa-letter-sort','north-pole-pizzeria','christmas-dash','chimney-drop-in','present-stack','santas-sorting-shift','gift-bubble-shooter','block-breaker','santa-invaders','snowy-crossing','tiny-ski-run','christmas-village-hunt','snowy-sweets','workshop-watch')
 or elf_arcade_private.jigsaw_is_table(r) then raise exception 'Durable run unavailable';end if;
 if s.attempt_id is null then
  insert into elf_arcade_private.run_saves(attempt_id) values(r.id) returning * into s;
 end if;
 select * into t from elf_arcade_private.run_segments where attempt_id=r.id and ended_at is null for update;
 if found and s.lease_id is distinct from p_lease_id and t.touched_at+interval '8 seconds'>ts then raise exception 'This Arcade run is open on another screen';end if;
  -- A countdown does not run a background renderer. Missed authoritative
 -- Letter Sort deadlines are applied once, at their original due time.
 if not s.end_requested and elf_arcade_private.letter_is_endurance(r) then
  r:=elf_arcade_private.run_reconcile_letters(r,ts);
  if r.status='finished' then
   update elf_arcade_private.run_segments set ended_at=least(ts,touched_at) where attempt_id=r.id and ended_at is null;
   update elf_arcade_private.run_saves set end_requested=true,parked=true where attempt_id=r.id returning * into s;
   return elf_arcade_private.run_view(r,s);
  end if;
 end if;
 if s.end_requested then
  update elf_arcade_private.run_segments set ended_at=least(ts,touched_at) where attempt_id=r.id and ended_at is null;
  update elf_arcade_private.run_saves set parked=true,lease_id=p_lease_id,lease_session=sid where attempt_id=r.id returning * into s;
  return elf_arcade_private.run_view(r,s);
 end if;
 if t.id is not null then update elf_arcade_private.run_segments set ended_at=least(ts,touched_at+interval '3 seconds') where id=t.id;end if;
 -- Closing a stale help overlay is not a score event. Preserve original help accounting.
 update elf_arcade_private.attempt_pauses set resumed_at=least(ts,started_at+interval '90 seconds') where attempt_id=r.id and resumed_at is null;
 update elf_arcade_private.attempts set expires_at='infinity'::timestamptz where id=r.id returning * into r;
 insert into elf_arcade_private.run_segments(attempt_id,started_at,touched_at) values(r.id,ts,ts);
 update elf_arcade_private.run_saves set lease_id=p_lease_id,lease_session=sid,parked=false where attempt_id=r.id returning * into s;
 return elf_arcade_private.run_view(r,s);
end $$;
-- Monotonic verified inputs cannot be replaced with an earlier, more
-- favourable trace after reload. Explicit game-scoped Undo is itself an
-- appended input; completion-only puzzles with reversible UI stay exempt.
create function elf_arcade_private.run_array_prefix(a jsonb,b jsonb) returns boolean language sql immutable set search_path='' as $$
 select jsonb_typeof(a)='array' and jsonb_typeof(b)='array' and jsonb_array_length(a)<=jsonb_array_length(b) and not exists(select 1 from jsonb_array_elements(a) with ordinality old(v,i) where old.v is distinct from b->((old.i-1)::int))
$$;
create function elf_arcade_private.run_monotone(r elf_arcade_private.attempts,a jsonb,b jsonb) returns boolean language plpgsql stable set search_path='' as $$
declare unit_key text;unit_now int;old_t jsonb;new_t jsonb;
begin
 if a is null or b is null then return true;end if;
 if a ? 'seed' and a->'seed' is distinct from b->'seed' then return false;end if;
 if r.game_id='christmas-potion-sort' then unit_key:='board';unit_now:=(elf_arcade_private.syrup_state(r.id)->>'next_board')::int;
 elsif r.game_id='snowball-knockdown' then unit_key:='round';unit_now:=(elf_arcade_private.knockdown_state(r.id)->>'next_round')::int;
 elsif r.game_id='snow-shoveller' then unit_key:='district';unit_now:=coalesce((elf_arcade_private.snow_state(r.id)->>'districts')::int,0);end if;
 if unit_key is not null and a->unit_key is not null then
  if a->unit_key is distinct from b->unit_key then return b->unit_key=to_jsonb(unit_now) and (a->>unit_key)::int<unit_now;end if;
 end if;
 if r.game_id='christmas-potion-sort' and a?'pours' then return elf_arcade_private.run_array_prefix(a->'pours',b->'pours');end if;
 if r.game_id='snowball-knockdown' and a?'shots' then return elf_arcade_private.run_array_prefix(a->'shots',b->'shots') and (b->>'ticks')::int>=(a->>'ticks')::int;end if;
 if r.game_id='snow-shoveller' and a?'controls' then return left(b->>'controls',length(a->>'controls'))=a->>'controls' and (b->>'ticks')::int>=(a->>'ticks')::int;end if;
 if r.game_id='north-pole-pizzeria' and a?'orders' then return elf_arcade_private.run_array_prefix(a->'orders',b->'orders') and (b->>'elapsed_ms')::int>=(a->>'elapsed_ms')::int;end if;
 old_t:=a->'trace';new_t:=b->'trace';
 if old_t?'controls' then
  if (new_t->>'ticks')::int<(old_t->>'ticks')::int then return false;end if;
  if r.game_id='present-stack' and (old_t->>'ticks')::int%2=1 then
   return left(new_t->>'controls',length(old_t->>'controls')-1)=left(old_t->>'controls',length(old_t->>'controls')-1)
    and (strpos('ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/',right(old_t->>'controls',1))-1)/8=(strpos('ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/',substr(new_t->>'controls',length(old_t->>'controls'),1))-1)/8;
  end if;
  return left(new_t->>'controls',length(old_t->>'controls'))=old_t->>'controls';
 end if;
 if r.game_id='workshop-watch' and old_t?'actions' then return elf_arcade_private.run_array_prefix(old_t->'actions',new_t->'actions') and (new_t->>'ticks')::int>=(old_t->>'ticks')::int;end if;
 if r.game_id='snowy-sweets' and old_t?'moves' then return elf_arcade_private.run_array_prefix(old_t->'moves',new_t->'moves');end if;
 return true;
exception when others then return false;
end $$;
revoke all on function elf_arcade_private.run_array_prefix(jsonb,jsonb),elf_arcade_private.run_monotone(elf_arcade_private.attempts,jsonb,jsonb) from public,anon,authenticated,service_role;
-- Snapshot is *display-only*. Neither this RPC nor resume ever trusts the
-- checkpoint to calculate a score, unlock a level, or mutate action_state.
create function public.elf_arcade_run_save(p_attempt_id uuid,p_lease_id uuid,p_revision bigint,p_save_id uuid,p_checkpoint jsonb,p_park boolean default false,p_end boolean default false) returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_arcade_private.actor();sid uuid:=elf_arcade_private.run_session(a);r elf_arcade_private.attempts;s elf_arcade_private.run_saves;t elf_arcade_private.run_segments;ts timestamptz;
begin
 if p_save_id is null or p_lease_id is null or p_revision is null or p_revision<0 or (p_checkpoint is not null and (jsonb_typeof(p_checkpoint)<>'object' or p_checkpoint->>'version' is distinct from '1' or octet_length(p_checkpoint::text)>1800000)) then raise exception 'Invalid saved game';end if;
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));ts:=clock_timestamp();
 select * into r from elf_arcade_private.attempts where id=p_attempt_id and player_id=a for update;
 if not found then raise exception 'Attempt unavailable' using errcode='42501';end if;
 select * into s from elf_arcade_private.run_saves where attempt_id=r.id for update;
 if not found then raise exception 'Saved game unavailable';end if;
 if r.status<>'active' then return elf_arcade_private.run_view(r,s);end if;
 if s.lease_id is distinct from p_lease_id or s.lease_session is distinct from sid then raise exception 'This Arcade run is open on another screen';end if;
 if s.save_id=p_save_id then return elf_arcade_private.run_view(r,s);end if;
 if s.revision<>p_revision or s.parked then return elf_arcade_private.run_view(r,s)||jsonb_build_object('conflict',true);end if;
 if not coalesce(elf_arcade_private.run_monotone(r,s.checkpoint,p_checkpoint),false) then raise exception 'Saved game input has moved backwards';end if;
 select * into t from elf_arcade_private.run_segments where attempt_id=r.id and ended_at is null for update;
 if t.id is null then raise exception 'Resume the saved game first';end if;
 if t.touched_at+interval '8 seconds'<ts then
  -- Late network requests preserve the checkpoint, but do not earn unattended time.
  update elf_arcade_private.run_segments set ended_at=touched_at where id=t.id;
  if not p_park then insert into elf_arcade_private.run_segments(attempt_id,started_at,touched_at) values(r.id,ts,ts);end if;
 else update elf_arcade_private.run_segments set touched_at=ts,ended_at=case when p_park then ts end where id=t.id;
 end if;
 update elf_arcade_private.run_saves set revision=revision+1,save_id=p_save_id,checkpoint=coalesce(p_checkpoint,checkpoint),checkpoint_at=case when p_checkpoint is not null then ts else checkpoint_at end,updated_at=ts,parked=p_park or p_end,end_requested=end_requested or p_end where attempt_id=r.id returning * into s;
 if p_end then update elf_arcade_private.run_segments set ended_at=least(ts,touched_at) where attempt_id=r.id and ended_at is null;end if;
 return elf_arcade_private.run_view(r,s);
end $$;
-- Server-action score is derived only from committed authoritative state.
-- Existing minimum qualifying score remains, and incomplete fixed-level
-- puzzles never unlock or receive a completion award.
create function public.elf_arcade_cashout_action(p_attempt_id uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_arcade_private.actor();r elf_arcade_private.attempts;s elf_arcade_private.run_saves;st elf_arcade_private.action_state;ts timestamptz;sc int;
begin
 perform elf_arcade_private.run_session(a);
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));ts:=clock_timestamp();
 select * into r from elf_arcade_private.attempts where id=p_attempt_id and player_id=a for update;
 if not found then raise exception 'Attempt unavailable' using errcode='42501';end if;
 select * into s from elf_arcade_private.run_saves where attempt_id=r.id for update;
 if r.status='finished' then return elf_arcade_private.finish_receipt(r);end if;
 if r.status<>'active' or s.attempt_id is null or not s.end_requested or not elf_arcade_private.letter_is_endurance(r) then raise exception 'Cash-out unavailable';end if;
 select * into st from elf_arcade_private.action_state where attempt_id=r.id;
 sc:=greatest(0,coalesce((st.secret->>'score')::int,0));
 r:=elf_arcade_private.complete_ranked(r,sc,jsonb_build_object('actions',st.seq,'validator',r.validator,'interrupted',true,'terminal','cashout'),ts,coalesce((st.secret->>'correct')::int,0)>=6 and sc>=600);
 return elf_arcade_private.finish_receipt(r);
end $$;
-- Old ledger resume meant finish-and-cash-out. Durable opted-in runs
-- return the same authoritative unit index and never settle on refresh.
do $durable_ledgers$
declare src text:=pg_get_functiondef('public.elf_arcade_resume(uuid)'::regprocedure); needle text:='if r.status=''active'' and r.validator in (''potion-sort-endurance-v2'',''potion-sort-endurance-v3'') then';
begin
 if position(needle in src)=0 then raise exception 'Syrup resume prerequisite missing';end if;
 execute replace(src,needle,'if r.status=''active'' and exists(select 1 from elf_arcade_private.run_saves where attempt_id=r.id) then
 if r.validator in (''potion-sort-endurance-v2'',''potion-sort-endurance-v3'',''potion-sort-endurance-v4'') then return elf_arcade_private.syrup_ack(r,(elf_arcade_private.syrup_state(r.id)->>''next_board'')::int-1);
 elsif r.validator=''knockdown-endurance-replay-v2'' then return elf_arcade_private.knockdown_ack(r,(elf_arcade_private.knockdown_state(r.id)->>''next_round'')::int-1)||jsonb_build_object(''game_id'',r.game_id,''reward_policy'',elf_arcade_private.reward_descriptor(r),''expires_at'',r.expires_at);end if;end if; '||needle);
end $durable_ledgers$;
do $durable_snow$
declare src text:=pg_get_functiondef('elf_arcade_private.snow_resume(elf_arcade_private.attempts,timestamptz)'::regprocedure); needle text:='insert into elf_arcade_private.snow_district_flags values(r.id,true,ts)';
begin
 if position(needle in src)=0 then raise exception 'Snow resume prerequisite missing';end if;
 execute replace(src,needle,'if exists(select 1 from elf_arcade_private.run_saves where attempt_id=r.id) then return elf_arcade_private.snow_ack(r,coalesce((elf_arcade_private.snow_state(r.id)->>''districts'')::int,0)-1);end if; '||needle);
end $durable_snow$;
-- Explicit exit is a separate authenticated prepare and trusted verifier
-- commit, not a loophole in the completed-run verifier. Fixed-level games
-- cannot use this endpoint. All score and objective fields are computed by Edge.
create function public.elf_arcade_prepare_cashout(p_attempt_id uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_arcade_private.actor();sid uuid; r elf_arcade_private.attempts;s elf_arcade_private.run_saves;st jsonb;ts timestamptz;unit_started timestamptz;elapsed int;
begin
 sid:=elf_arcade_private.run_session(a);
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));ts:=clock_timestamp();
 select * into r from elf_arcade_private.attempts where id=p_attempt_id and player_id=a for update;
 select * into s from elf_arcade_private.run_saves where attempt_id=r.id;
 if r.id is null or s.attempt_id is null or not s.end_requested then raise exception 'Cash-out unavailable' using errcode='42501';end if;
 if r.status='finished' then return jsonb_build_object('status','finished','result',elf_arcade_private.finish_receipt(r));end if;
 if r.status<>'active' then raise exception 'Cash-out unavailable';end if;
 if r.validator in ('knockdown-endurance-replay-v2','snow-campaign-replay-v2') then
  if r.validator='knockdown-endurance-replay-v2' then st:=elf_arcade_private.knockdown_state(r.id);
   elapsed:=greatest(0,elf_arcade_private.active_ms_between(r.id,r.started_at,s.updated_at)-coalesce((st->>'ticks')::int,0)*1000/60);
  else st:=elf_arcade_private.snow_state(r.id);select started_at into unit_started from elf_arcade_private.snow_district_flags where attempt_id=r.id;
   elapsed:=elf_arcade_private.active_ms_between(r.id,coalesce(unit_started,r.started_at),s.updated_at);
  end if;
  update elf_arcade_private.attempts set last_verify_at=ts where id=r.id;
  return jsonb_build_object('status','active','attempt_id',r.id,'actor_id',a,'session_id',sid,'challenge',r.challenge,'state',st,'elapsed_ms',elapsed);
 end if;
 return public.elf_arcade_prepare_replay(p_attempt_id);
end $$;
create function public.elf_arcade_commit_cashout(p_attempt_id uuid,p_actor uuid,p_session uuid,p_trace jsonb,p_score int,p_ticks int,p_eligible boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare r elf_arcade_private.attempts;s elf_arcade_private.run_saves;ts timestamptz;elapsed int;st jsonb;obj int;cp jsonb;packed text;expected_ticks int;
begin
 if p_actor is null or p_session is null or not exists(select 1 from auth.sessions where id=p_session and user_id=p_actor and (not_after is null or not_after>now()))
 or exists(select 1 from auth.users where id=p_actor and raw_app_meta_data->>'elf_force_password_change'='true')
 or elf_admin_private.moderation_state(p_actor)->>'status'<>'active' then raise exception 'Competitor session unavailable' using errcode='42501';end if;
 if exists(select 1 from public.elf_family_pins where player_id=p_actor) or exists(select 1 from public.elf_family_members where parent_id=p_actor or child_id=p_actor) then
  if not exists(select 1 from public.elf_family_play_sessions p join public.elf_family_devices d on d.token_hash=p.device_hash where p.session_id=p_session and p.player_id=p_actor and d.expires_at>now()) then raise exception 'Unlock your competitor profile first' using errcode='42501';end if;
 end if;
 perform pg_advisory_xact_lock(hashtextextended(p_actor::text,715));ts:=clock_timestamp();
 select * into r from elf_arcade_private.attempts where id=p_attempt_id and player_id=p_actor for update;
 if not found then raise exception 'Attempt unavailable' using errcode='42501';end if;
 select * into s from elf_arcade_private.run_saves where attempt_id=r.id for update;
 if s.attempt_id is null or not s.end_requested then raise exception 'Cash-out unavailable';end if;
 if r.status='finished' then return elf_arcade_private.finish_receipt(r);end if;
 if r.status<>'active' or r.last_verify_at is null or r.last_verify_at<ts-interval '2 minutes'
 or not (r.validator in ('knockdown-endurance-replay-v2','snow-campaign-replay-v2') or elf_arcade_private.continuous_replay_spec(r.validator) is not null or r.validator='ski-endurance-replay-v2' and r.challenge->>'rules'='endurance-v2' or r.validator in ('stack-replay-v1','cookie-co-replay-v1') and r.challenge->>'rules' in ('endurance-v2','endurance-prefix-v3'))
 or p_score is null or p_score not between 0 and 1000000000 or p_ticks is null or p_ticks<0 or p_trace is null or jsonb_typeof(p_trace)<>'object'
 or p_eligible is null or p_trace->>'terminal' is distinct from 'cashout' then raise exception 'Invalid verified cash-out';end if;
 cp:=s.checkpoint;
 -- Once the player requests cash-out, only their exact saved inputs can
 -- be replayed. Sorting can have already applied a held/sorted action
 -- between fixed simulation ticks, so encode its pending action once.
 if r.game_id='north-pole-pizzeria' then
  if coalesce(cp->'orders','[]'::jsonb) is distinct from p_trace->'orders' or greatest(1,coalesce((cp->>'elapsed_ms')::int,0))<>p_ticks then raise exception 'Cash-out proof differs from saved game';end if;
 elsif r.game_id='snowball-knockdown' then
  if cp->'round' is distinct from p_trace->'round' or cp->'shots' is distinct from p_trace->'shots' or cp->'ticks' is distinct from to_jsonb(p_ticks) then raise exception 'Cash-out proof differs from saved round';end if;
 elsif r.game_id='snow-shoveller' then
  if cp->'district' is distinct from p_trace->'district' or cp->'controls' is distinct from p_trace->'controls' or cp->'ticks' is distinct from to_jsonb(p_ticks) then raise exception 'Cash-out proof differs from saved district';end if;
 elsif cp->'trace'?'controls' then
  packed:=cp->'trace'->>'controls';expected_ticks:=(cp->'trace'->>'ticks')::int;
  if r.game_id='santas-sorting-shift' and jsonb_array_length(coalesce(cp->'pending','[]'::jsonb))>0 then
   packed:=packed||substr('ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/',(cp->'pending'->>0)::int+1,1)||substr('ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/',coalesce((cp->'pending'->>1)::int,0)+1,1);expected_ticks:=expected_ticks+1;
  end if;
  if packed is distinct from p_trace->>'controls' or expected_ticks<>p_ticks then raise exception 'Cash-out proof differs from saved game';end if;
 elsif cp->'trace'?'actions' then
  if cp->'trace'->'actions' is distinct from p_trace->'actions' or cp->'trace'->'ticks' is distinct from to_jsonb(p_ticks) then raise exception 'Cash-out proof differs from saved game';end if;
 else raise exception 'Saved cash-out proof unavailable';
 end if;
 if r.validator='knockdown-endurance-replay-v2' then
  st:=elf_arcade_private.knockdown_state(r.id);if p_trace->>'round' is distinct from st->>'next_round' then raise exception 'Round changed before cash-out';end if;
  obj:=coalesce((st->>'objective')::int,0)+coalesce((p_trace->>'objective')::int,0);
  p_score:=p_score+coalesce((st->>'score')::int,0);p_eligible:=p_score>=300 and obj>=3;
  p_trace:=p_trace||jsonb_build_object('objective',obj,'cleared_rounds',st->'cleared_rounds','ticks',coalesce((st->>'ticks')::int,0)+p_ticks);
 elsif r.validator='snow-campaign-replay-v2' then
  st:=elf_arcade_private.snow_state(r.id);if coalesce((p_trace->>'district')::int,-1)<>coalesce((st->>'districts')::int,0) or p_score<coalesce((st->>'banked')::int,0) then raise exception 'District changed before cash-out';end if;
  p_trace:=p_trace||jsonb_build_object('districts',coalesce((st->>'districts')::int,0));
 end if;
 elapsed:=elf_arcade_private.active_ms_between(r.id,r.started_at,case when r.game_id='north-pole-pizzeria' then s.updated_at else ts end);
 if p_ticks*1000.0/coalesce((r.challenge->>'tick_hz')::int,case when r.game_id='north-pole-pizzeria' then 1000 else 60 end)>elapsed+750 then raise exception 'Cash-out ahead of active play';end if;
 if elf_arcade_private.continuous_replay_spec(r.validator) is not null then p_eligible:=p_eligible and elf_arcade_private.continuous_replay_eligible(r.validator,p_trace,p_score,p_ticks);end if;
 r:=elf_arcade_private.complete_ranked(r,p_score,(p_trace-array['controls','actions','orders','shots'])||jsonb_build_object('digest',encode(sha256(convert_to(p_trace::text,'UTF8')),'hex'),'interrupted',true,'verifier',r.validator,'rules',r.challenge->>'rules'),ts,p_eligible);
 return elf_arcade_private.finish_receipt(r)||jsonb_build_object('cashout',true);
end $$;
revoke all on function public.elf_arcade_prepare_cashout(uuid),public.elf_arcade_commit_cashout(uuid,uuid,uuid,jsonb,int,int,boolean) from public,anon,authenticated,service_role;
grant execute on function public.elf_arcade_prepare_cashout(uuid) to authenticated;
grant execute on function public.elf_arcade_commit_cashout(uuid,uuid,uuid,jsonb,int,int,boolean) to service_role;
create function public.elf_arcade_run_ack(p_attempt_id uuid) returns boolean language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_arcade_private.actor();
begin
 perform elf_arcade_private.run_session(a);
 update elf_arcade_private.run_saves s set acknowledged=true,checkpoint=null from elf_arcade_private.attempts r where s.attempt_id=r.id and r.id=p_attempt_id and r.player_id=a and r.status='finished';
 return found;
end $$;
revoke all on function public.elf_arcade_run_ack(uuid) from public,anon,authenticated,service_role;
grant execute on function public.elf_arcade_run_ack(uuid) to authenticated;
revoke all on function elf_arcade_private.run_session(uuid),elf_arcade_private.run_view(elf_arcade_private.attempts,elf_arcade_private.run_saves),public.elf_arcade_saved_run(),public.elf_arcade_run_open(uuid,uuid),public.elf_arcade_run_save(uuid,uuid,bigint,uuid,jsonb,boolean,boolean),public.elf_arcade_cashout_action(uuid) from public,anon,authenticated,service_role;
grant execute on function public.elf_arcade_saved_run(),public.elf_arcade_run_open(uuid,uuid),public.elf_arcade_run_save(uuid,uuid,bigint,uuid,jsonb,boolean,boolean),public.elf_arcade_cashout_action(uuid) to authenticated;
commit;
