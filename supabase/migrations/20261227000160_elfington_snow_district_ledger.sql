-- Snow Vacuum: finite ten-district campaign, independently verified durable
-- boundary checkpoints. Interrupted current district restarts with no speed
-- bonus; only previously verified district rewards can be settled.
begin;
create table elf_arcade_private.snow_districts(
 attempt_id uuid not null references elf_arcade_private.attempts(id) on delete cascade,
 district int not null check(district between 0 and 9),
 proof_hash bytea not null check(octet_length(proof_hash)=32),
 checkpoint jsonb not null check(octet_length(checkpoint::text)<16384),
 score int not null check(score between 0 and 500000),
 objective int not null check(objective between 0 and 1000000),
 reward_ticks int not null check(reward_ticks>=0),
 accepted_at timestamptz not null,
 primary key(attempt_id,district)
);
create table elf_arcade_private.snow_district_flags(
 attempt_id uuid primary key references elf_arcade_private.attempts(id) on delete cascade,
 restarted boolean not null default false,
 started_at timestamptz not null
);
alter table elf_arcade_private.snow_districts enable row level security;
alter table elf_arcade_private.snow_district_flags enable row level security;
revoke all on elf_arcade_private.snow_districts,elf_arcade_private.snow_district_flags from public,anon,authenticated,service_role;
create function elf_arcade_private.snow_state(a uuid) returns jsonb language sql stable security definer set search_path='' as $$
 select case when coalesce((select restarted from elf_arcade_private.snow_district_flags where attempt_id=a),false)
 then coalesce((select checkpoint from elf_arcade_private.snow_districts where attempt_id=a order by district desc limit 1),'{}'::jsonb)||'{"restarted_district":true}'::jsonb
 else (select checkpoint from elf_arcade_private.snow_districts where attempt_id=a order by district desc limit 1) end
$$;
create function elf_arcade_private.snow_settle(r elf_arcade_private.attempts,ts timestamptz,interrupted boolean) returns elf_arcade_private.attempts language plpgsql security definer set search_path='' as $$
declare d elf_arcade_private.snow_districts;raw int;obj int;
begin
 if r.status<>'active' then return r;end if;
 if r.validator<>'snow-campaign-replay-v2' or r.challenge->>'rules' is distinct from 'district-ledger-v2' then raise exception 'Snow campaign unavailable';end if;
 select * into d from elf_arcade_private.snow_districts where attempt_id=r.id order by district desc limit 1;
 raw:=coalesce(d.score,0);obj:=coalesce(d.objective,0);
 return elf_arcade_private.complete_ranked(r,raw,jsonb_build_object('verifier',r.validator,'rules','district-ledger-v2','terminal',case when interrupted then 'interrupted' else 'campaign_clear' end,'interrupted',interrupted,'districts',coalesce(d.district+1,0),'objective',obj,'ticks',coalesce((d.checkpoint->>'ticks')::int,0),'reward_ticks',coalesce(d.reward_ticks,0)),ts,raw>0 and obj>0);
end $$;
create function elf_arcade_private.snow_ack(r elf_arcade_private.attempts,idx int) returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('status',r.status,'attempt_id',r.id,'game_id',r.game_id,'challenge',r.challenge,'state',elf_arcade_private.snow_state(r.id),'ack_district',idx,'district',idx,'expires_at',r.expires_at,'reward_policy',elf_arcade_private.reward_descriptor(r))
 ||case when r.status='finished' then jsonb_build_object('result',elf_arcade_private.finish_receipt(r)) else '{}'::jsonb end
$$;
create function elf_arcade_private.snow_resume(r elf_arcade_private.attempts,ts timestamptz) returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if r.status<>'active' then return elf_arcade_private.snow_ack(r,coalesce((elf_arcade_private.snow_state(r.id)->>'districts')::int,0)-1);end if;
 if not elf_arcade_private.is_open() then r:=elf_arcade_private.snow_settle(r,ts,true);return elf_arcade_private.snow_ack(r,coalesce((elf_arcade_private.snow_state(r.id)->>'districts')::int,0)-1);end if;
 -- Resume is an explicit new run of only the unverified district: no speed bonus.
 insert into elf_arcade_private.snow_district_flags values(r.id,true,ts)
 on conflict(attempt_id) do update set restarted=true,started_at=excluded.started_at;
 update elf_arcade_private.attempts set expires_at=greatest(expires_at,ts+interval '2 hours 15 minutes'),last_verify_at=null,failures=0 where id=r.id returning * into r;
 return elf_arcade_private.snow_ack(r,coalesce((elf_arcade_private.snow_state(r.id)->>'districts')::int,0)-1);
