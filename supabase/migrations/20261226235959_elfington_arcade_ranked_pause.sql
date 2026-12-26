-- Authoritative help pause for ranked Arcade only. Apply AFTER the approved ticket-policy migration.
-- No historical Elflympics tables, wallet, scores or reward thresholds are changed.
begin;
create table elf_arcade_private.attempt_pauses (
 attempt_id uuid not null references elf_arcade_private.attempts(id) on delete cascade,
 request_id uuid not null,
 session_id uuid not null,
 started_at timestamptz not null,
 resumed_at timestamptz,
 primary key(attempt_id,request_id),
 check(resumed_at is null or resumed_at>=started_at)
);
create unique index elf_arcade_one_open_pause on elf_arcade_private.attempt_pauses(attempt_id) where resumed_at is null;
alter table elf_arcade_private.attempt_pauses enable row level security;
revoke all on table elf_arcade_private.attempt_pauses from public,anon,authenticated,service_role;

create function elf_arcade_private.pause_closed_duration(p_attempt uuid) returns interval
 language sql stable set search_path='' as $$
 select coalesce(sum(resumed_at-started_at),interval '0') from elf_arcade_private.attempt_pauses
 where attempt_id=p_attempt and resumed_at is not null
$$;
create function elf_arcade_private.pause_deadline(p_attempt uuid,p_expires timestamptz) returns timestamptz
 language sql stable set search_path='' as $$
 select least(p_expires,started_at+interval '90 seconds'-elf_arcade_private.pause_closed_duration(p_attempt))
 from elf_arcade_private.attempt_pauses where attempt_id=p_attempt and resumed_at is null
$$;
create function elf_arcade_private.pause_is_open(p_attempt uuid) returns boolean
 language sql stable set search_path='' as $$
 select exists(select 1 from elf_arcade_private.attempt_pauses where attempt_id=p_attempt and resumed_at is null)
$$;
-- Clip every pause interval to the requested time window. No client timestamp or duration is accepted.
-- Also used for time between authoritative actions: pauses cannot earn activity-based Tickets.
create function elf_arcade_private.active_ms_between(p_attempt uuid,p_from timestamptz,p_until timestamptz) returns int
 language sql stable set search_path='' as $$
 select greatest(0,floor(extract(epoch from
 (p_until-p_from)-coalesce((
   select sum(greatest(interval '0',least(coalesce(q.resumed_at,p_until),p_until)-greatest(q.started_at,p_from)))
   from elf_arcade_private.attempt_pauses q
   where q.attempt_id=p_attempt and q.started_at<p_until and coalesce(q.resumed_at,p_until)>p_from
 ),interval '0'))*1000))::int
$$;
create function elf_arcade_private.pause_view(r elf_arcade_private.attempts,ts timestamptz,with_state boolean default false) returns jsonb
 language plpgsql stable security definer set search_path='' as $$
declare deadline timestamptz:=elf_arcade_private.pause_deadline(r.id,r.expires_at);
 seq int;active boolean:=r.status='active' and deadline is not null;spent interval;out jsonb;state jsonb;
begin
 select count(*)::int,coalesce(sum(greatest(interval '0',coalesce(resumed_at,ts)-started_at)),interval '0') into seq,spent
 from elf_arcade_private.attempt_pauses where attempt_id=r.id;
 out:=jsonb_build_object('attempt_id',r.id,'status',r.status,'paused',active,'pause_seq',seq,'server_now',ts,
   'effective_elapsed_ms',elf_arcade_private.active_ms_between(r.id,r.started_at,coalesce(r.completed_at,ts)),
   'pause_until',case when active then deadline end,
   'pause_remaining_ms',greatest(0,floor(extract(epoch from(interval '90 seconds'-spent))*1000))::int,
   'pause_cycles_remaining',greatest(0,3-seq));
 -- Return only already-public action state on an active, unpaused resume. Do not expose pit/hidden secret or board during pause.
 if with_state and r.status='active' and not active and r.validator in
 ('fleet-v1','word-tiles-v1','word-salad-v1','fourfold-v1','festive-blocks-v1','letter-sort-v1') then
  state:=elf_arcade_private.action_result(r);
  out:=out||jsonb_build_object('state',state->'state','seq',state->'seq');
 end if;
 return out;
