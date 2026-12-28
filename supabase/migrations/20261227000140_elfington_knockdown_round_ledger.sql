-- Knockdown: one independently verified terminal round per durable checkpoint.
-- No whole-run timer. Keep historical v1 challenges, results and payouts.
begin;
create table elf_arcade_private.knockdown_rounds(
 attempt_id uuid not null references elf_arcade_private.attempts(id) on delete cascade,
 round_index int not null check(round_index between 0 and 100000),
 proof_hash bytea not null check(octet_length(proof_hash)=32),
 terminal text not null check(terminal in ('cleared','out-of-shots')),
 score int not null check(score>=0),
 objective int not null check(objective>=0),
 ticks int not null check(ticks>0),
 cleared_rounds int not null check(cleared_rounds>=0),
 accepted_at timestamptz not null,
 primary key(attempt_id,round_index)
);
alter table elf_arcade_private.knockdown_rounds enable row level security;
revoke all on elf_arcade_private.knockdown_rounds from public,anon,authenticated,service_role;

create function elf_arcade_private.knockdown_state(a uuid) returns jsonb
language sql stable security definer set search_path='' as $$
 select coalesce((select jsonb_build_object('next_round',round_index+1,'score',score,'objective',objective,'cleared_rounds',cleared_rounds,'ticks',ticks)
 from elf_arcade_private.knockdown_rounds where attempt_id=a order by round_index desc limit 1),
 '{"next_round":0,"score":0,"objective":0,"cleared_rounds":0,"ticks":0}'::jsonb)
$$;
create function elf_arcade_private.knockdown_settle(r elf_arcade_private.attempts, ts timestamptz, interrupted boolean)
returns elf_arcade_private.attempts language plpgsql security definer set search_path='' as $$
declare st jsonb:=elf_arcade_private.knockdown_state(r.id);raw int:=(st->>'score')::int;
begin
 if r.status<>'active' then return r;end if;
 if r.validator<>'knockdown-endurance-replay-v2' or r.challenge->>'rules' is distinct from 'round-ledger-v2' then raise exception 'Knockdown round rules unavailable';end if;
 return elf_arcade_private.complete_ranked(r,raw,st||jsonb_build_object('verifier',r.validator,'rules','round-ledger-v2','terminal',case when interrupted then 'interrupted' else 'out-of-shots' end,'interrupted',interrupted),ts,raw>=300 and (st->>'objective')::int>=3);
end $$;
create function elf_arcade_private.knockdown_ack(r elf_arcade_private.attempts, idx int)
returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('status',r.status,'attempt_id',r.id,'challenge',r.challenge,'state',elf_arcade_private.knockdown_state(r.id),'ack_round',idx)
 ||case when r.status='finished' then jsonb_build_object('result',elf_arcade_private.finish_receipt(r)) else '{}'::jsonb end