end $$;
create function elf_arcade_private.snow_prepare(r elf_arcade_private.attempts,a uuid,ts timestamptz) returns jsonb language plpgsql security definer set search_path='' as $$
declare st jsonb;roundstart timestamptz;restarted_flag boolean;
begin
 st:=elf_arcade_private.snow_state(r.id);
 if r.status='finished' then return jsonb_build_object('status','finished','attempt_id',r.id,'actor_id',a,'session_id',auth.jwt()->>'session_id','challenge',r.challenge,'state',st,'elapsed_ms',0);end if;
 if r.status<>'active' then return jsonb_build_object('status',r.status);end if;
 if elf_arcade_private.pause_is_open(r.id) then return elf_arcade_private.pause_block(r,ts);end if;
 if not elf_arcade_private.is_open() then r:=elf_arcade_private.snow_settle(r,ts,true);return jsonb_build_object('status','finished','district_result',elf_arcade_private.snow_ack(r,coalesce((st->>'districts')::int,0)-1));end if;
 -- A pending saved proof can still confirm after an inactive lease; explicit
 -- resume instead starts the incomplete district again with bonus disabled.
 if not exists(select 1 from elf_arcade_private.games g where g.id=r.game_id and g.validator=r.validator and elf_arcade_private.game_ranked(g)) then raise exception 'Ranked replay unavailable';end if;
 if r.last_verify_at>ts-interval '1 second' then raise exception 'Wait before retrying verification';end if;
 select restarted,started_at into restarted_flag,roundstart from elf_arcade_private.snow_district_flags where attempt_id=r.id;
 roundstart:=coalesce(roundstart,r.started_at);
 update elf_arcade_private.attempts set expires_at=greatest(expires_at,ts+interval '15 minutes'),last_verify_at=ts,failures=least(failures+1,8) where id=r.id;
 return jsonb_build_object('status','active','attempt_id',r.id,'actor_id',a,'session_id',auth.jwt()->>'session_id','challenge',r.challenge,'state',st,'epoch',roundstart,'elapsed_ms',elf_arcade_private.active_ms_between(r.id,roundstart,ts));