end $$;
-- Caller already holds the actor advisory lock and row lock. Returns a safe non-scoring response.
create function elf_arcade_private.pause_block(r elf_arcade_private.attempts,ts timestamptz) returns jsonb
 language plpgsql volatile security definer set search_path='' as $$
begin
 if r.status<>'active' then return elf_arcade_private.pause_view(r,ts,false);end if;
 if not elf_arcade_private.pause_is_open(r.id) then return null;end if;
 if ts>=elf_arcade_private.pause_deadline(r.id,r.expires_at) or not elf_arcade_private.is_open() then
  update elf_arcade_private.attempts set status='expired' where id=r.id returning * into r;
  return elf_arcade_private.pause_view(r,ts,false);
 end if;
 return elf_arcade_private.pause_view(r,ts,false)||jsonb_build_object('status','paused');
end $$;
-- A single opaque UUID per pause cycle, used for both pause and resume. Same-session retries are idempotent.
create function public.elf_arcade_pause(p_attempt_id uuid,p_request_id uuid) returns jsonb
 language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_arcade_private.actor();sid uuid:=nullif(auth.jwt()->>'session_id','')::uuid;
 r elf_arcade_private.attempts;q elf_arcade_private.attempt_pauses;ts timestamptz;out jsonb;
begin
 if p_attempt_id is null or p_request_id is null or sid is null or not exists(
   select 1 from auth.sessions where id=sid and user_id=a and (not_after is null or not_after>now())
 ) then raise exception 'Attempt unavailable' using errcode='42501';end if;
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 select * into r from elf_arcade_private.attempts where id=p_attempt_id and player_id=a for update;
 if not found then raise exception 'Attempt unavailable' using errcode='42501';end if;
 ts:=clock_timestamp();
 if r.status<>'active' then return elf_arcade_private.pause_view(r,ts,false);end if;
 if ts>=r.expires_at or not elf_arcade_private.is_open() then
  update elf_arcade_private.attempts set status='expired' where id=r.id returning * into r;
  return elf_arcade_private.pause_view(r,ts,false);
 end if;
 if elf_arcade_private.pause_is_open(r.id) then
  select * into q from elf_arcade_private.attempt_pauses where attempt_id=r.id and resumed_at is null;
  if q.session_id<>sid then raise exception 'Attempt paused on another device' using errcode='42501';end if;
  out:=elf_arcade_private.pause_block(r,ts);
  if out->>'status'='expired' then return out;end if;
  if q.request_id<>p_request_id then raise exception 'Use the current pause reference';end if;
  return elf_arcade_private.pause_view(r,ts,false);
 end if;
 select * into q from elf_arcade_private.attempt_pauses where attempt_id=r.id and request_id=p_request_id;
 if found then
  if q.session_id<>sid then raise exception 'Attempt unavailable' using errcode='42501';end if;
  return elf_arcade_private.pause_view(r,ts,false); -- lost response from a completed cycle must never open again
 end if;
 if (select count(*) from elf_arcade_private.attempt_pauses where attempt_id=r.id)>=3
  or elf_arcade_private.pause_closed_duration(r.id)>=interval '90 seconds' then
  raise exception 'Ranked pause limit reached';
 end if;
 insert into elf_arcade_private.attempt_pauses(attempt_id,request_id,session_id,started_at) values(r.id,p_request_id,sid,ts);
 -- Any verification prepared before this pause is stale; require fresh verification after resume.
 update elf_arcade_private.attempts set last_verify_at=null where id=r.id returning * into r;
 return elf_arcade_private.pause_view(r,ts,false);
end $$;
create function public.elf_arcade_unpause(p_attempt_id uuid,p_request_id uuid) returns jsonb
 language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_arcade_private.actor();sid uuid:=nullif(auth.jwt()->>'session_id','')::uuid;
 r elf_arcade_private.attempts;q elf_arcade_private.attempt_pauses;ts timestamptz;out jsonb;shift_ms bigint;