$$;
create function public.elf_arcade_commit_knockdown_round(p_attempt_id uuid,p_actor uuid,p_session uuid,p_trace jsonb,p_score int,p_ticks int,p_objective int)
returns jsonb language plpgsql security definer set search_path='' as $$
declare r elf_arcade_private.attempts;prev elf_arcade_private.knockdown_rounds;st jsonb;idx int;ts timestamptz;h bytea;term text;totalticks int;totalscore int;totalobjective int;cleared int;roundstart timestamptz;
begin
 if p_actor is null or p_session is null or not exists(select 1 from auth.sessions where id=p_session and user_id=p_actor and (not_after is null or not_after>now()))
 or exists(select 1 from auth.users where id=p_actor and raw_app_meta_data->>'elf_force_password_change'='true')
 or elf_admin_private.moderation_state(p_actor)->>'status'<>'active' then raise exception 'Competitor session unavailable' using errcode='42501';end if;
 if exists(select 1 from public.elf_family_pins where player_id=p_actor) or exists(select 1 from public.elf_family_members where parent_id=p_actor or child_id=p_actor) then
  if not exists(select 1 from public.elf_family_play_sessions p join public.elf_family_devices d on d.token_hash=p.device_hash where p.session_id=p_session and p.player_id=p_actor and d.expires_at>now()) then raise exception 'Unlock your competitor profile first' using errcode='42501';end if;
 end if;
 perform pg_advisory_xact_lock(hashtextextended(p_actor::text,715));
 select * into r from elf_arcade_private.attempts where id=p_attempt_id and player_id=p_actor for update;
 if not found or r.game_id<>'snowball-knockdown' or r.validator<>'knockdown-endurance-replay-v2' or r.challenge->>'rules' is distinct from 'round-ledger-v2' then raise exception 'Attempt unavailable' using errcode='42501';end if;
 if p_trace is null or jsonb_typeof(p_trace) is distinct from 'object' or octet_length(p_trace::text)>4096
 or not (p_trace ?& array['round','ticks','shots','terminal']) or p_trace-array['round','ticks','shots','terminal']<>'{}'::jsonb
 or not elf_arcade_private.valid_int(p_trace->'round',0,100000) or not elf_arcade_private.valid_int(p_trace->'ticks',1,3600)
 or jsonb_typeof(p_trace->'shots') is distinct from 'array' or jsonb_array_length(p_trace->'shots') not between 1 and 6
 or not coalesce(p_trace->>'terminal' in ('cleared','out-of-shots'),false)
 or p_score is null or p_score not between 0 and 100000 or p_ticks is null or p_ticks not between 1 and 3600
 or abs(p_ticks-(p_trace->>'ticks')::int)>30 or p_objective is null or p_objective not between 0 and 1000 then raise exception 'Invalid verified knockdown round';end if;
 idx:=(p_trace->>'round')::int;term:=p_trace->>'terminal';h:=sha256(convert_to(p_trace::text,'UTF8'));
 select * into prev from elf_arcade_private.knockdown_rounds where attempt_id=r.id and round_index=idx;
 if found then
  if prev.proof_hash<>h then raise exception 'Round proof already used';end if;
  return elf_arcade_private.knockdown_ack(r,idx);
 end if;
 if r.status<>'active' then raise exception 'Round no longer active';end if;
 ts:=clock_timestamp();
 if r.expires_at<=ts or not elf_arcade_private.is_open() or elf_arcade_private.pause_is_open(r.id) then raise exception 'Round no longer active';end if;
 if r.last_verify_at is null or r.last_verify_at<ts-interval '2 minutes'
 or not exists(select 1 from elf_arcade_private.games g where g.id=r.game_id and g.validator=r.validator and elf_arcade_private.game_ranked(g)) then raise exception 'Verification unavailable';end if;
 st:=elf_arcade_private.knockdown_state(r.id);
 if idx<>(st->>'next_round')::int then raise exception 'Round submitted out of sequence';end if;
 select accepted_at into roundstart from elf_arcade_private.knockdown_rounds where attempt_id=r.id and round_index=idx-1;
 if roundstart is null then roundstart:=r.started_at;end if;
 totalticks:=(st->>'ticks')::int+p_ticks;
 if p_ticks*1000.0/60>elf_arcade_private.active_ms_between(r.id,roundstart,ts)+750
 or totalticks*1000.0/60>elf_arcade_private.active_ms_between(r.id,r.started_at,ts)+750 then raise exception 'Round verification too early';end if;
 totalscore:=(st->>'score')::int+p_score;totalobjective:=(st->>'objective')::int+p_objective;cleared:=(st->>'cleared_rounds')::int+(case when term='cleared' then 1 else 0 end);
 insert into elf_arcade_private.knockdown_rounds values(r.id,idx,h,term,totalscore,totalobjective,totalticks,cleared,ts);
 update elf_arcade_private.attempts set expires_at=greatest(expires_at,ts+interval '2 hours'),failures=0 where id=r.id returning * into r;
 if term='out-of-shots' then r:=elf_arcade_private.knockdown_settle(r,ts,false);end if;
 return elf_arcade_private.knockdown_ack(r,idx);