end $$;
create function public.elf_arcade_commit_snow_district(p_attempt_id uuid,p_actor uuid,p_session uuid,p_trace jsonb,p_state jsonb,p_score int,p_ticks int,p_objective int,p_reward_ticks int,p_terminal text,p_epoch timestamptz)
returns jsonb language plpgsql security definer set search_path='' as $$
declare r elf_arcade_private.attempts;prior elf_arcade_private.snow_districts;prev elf_arcade_private.snow_districts;st jsonb;idx int;ts timestamptz;h bytea;rt int;roundstart timestamptz;restart boolean;
begin
 if p_actor is null or p_session is null or not exists(select 1 from auth.sessions where id=p_session and user_id=p_actor and (not_after is null or not_after>now()))
 or exists(select 1 from auth.users where id=p_actor and raw_app_meta_data->>'elf_force_password_change'='true')
 or elf_admin_private.moderation_state(p_actor)->>'status'<>'active' then raise exception 'Competitor session unavailable' using errcode='42501';end if;
 if exists(select 1 from public.elf_family_pins where player_id=p_actor) or exists(select 1 from public.elf_family_members where parent_id=p_actor or child_id=p_actor) then
  if not exists(select 1 from public.elf_family_play_sessions p join public.elf_family_devices d on d.token_hash=p.device_hash where p.session_id=p_session and p.player_id=p_actor and d.expires_at>now()) then raise exception 'Unlock your competitor profile first' using errcode='42501';end if;
 end if;
 perform pg_advisory_xact_lock(hashtextextended(p_actor::text,715));
 select * into r from elf_arcade_private.attempts where id=p_attempt_id and player_id=p_actor for update;
 if not found or r.game_id<>'snow-shoveller' or r.validator<>'snow-campaign-replay-v2' or r.challenge->>'rules' is distinct from 'district-ledger-v2' then raise exception 'Attempt unavailable' using errcode='42501';end if;
 if p_trace is null or jsonb_typeof(p_trace) is distinct from 'object' or octet_length(p_trace::text)>1048576
 or not(p_trace ?& array['district','ticks','controls']) or p_trace-array['district','ticks','controls']<>'{}'::jsonb
 or not elf_arcade_private.extended_int(p_trace->'district',0,9) or not elf_arcade_private.extended_int(p_trace->'ticks',1,(r.challenge->>'max_district_ticks')::int)
 or jsonb_typeof(p_trace->'controls') is distinct from 'string' or length(p_trace->>'controls')<>(p_trace->>'ticks')::int*4 or (p_trace->>'controls')!~'^[A-Za-z0-9_-]+$' then raise exception 'Invalid snow district proof';end if;
 idx:=(p_trace->>'district')::int;h:=sha256(convert_to(p_trace::text,'UTF8'));
 select * into prev from elf_arcade_private.snow_districts where attempt_id=r.id and district=idx;
 if found then
  if prev.proof_hash<>h then raise exception 'District proof already used';end if;
  return elf_arcade_private.snow_ack(r,idx);
 end if;
 if r.status<>'active' then raise exception 'District no longer active';end if;
 ts:=clock_timestamp();
 if r.expires_at<=ts or not elf_arcade_private.is_open() or elf_arcade_private.pause_is_open(r.id) then raise exception 'District no longer active';end if;
 if r.last_verify_at is null or r.last_verify_at<ts-interval '2 minutes' then raise exception 'Verification unavailable';end if;
 select * into prior from elf_arcade_private.snow_districts where attempt_id=r.id order by district desc limit 1;
 if idx<>coalesce(prior.district+1,0) then raise exception 'District submitted out of sequence';end if;
 select started_at,restarted into roundstart,restart from elf_arcade_private.snow_district_flags where attempt_id=r.id;
 roundstart:=coalesce(roundstart,r.started_at);
 if p_epoch is distinct from roundstart or p_ticks is null or p_ticks<>(p_trace->>'ticks')::int or p_ticks*1000.0/20>elf_arcade_private.active_ms_between(r.id,roundstart,ts)+250
 or p_reward_ticks is null or p_reward_ticks not between 0 and p_ticks
 or p_score is null or p_score not between coalesce(prior.score,0) and 500000
 or p_objective is null or p_objective not between coalesce(prior.objective,0) and 1000000
 or p_terminal is distinct from (case when idx=9 then 'campaign_clear' else 'district_clear' end)
 or p_state is null or jsonb_typeof(p_state) is distinct from 'object' or octet_length(p_state::text)>=16384
 or not(p_state ?& array['districts','banked','ticks','delivered','coins','fraction','up','saved','direction','helpers'])
 or p_state-array['districts','banked','ticks','delivered','coins','fraction','up','saved','direction','helpers']<>'{}'::jsonb
 or p_state->'districts' is distinct from to_jsonb(idx+1)
 or p_state->'ticks' is distinct from to_jsonb(coalesce((prior.checkpoint->>'ticks')::int,0)+p_ticks)
 or p_state->'banked' is distinct from to_jsonb(p_score)
 or not elf_arcade_private.extended_int(p_state->'delivered',0,1000000)
 or jsonb_typeof(p_state->'helpers') is distinct from 'array' or jsonb_array_length(p_state->'helpers')>20
 or p_objective<>(p_state->>'delivered')::int+jsonb_array_length(p_state->'helpers')
 or jsonb_typeof(p_state->'up') is distinct from 'object' or jsonb_typeof(p_state->'saved') is distinct from 'array'
 or jsonb_typeof(p_state->'direction') is distinct from 'array' or jsonb_array_length(p_state->'direction')<>2 then raise exception 'Invalid verified snow checkpoint';end if;
 rt:=coalesce(prior.reward_ticks,0)+p_reward_ticks;
 insert into elf_arcade_private.snow_districts values(r.id,idx,h,p_state,p_score,p_objective,rt,ts);
 insert into elf_arcade_private.snow_district_flags values(r.id,false,ts)
 on conflict(attempt_id) do update set restarted=false,started_at=excluded.started_at;
 update elf_arcade_private.attempts set expires_at=greatest(expires_at,ts+interval '2 hours 15 minutes'),failures=0 where id=r.id returning * into r;
 if idx=9 then r:=elf_arcade_private.snow_settle(r,ts,false);end if;
 return elf_arcade_private.snow_ack(r,idx);