begin
 if p_attempt_id is null or p_request_id is null or sid is null or not exists(
   select 1 from auth.sessions where id=sid and user_id=a and (not_after is null or not_after>now())
 ) then raise exception 'Attempt unavailable' using errcode='42501';end if;
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 select * into r from elf_arcade_private.attempts where id=p_attempt_id and player_id=a for update;
 if not found then raise exception 'Attempt unavailable' using errcode='42501';end if;
 ts:=clock_timestamp();
 if r.status<>'active' then return elf_arcade_private.pause_view(r,ts,false);end if;
 select * into q from elf_arcade_private.attempt_pauses where attempt_id=r.id and request_id=p_request_id;
 if not found or q.session_id<>sid then raise exception 'Pause reference unavailable' using errcode='42501';end if;
 if ts>=r.expires_at or not elf_arcade_private.is_open() then
  update elf_arcade_private.attempts set status='expired' where id=r.id returning * into r;return elf_arcade_private.pause_view(r,ts,false);
 end if;
 if q.resumed_at is not null then
  -- A stale resume cannot close a newer pause; no state while any pause is open.
  if elf_arcade_private.pause_is_open(r.id) then
   out:=elf_arcade_private.pause_block(r,ts);
   if out->>'status'='expired' then return out;end if;
   return elf_arcade_private.pause_view(r,ts,false);
  end if;
  return elf_arcade_private.pause_view(r,ts,true);
 end if;
 out:=elf_arcade_private.pause_block(r,ts);
 if out->>'status'='expired' then return out;end if;
 if ts<q.started_at then raise exception 'Pause clock unavailable';end if;
 update elf_arcade_private.attempt_pauses set resumed_at=ts where attempt_id=r.id and request_id=p_request_id and resumed_at is null;
 -- The letter game issues the current letter on a server wall clock. Translate that timestamp by
 -- exactly this closed pause. Other action clocks remain wall timestamps; effective elapsed clips pauses.
 if r.validator='letter-sort-v1' then
  shift_ms:=floor(extract(epoch from ts)*1000)::bigint-floor(extract(epoch from q.started_at)*1000)::bigint;
  update elf_arcade_private.action_state set secret=jsonb_set(secret,'{issued_ms}',to_jsonb((secret->>'issued_ms')::bigint+shift_ms))
  where attempt_id=r.id and secret->>'phase'='battle' and (secret->>'issued_ms')::bigint>0;
 end if;
 return elf_arcade_private.pause_view(r,ts,true);
end $$;