end $$;
-- Guarded replacements against exact preceding schema. No old challenge or receipt rewrites.
do $patch$
declare p record;src text;occ int;target regprocedure;
begin
 for p in select * from (values
 ('elf_arcade_private.indexed_game(text)',1,$o$and v<>'letter-sort-v1'$o$,$n$and v<>'letter-sort-v1' and v<>'knockdown-endurance-replay-v2'$n$),
 ('elf_arcade_private.score_policy(text,text)',1,$o$('snowball-knockdown','knockdown-replay-v1','native',3000,0,0),$o$,$n$('snowball-knockdown','knockdown-replay-v1','native',3000,0,0),('snowball-knockdown','knockdown-endurance-replay-v2','native',3000,0,0),$n$),
 ('elf_arcade_private.challenge(text)',1,$o$when 'knockdown-replay-v1' then$o$,$n$when 'knockdown-endurance-replay-v2' then return jsonb_build_object('version','knockdown-endurance-replay-v2','rules','round-ledger-v2','seed',floor(random()*4294967296)::bigint,'max_round_ticks',3600,'max_round_bytes',4096,'tick_hz',60);
 when 'knockdown-replay-v1' then$n$),
 ('elf_arcade_private.current_arcade_catalog_policy(text,text)',1,$o$then jsonb_build_object('rules','endurance-v2') else '{}'::jsonb end$o$,$n$then jsonb_build_object('rules','endurance-v2') when p_validator='knockdown-endurance-replay-v2' and p_game='snowball-knockdown' then jsonb_build_object('rules','round-ledger-v2') else '{}'::jsonb end$n$),
 ('elf_arcade_private.reward_descriptor(elf_arcade_private.attempts)',1,$o$select case when (r.validator='ski-endurance-replay-v2'$o$,$n$select case when r.validator='knockdown-endurance-replay-v2' then elf_arcade_private.current_arcade_catalog_policy(r.game_id,r.validator)||jsonb_build_object('ranked_week',r.challenge->>'ranked_week') when (r.validator='ski-endurance-replay-v2'$n$),
 ('elf_arcade_private.fair_puzzle_points(elf_arcade_private.attempts,jsonb,integer,boolean)',1,$o$begin
 if$o$,$n$begin
 if r.validator='knockdown-endurance-replay-v2' then return case when eligible and p_score>=0 then (p_score::bigint*10/3000)::int else 0 end;end if;
 if$n$),
 ('public.elf_arcade_level_leaderboard(text,int,bigint)',1,$o$and (g.id<>'tiny-ski-run'$o$,$n$and (g.id<>'snowball-knockdown' or r.validator=g.validator) and (g.id<>'tiny-ski-run'$n$),
 ('elf_arcade_private.finish_receipt(elf_arcade_private.attempts)',2,$o$and (r.game_id<>'tiny-ski-run'$o$,$n$and (r.game_id<>'snowball-knockdown' or t.validator=r.validator) and (r.game_id<>'tiny-ski-run'$n$),
 ('elf_arcade_private.finish_receipt(elf_arcade_private.attempts)',1,$o$||elf_arcade_private.balance(r.player_id)$o$,$n$||case when r.validator='knockdown-endurance-replay-v2' then jsonb_build_object('interrupted',r.trace->'interrupted','cleared_rounds',r.trace->'cleared_rounds','verified_ticks',r.trace->'ticks') else '{}'::jsonb end
 ||elf_arcade_private.balance(r.player_id)$n$),
 ('public.elf_arcade_prepare_replay(uuid)',1,$o$'knockdown-replay-v1','bubble-replay-v1'$o$,$n$'knockdown-replay-v1','knockdown-endurance-replay-v2','bubble-replay-v1'$n$),
 ('public.elf_arcade_prepare_replay(uuid)',1,$o$if r.status='finished' then return jsonb_build_object('status','finished','result',elf_arcade_private.finish_receipt(r));end if;$o$,$n$if r.status='finished' and r.validator='knockdown-endurance-replay-v2' then return jsonb_build_object('status','finished','attempt_id',r.id,'actor_id',a,'session_id',auth.jwt()->>'session_id','challenge',r.challenge,'elapsed_ms',elf_arcade_private.active_ms_between(r.id,r.started_at,r.completed_at));end if;
 if r.status='finished' then return jsonb_build_object('status','finished','result',elf_arcade_private.finish_receipt(r));end if;$n$),
 ('public.elf_arcade_prepare_replay(uuid)',1,$o$if r.expires_at<=ts or not elf_arcade_private.is_open() then update$o$,$n$if (r.expires_at<=ts or not elf_arcade_private.is_open()) and r.validator='knockdown-endurance-replay-v2' then
 r:=elf_arcade_private.knockdown_settle(r,ts,true);return jsonb_build_object('status','finished','round_result',elf_arcade_private.knockdown_ack(r,(elf_arcade_private.knockdown_state(r.id)->>'next_round')::int-1));end if;
 if r.expires_at<=ts or not elf_arcade_private.is_open() then update$n$),
 ('public.elf_arcade_prepare_replay(uuid)',1,$o$if r.failures>=8 then$o$,$n$if r.failures>=8 and r.validator<>'knockdown-endurance-replay-v2' then$n$),
 ('public.elf_arcade_prepare_replay(uuid)',1,$o$failures=failures+1$o$,$n$failures=case when r.validator='knockdown-endurance-replay-v2' then least(failures+1,8) else failures+1 end$n$),
 ('public.elf_arcade_prepare_replay(uuid)',1,$o$(id='tiny-ski-run' and validator='ski-endurance-replay-v2' and r.validator='ski-replay-v1')$o$,$n$(id='snowball-knockdown' and validator='knockdown-endurance-replay-v2' and r.validator='knockdown-replay-v1') or (id='tiny-ski-run' and validator='ski-endurance-replay-v2' and r.validator='ski-replay-v1')$n$),
 ('public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int)',1,$o$(id='tiny-ski-run' and validator='ski-endurance-replay-v2' and r.validator='ski-replay-v1')$o$,$n$(id='snowball-knockdown' and validator='knockdown-endurance-replay-v2' and r.validator='knockdown-replay-v1') or (id='tiny-ski-run' and validator='ski-endurance-replay-v2' and r.validator='ski-replay-v1')$n$),
 ('public.elf_arcade_finish(uuid,jsonb)',1,$o$'knockdown-replay-v1','bubble-replay-v1'$o$,$n$'knockdown-replay-v1','knockdown-endurance-replay-v2','bubble-replay-v1'$n$),
 ('public.elf_arcade_resume(uuid)',1,$o$if r.status='active' and (r.expires_at<=clock_timestamp()$o$,$n$if r.status='active' and r.validator='knockdown-endurance-replay-v2' then
 r:=elf_arcade_private.knockdown_settle(r,clock_timestamp(),true);return elf_arcade_private.action_result(r);end if;
 if r.status='active' and (r.expires_at<=clock_timestamp()$n$),
 ('public.elf_arcade_abandon(uuid)',1,$o$if r.status='active' then update$o$,$n$if r.status='active' and r.validator='knockdown-endurance-replay-v2' then
 r:=elf_arcade_private.knockdown_settle(r,clock_timestamp(),true);return elf_arcade_private.action_result(r);end if;
 if r.status='active' then update$n$),
 ('public.elf_arcade_start_level(text,uuid,bigint)',1,$o$update elf_arcade_private.attempts set status='expired' where player_id=a$o$,$n$for r in select * from elf_arcade_private.attempts where player_id=a and status='active' and validator='knockdown-endurance-replay-v2' and (expires_at<=ts or elf_arcade_private.pause_deadline(id,expires_at)<=ts) for update loop
  perform elf_arcade_private.knockdown_settle(r,ts,true);
 end loop;
 update elf_arcade_private.attempts set status='expired' where player_id=a$n$)
 ) as x(sig,n,old_text,new_text)
 loop
 target:=to_regprocedure(p.sig);if target is null then raise exception 'Knockdown prerequisite missing: %',p.sig;end if;
 src:=pg_get_functiondef(target);occ:=(length(src)-length(replace(src,p.old_text,'')))/length(p.old_text);
 if occ<>p.n then raise exception 'Knockdown migration incompatible % expected % found %',p.sig,p.n,occ;end if;
 execute replace(src,p.old_text,p.new_text);
 end loop;
end $patch$;
insert into elf_arcade_private.ranked_week_challenges(game_id,validator,week_start,challenge,initial_secret)
select game_id,'knockdown-endurance-replay-v2',week_start,(challenge-'max_ticks'-'max_rounds')||jsonb_build_object('version','knockdown-endurance-replay-v2','rules','round-ledger-v2','max_round_ticks',3600,'max_round_bytes',4096,'tick_hz',60),initial_secret
from elf_arcade_private.ranked_week_challenges where game_id='snowball-knockdown' and validator='knockdown-replay-v1' and week_start>=elf_arcade_private.uk_week(now())
on conflict(game_id,validator,week_start) do nothing;
update elf_arcade_private.games set validator='knockdown-endurance-replay-v2' where id='snowball-knockdown' and validator='knockdown-replay-v1';
revoke all on function elf_arcade_private.knockdown_state(uuid),elf_arcade_private.knockdown_settle(elf_arcade_private.attempts,timestamptz,boolean),elf_arcade_private.knockdown_ack(elf_arcade_private.attempts,int),public.elf_arcade_commit_knockdown_round(uuid,uuid,uuid,jsonb,int,int,int) from public,anon,authenticated,service_role;
grant execute on function public.elf_arcade_commit_knockdown_round(uuid,uuid,uuid,jsonb,int,int,int) to service_role;
commit;