end $$;
do $patch$
declare p record;src text;occ int;target regprocedure;
begin
 for p in select * from (values
 ('elf_arcade_private.indexed_game(text)',1,$o$and v<>'knockdown-endurance-replay-v2'$o$,$n$and v<>'knockdown-endurance-replay-v2' and v<>'snow-campaign-replay-v2'$n$),
 ('elf_arcade_private.score_policy(text,text)',1,$o$('snow-shoveller','snow-shoveller-replay-v1','native',1500,0,0),$o$,$n$('snow-shoveller','snow-shoveller-replay-v1','native',1500,0,0),('snow-shoveller','snow-campaign-replay-v2','native',1500,0,0),$n$),
 ('elf_arcade_private.challenge(text)',1,$o$when 'snow-shoveller-replay-v1' then$o$,$n$when 'snow-campaign-replay-v2' then return jsonb_build_object('version','snow-campaign-replay-v2','rules','district-ledger-v2','seed',floor(random()*4294967296)::bigint,'max_district_ticks',144000,'tick_hz',20,'max_bytes',1048576);
 when 'snow-shoveller-replay-v1' then$n$),
 ('elf_arcade_private.current_arcade_catalog_policy(text,text)',1,$o$when p_validator='knockdown-endurance-replay-v2'$o$,$n$when p_validator='snow-campaign-replay-v2' and p_game='snow-shoveller' then jsonb_build_object('rules','district-ledger-v2') when p_validator='knockdown-endurance-replay-v2'$n$),
 ('elf_arcade_private.reward_descriptor(elf_arcade_private.attempts)',1,$o$select case when r.validator='knockdown-endurance-replay-v2'$o$,$n$select case when r.validator='snow-campaign-replay-v2' then elf_arcade_private.current_arcade_catalog_policy(r.game_id,r.validator)||jsonb_build_object('ranked_week',r.challenge->>'ranked_week') when r.validator='knockdown-endurance-replay-v2'$n$),
 ('elf_arcade_private.fair_puzzle_points(elf_arcade_private.attempts,jsonb,integer,boolean)',1,$o$begin
 if r.validator='knockdown-endurance-replay-v2'$o$,$n$begin
 if r.validator='snow-campaign-replay-v2' then return case when eligible and p_score>=0 then (p_score::bigint*10/1500)::int else 0 end;end if;
 if r.validator='knockdown-endurance-replay-v2'$n$),
 ('public.elf_arcade_level_leaderboard(text,int,bigint)',1,$o$and (g.id<>'snowball-knockdown'$o$,$n$and (g.id<>'snow-shoveller' or r.validator=g.validator) and (g.id<>'snowball-knockdown'$n$),
 ('elf_arcade_private.finish_receipt(elf_arcade_private.attempts)',2,$o$and (r.game_id<>'snowball-knockdown'$o$,$n$and (r.game_id<>'snow-shoveller' or t.validator=r.validator) and (r.game_id<>'snowball-knockdown'$n$),
 ('elf_arcade_private.finish_receipt(elf_arcade_private.attempts)',1,$o$||elf_arcade_private.balance(r.player_id)$o$,$n$||case when r.validator='snow-campaign-replay-v2' then jsonb_build_object('interrupted',r.trace->'interrupted','districts',r.trace->'districts','verified_ticks',r.trace->'ticks') else '{}'::jsonb end
 ||elf_arcade_private.balance(r.player_id)$n$),
 ('public.elf_arcade_prepare_replay(uuid)',1,$o$'snow-shoveller-replay-v1','crossing-replay-v1'$o$,$n$'snow-shoveller-replay-v1','snow-campaign-replay-v2','crossing-replay-v1'$n$),
 ('public.elf_arcade_prepare_replay(uuid)',1,$o$if r.status='finished' and r.validator='knockdown-endurance-replay-v2'$o$,$n$if r.validator='snow-campaign-replay-v2' then return elf_arcade_private.snow_prepare(r,a,clock_timestamp());end if;
 if r.status='finished' and r.validator='knockdown-endurance-replay-v2'$n$),
 ('public.elf_arcade_prepare_replay(uuid)',1,$o$(id='snowball-knockdown' and validator='knockdown-endurance-replay-v2'$o$,$n$(id='snow-shoveller' and validator='snow-campaign-replay-v2' and r.validator='snow-shoveller-replay-v1') or (id='snowball-knockdown' and validator='knockdown-endurance-replay-v2'$n$),
 ('public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int)',1,$o$(id='snowball-knockdown' and validator='knockdown-endurance-replay-v2'$o$,$n$(id='snow-shoveller' and validator='snow-campaign-replay-v2' and r.validator='snow-shoveller-replay-v1') or (id='snowball-knockdown' and validator='knockdown-endurance-replay-v2'$n$),
 ('public.elf_arcade_finish(uuid,jsonb)',1,$o$'snow-shoveller-replay-v1','crossing-replay-v1'$o$,$n$'snow-shoveller-replay-v1','snow-campaign-replay-v2','crossing-replay-v1'$n$),
 ('public.elf_arcade_resume(uuid)',1,$o$if r.status='active' and r.validator='knockdown-endurance-replay-v2'$o$,$n$if r.validator='snow-campaign-replay-v2' then return elf_arcade_private.snow_resume(r,clock_timestamp());end if;
 if r.status='active' and r.validator='knockdown-endurance-replay-v2'$n$),
 ('public.elf_arcade_abandon(uuid)',1,$o$if r.status='active' and r.validator='knockdown-endurance-replay-v2'$o$,$n$if r.status='active' and r.validator='snow-campaign-replay-v2' then
 r:=elf_arcade_private.snow_settle(r,clock_timestamp(),true);return elf_arcade_private.snow_ack(r,coalesce((elf_arcade_private.snow_state(r.id)->>'districts')::int,0)-1);end if;
 if r.status='active' and r.validator='knockdown-endurance-replay-v2'$n$),
 ('public.elf_arcade_start_level(text,uuid,bigint)',1,$o$update elf_arcade_private.attempts set status='expired' where player_id=a$o$,$n$for r in select * from elf_arcade_private.attempts where player_id=a and status='active' and validator='snow-campaign-replay-v2' and (expires_at<=ts or elf_arcade_private.pause_deadline(id,expires_at)<=ts) for update loop
  perform elf_arcade_private.snow_settle(r,ts,true);
 end loop;
 update elf_arcade_private.attempts set status='expired' where player_id=a$n$),
 ('public.elf_arcade_start_level(text,uuid,bigint)',1,$o$g.validator in ('stack-replay-v1','cookie-co-replay-v1')$o$,$n$g.validator in ('stack-replay-v1','cookie-co-replay-v1','snow-campaign-replay-v2')$n$)
 ) as x(sig,n,old_text,new_text)
 loop
 target:=to_regprocedure(p.sig);if target is null then raise exception 'Snow district prerequisite missing: %',p.sig;end if;
 src:=pg_get_functiondef(target);occ:=(length(src)-length(replace(src,p.old_text,'')))/length(p.old_text);
 if occ<>p.n then raise exception 'Snow district migration incompatible % expected % found %',p.sig,p.n,occ;end if;
 execute replace(src,p.old_text,p.new_text);
 end loop;
end $patch$;
insert into elf_arcade_private.ranked_week_challenges(game_id,validator,week_start,challenge,initial_secret)
select game_id,'snow-campaign-replay-v2',week_start,(challenge-'max_ticks')||jsonb_build_object('version','snow-campaign-replay-v2','rules','district-ledger-v2','max_district_ticks',144000,'tick_hz',20,'max_bytes',1048576),initial_secret
from elf_arcade_private.ranked_week_challenges where game_id='snow-shoveller' and validator='snow-shoveller-replay-v1' and week_start>=elf_arcade_private.uk_week(now())
on conflict(game_id,validator,week_start) do nothing;
update elf_arcade_private.games set validator='snow-campaign-replay-v2' where id='snow-shoveller' and validator='snow-shoveller-replay-v1';
revoke all on function elf_arcade_private.snow_state(uuid),elf_arcade_private.snow_settle(elf_arcade_private.attempts,timestamptz,boolean),elf_arcade_private.snow_ack(elf_arcade_private.attempts,int),elf_arcade_private.snow_resume(elf_arcade_private.attempts,timestamptz),elf_arcade_private.snow_prepare(elf_arcade_private.attempts,uuid,timestamptz),public.elf_arcade_commit_snow_district(uuid,uuid,uuid,jsonb,jsonb,int,int,int,int,text,timestamptz) from public,anon,authenticated,service_role;
grant execute on function public.elf_arcade_commit_snow_district(uuid,uuid,uuid,jsonb,jsonb,int,int,int,int,text,timestamptz) to service_role;
commit;