-- Small guarded rewrites of the exact latest functions, rather than replacing the score policy.
-- Each expected old expression is matched exactly once (or the specified number) and the
-- transaction aborts on upstream drift. This preserves already-reviewed policy V2/V3 and eligibility.
do $patch$
declare p record;src text;occurrences int;target regprocedure;
begin
 for p in select * from (values
  ('public.elf_arcade_catalog()',1,
   'return jsonb_build_object(''open'',o',
   'return jsonb_build_object(''pause_supported'',true,''pause_policy'',jsonb_build_object(''version'',''ranked-pause-v1'',''max_cycles'',3,''max_total_ms'',90000),''open'',o'),
  ('elf_arcade_private.attempt_state(elf_arcade_private.attempts)',1,
   'select jsonb_build_object(''attempt_id'',r.id',
   'select (case when exists(select 1 from elf_arcade_private.attempt_pauses where attempt_id=r.id) then elf_arcade_private.pause_view(r,clock_timestamp(),false) else ''{}''::jsonb end)||jsonb_build_object(''attempt_id'',r.id'),
  ('elf_arcade_private.attempt_state(elf_arcade_private.attempts)',1,
   'case when r.status=''active'' then r.challenge else null end',
   'case when r.status=''active'' and not elf_arcade_private.pause_is_open(r.id) then r.challenge else null end'),
  ('public.elf_arcade_start(text,uuid)',1,
   'where player_id=a and status=''active'' and expires_at<=ts;',
   'where player_id=a and status=''active'' and (expires_at<=ts or elf_arcade_private.pause_deadline(id,expires_at)<=ts);'),
  ('public.elf_arcade_finish(uuid,jsonb)',1,
   'ts:=clock_timestamp();d:=(ts at time zone ''Europe/London'')::date;',
   'ts:=clock_timestamp();d:=(ts at time zone ''Europe/London'')::date; if elf_arcade_private.pause_is_open(r.id) then return elf_arcade_private.pause_block(r,ts);end if;'),
  ('public.elf_arcade_finish(uuid,jsonb)',1,
   'elapsed:=floor(extract(epoch from (ts-r.started_at))*1000)::int;',
   'elapsed:=elf_arcade_private.active_ms_between(r.id,r.started_at,ts);'),
  ('public.elf_arcade_prepare_replay(uuid)',1,
   'ts:=clock_timestamp();',
   'ts:=clock_timestamp(); if elf_arcade_private.pause_is_open(r.id) then return elf_arcade_private.pause_block(r,ts);end if;'),
  ('public.elf_arcade_prepare_replay(uuid)',1,
   'floor(extract(epoch from (ts-r.started_at))*1000)::int',
   'elf_arcade_private.active_ms_between(r.id,r.started_at,ts)'),
  ('public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,integer,integer)',1,
   'ts:=clock_timestamp();elapsed:=floor(extract(epoch from(ts-r.started_at))*1000)::int;',
   'ts:=clock_timestamp();if elf_arcade_private.pause_is_open(r.id) then return elf_arcade_private.pause_block(r,ts);end if;elapsed:=elf_arcade_private.active_ms_between(r.id,r.started_at,ts);'),
  ('public.elf_arcade_resume(uuid)',1,
   'if not found then raise exception ''Attempt unavailable'' using errcode=''42501'';end if;',
   'if not found then raise exception ''Attempt unavailable'' using errcode=''42501'';end if; if r.status=''active'' and elf_arcade_private.pause_is_open(r.id) then return elf_arcade_private.pause_block(r,clock_timestamp());end if;'),
  ('public.elf_arcade_action(uuid,uuid,jsonb)',1,
   'if not found then raise exception ''Attempt unavailable'' using errcode=''42501'';end if;',
   'if not found then raise exception ''Attempt unavailable'' using errcode=''42501'';end if; if r.status=''active'' and elf_arcade_private.pause_is_open(r.id) then return elf_arcade_private.pause_block(r,clock_timestamp());end if;'),
  ('public.elf_arcade_action(uuid,uuid,jsonb)',1,
   'least(5000,greatest(0,floor(extract(epoch from(ts-coalesce(st.last_action_at,r.started_at)))*1000)::int))',
   'least(5000,elf_arcade_private.active_ms_between(r.id,coalesce(st.last_action_at,r.started_at),ts))'),
  ('public.elf_arcade_action(uuid,uuid,jsonb)',2,
   'sc:=floor(extract(epoch from (ts-r.started_at))*1000)::int;',
   'sc:=elf_arcade_private.active_ms_between(r.id,r.started_at,ts);'),
  ('public.elf_arcade_action(uuid,uuid,jsonb)',1,
   'floor(extract(epoch from (ts-r.started_at))*1000)>=g.min_ms',
   'elf_arcade_private.active_ms_between(r.id,r.started_at,ts)>=g.min_ms')
 ) as x(signature,expected,old_text,new_text)
 loop
  target:=to_regprocedure(p.signature);
  if target is null then raise exception 'Pause migration prerequisite missing: %',p.signature;end if;
  src:=pg_get_functiondef(target);
  occurrences:=(length(src)-length(replace(src,p.old_text,'')))/length(p.old_text);
  if occurrences<>p.expected then raise exception 'Pause migration incompatible function % (expected %, found %)',p.signature,p.expected,occurrences;end if;
  execute replace(src,p.old_text,p.new_text);
 end loop;
end
$patch$;
revoke all on all functions in schema elf_arcade_private from public,anon,authenticated,service_role;
revoke all on function public.elf_arcade_pause(uuid,uuid),public.elf_arcade_unpause(uuid,uuid) from public,anon,authenticated,service_role;
grant execute on function public.elf_arcade_pause(uuid,uuid),public.elf_arcade_unpause(uuid,uuid) to authenticated;
commit;
