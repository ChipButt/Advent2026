-- Syrup Sort continuous deterministic boards with durable verified banking.
begin;
create table elf_arcade_private.syrup_boards(
 attempt_id uuid not null references elf_arcade_private.attempts(id) on delete cascade,
 board_index int not null check(board_index between 1 and 1000000),
 proof_hash bytea not null check(octet_length(proof_hash)=32),
 terminal text not null check(terminal in ('cleared','out-of-pours','deadlock')),
 score int not null check(score>=0),cleared_boards int not null check(cleared_boards>=0),
 accepted_at timestamptz not null,
 primary key(attempt_id,board_index)
);
alter table elf_arcade_private.syrup_boards enable row level security;
revoke all on elf_arcade_private.syrup_boards from public,anon,authenticated,service_role;
create function elf_arcade_private.syrup_state(a uuid) returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce((select jsonb_build_object('next_board',board_index+1,'score',score,'cleared_boards',cleared_boards) from elf_arcade_private.syrup_boards where attempt_id=a order by board_index desc limit 1),'{"next_board":1,"score":0,"cleared_boards":0}'::jsonb)
$$;
create function elf_arcade_private.syrup_settle(r elf_arcade_private.attempts,ts timestamptz,interrupted boolean) returns elf_arcade_private.attempts language plpgsql security definer set search_path='' as $$
declare st jsonb:=elf_arcade_private.syrup_state(r.id);raw int:=(st->>'score')::int;term text;
begin
 if r.status<>'active' then return r;end if;
 if r.validator<>'potion-sort-endurance-v2' or r.challenge->>'rules' is distinct from 'board-ledger-v2' then raise exception 'Syrup rules unavailable';end if;
 select terminal into term from elf_arcade_private.syrup_boards where attempt_id=r.id order by board_index desc limit 1;
 return elf_arcade_private.complete_ranked(r,raw,st||jsonb_build_object('verifier',r.validator,'rules','board-ledger-v2','interrupted',interrupted,'terminal',case when interrupted then 'interrupted' else term end),ts,(st->>'cleared_boards')::int>0);
end $$;
create function elf_arcade_private.syrup_ack(r elf_arcade_private.attempts,idx int) returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('status',r.status,'attempt_id',r.id,'game_id',r.game_id,'challenge',r.challenge,'state',elf_arcade_private.syrup_state(r.id),'ack_board',idx,'expires_at',r.expires_at,'reward_policy',elf_arcade_private.reward_descriptor(r))
 ||case when r.status='finished' then jsonb_build_object('result',elf_arcade_private.finish_receipt(r)) else '{}'::jsonb end
$$;
create function elf_arcade_private.syrup_prepare(r elf_arcade_private.attempts,a uuid,ts timestamptz) returns jsonb language plpgsql security definer set search_path='' as $$
declare st jsonb:=elf_arcade_private.syrup_state(r.id);boardstart timestamptz;
begin
 if r.status='finished' then return jsonb_build_object('status','finished','attempt_id',r.id,'actor_id',a,'session_id',auth.jwt()->>'session_id','challenge',r.challenge,'state',st,'elapsed_ms',0);end if;
 if r.status<>'active' then return jsonb_build_object('status',r.status);end if;
 if elf_arcade_private.pause_is_open(r.id) then return elf_arcade_private.pause_block(r,ts);end if;
 if not elf_arcade_private.is_open() then r:=elf_arcade_private.syrup_settle(r,ts,true);return jsonb_build_object('status','finished','board_result',elf_arcade_private.syrup_ack(r,(st->>'next_board')::int-1));end if;
 if not exists(select 1 from elf_arcade_private.games g where g.id=r.game_id and g.validator=r.validator and elf_arcade_private.game_ranked(g)) then raise exception 'Ranked replay unavailable';end if;
 if r.last_verify_at>ts-interval '1 second' then raise exception 'Wait before retrying verification';end if;
 select accepted_at into boardstart from elf_arcade_private.syrup_boards where attempt_id=r.id order by board_index desc limit 1;
 boardstart:=coalesce(boardstart,r.started_at);
 update elf_arcade_private.attempts set expires_at=greatest(expires_at,ts+interval '15 minutes'),last_verify_at=ts,failures=least(failures+1,8) where id=r.id;
 return jsonb_build_object('status','active','attempt_id',r.id,'actor_id',a,'session_id',auth.jwt()->>'session_id','challenge',r.challenge,'state',st,'elapsed_ms',elf_arcade_private.active_ms_between(r.id,boardstart,ts));
end $$;
create function public.elf_arcade_commit_syrup_board(p_attempt_id uuid,p_actor uuid,p_session uuid,p_trace jsonb,p_points int,p_moves int,p_terminal text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare r elf_arcade_private.attempts;prev elf_arcade_private.syrup_boards;st jsonb;idx int;ts timestamptz;h bytea;boardstart timestamptz;elapsed int;
begin
 if p_actor is null or p_session is null or not exists(select 1 from auth.sessions where id=p_session and user_id=p_actor and (not_after is null or not_after>now()))
 or exists(select 1 from auth.users where id=p_actor and raw_app_meta_data->>'elf_force_password_change'='true')
 or elf_admin_private.moderation_state(p_actor)->>'status'<>'active' then raise exception 'Competitor session unavailable' using errcode='42501';end if;
 if exists(select 1 from public.elf_family_pins where player_id=p_actor) or exists(select 1 from public.elf_family_members where parent_id=p_actor or child_id=p_actor) then
  if not exists(select 1 from public.elf_family_play_sessions p join public.elf_family_devices d on d.token_hash=p.device_hash where p.session_id=p_session and p.player_id=p_actor and d.expires_at>now()) then raise exception 'Unlock your competitor profile first' using errcode='42501';end if;
 end if;
 perform pg_advisory_xact_lock(hashtextextended(p_actor::text,715));
 select * into r from elf_arcade_private.attempts where id=p_attempt_id and player_id=p_actor for update;

 if not found or r.game_id<>'christmas-potion-sort' or r.validator<>'potion-sort-endurance-v2' or r.challenge->>'rules' is distinct from 'board-ledger-v2' then raise exception 'Attempt unavailable' using errcode='42501';end if;
 if p_trace is null or jsonb_typeof(p_trace) is distinct from 'object' or octet_length(p_trace::text)>4096 or not (p_trace ?& array['board','pours']) or p_trace-array['board','pours']<>'{}'::jsonb
 or not elf_arcade_private.extended_int(p_trace->'board',1,1000000) or jsonb_typeof(p_trace->'pours') is distinct from 'array' or jsonb_array_length(p_trace->'pours') not between 1 and 50 then raise exception 'Invalid board proof';end if;
 idx:=(p_trace->>'board')::int;h:=sha256(convert_to(p_trace::text,'UTF8'));
 select * into prev from elf_arcade_private.syrup_boards where attempt_id=r.id and board_index=idx;
 if found then if prev.proof_hash<>h then raise exception 'Board proof already used';end if;return elf_arcade_private.syrup_ack(r,idx);end if;
 if r.status<>'active' then raise exception 'Board no longer active';end if;
 ts:=clock_timestamp();if ts>=r.expires_at or not elf_arcade_private.is_open() or elf_arcade_private.pause_is_open(r.id) then raise exception 'Board no longer active';end if;
 if r.last_verify_at is null or r.last_verify_at<ts-interval '2 minutes' then raise exception 'Verification unavailable';end if;
 st:=elf_arcade_private.syrup_state(r.id);if idx<>(st->>'next_board')::int then raise exception 'Board submitted out of sequence';end if;
 if p_moves is null or p_moves<>jsonb_array_length(p_trace->'pours') or p_terminal is null or p_terminal not in ('cleared','out-of-pours','deadlock') or p_points is null or p_points not between 0 and 50
 or (p_terminal='cleared' and p_points<1) or (p_terminal<>'cleared' and p_points<>0) then raise exception 'Invalid verified board result';end if;
 select accepted_at into boardstart from elf_arcade_private.syrup_boards where attempt_id=r.id order by board_index desc limit 1;boardstart:=coalesce(boardstart,r.started_at);
 elapsed:=elf_arcade_private.active_ms_between(r.id,boardstart,ts);
 if elapsed<p_moves*900 then return jsonb_build_object('status','too_early','retryable',true,'retry_after_ms',p_moves*900-elapsed);end if;
 insert into elf_arcade_private.syrup_boards values(r.id,idx,h,p_terminal,(st->>'score')::int+p_points,(st->>'cleared_boards')::int+(case when p_terminal='cleared' then 1 else 0 end),ts);
 update elf_arcade_private.attempts set expires_at=greatest(expires_at,ts+interval '2 hours'),failures=0 where id=r.id returning * into r;
 if p_terminal<>'cleared' then r:=elf_arcade_private.syrup_settle(r,ts,false);end if;
 return elf_arcade_private.syrup_ack(r,idx);
end $$;
do $patch$
declare p record;src text;occ int;target regprocedure;
begin
 for p in select * from (values
 ('elf_arcade_private.indexed_game(text)',1,$o$and v<>'snow-campaign-replay-v2'$o$,$n$and v<>'snow-campaign-replay-v2' and v<>'potion-sort-endurance-v2'$n$),
 ('elf_arcade_private.score_policy(text,text)',1,$o$('christmas-potion-sort','potion-sort-v1','verified_ms',100,180000,200),$o$,$n$('christmas-potion-sort','potion-sort-v1','verified_ms',100,180000,200),('christmas-potion-sort','potion-sort-endurance-v2','native',10,0,0),$n$),
 ('elf_arcade_private.challenge(text)',1,$o$when 'potion-sort-v1' then$o$,$n$when 'potion-sort-endurance-v2' then return jsonb_build_object('version','potion-sort-endurance-v2','rules','board-ledger-v2','seed',floor(random()*4294967296)::bigint,'max_pours',50);when 'potion-sort-v1' then$n$),
 ('elf_arcade_private.current_arcade_catalog_policy(text,text)',1,$o$when p_validator='snow-campaign-replay-v2'$o$,$n$when p_validator='potion-sort-endurance-v2' and p_game='christmas-potion-sort' then jsonb_build_object('rules','board-ledger-v2') when p_validator='snow-campaign-replay-v2'$n$),
 ('elf_arcade_private.reward_descriptor(elf_arcade_private.attempts)',1,$o$when r.validator='snow-campaign-replay-v2'$o$,$n$when r.validator='potion-sort-endurance-v2' then elf_arcade_private.current_arcade_catalog_policy(r.game_id,r.validator)||jsonb_build_object('ranked_week',r.challenge->>'ranked_week') when r.validator='snow-campaign-replay-v2'$n$),
 ('elf_arcade_private.fair_puzzle_points(elf_arcade_private.attempts,jsonb,integer,boolean)',1,$o$begin
 if r.validator='word-salad-v1'$o$,$n$begin
 if r.validator='potion-sort-endurance-v2' then return case when eligible and p_score>=0 then p_score else 0 end;end if;
 if r.validator='word-salad-v1'$n$),
 ('public.elf_arcade_level_leaderboard(text,int,bigint)',1,$o$and (g.id<>'snow-shoveller'$o$,$n$and (g.id<>'christmas-potion-sort' or r.validator=g.validator) and (g.id<>'snow-shoveller'$n$),
 ('elf_arcade_private.finish_receipt(elf_arcade_private.attempts)',2,$o$and (r.game_id<>'snow-shoveller'$o$,$n$and (r.game_id<>'christmas-potion-sort' or t.validator=r.validator) and (r.game_id<>'snow-shoveller'$n$),
 ('elf_arcade_private.finish_receipt(elf_arcade_private.attempts)',1,$o$||elf_arcade_private.balance(r.player_id)$o$,$n$||case when r.validator='potion-sort-endurance-v2' then jsonb_build_object('interrupted',r.trace->'interrupted','cleared_boards',r.trace->'cleared_boards','terminal',r.trace->'terminal') else '{}'::jsonb end||elf_arcade_private.balance(r.player_id)$n$),
 ('public.elf_arcade_prepare_replay(uuid)',1,$o$'knockdown-endurance-replay-v2','bubble-replay-v1'$o$,$n$'knockdown-endurance-replay-v2','potion-sort-endurance-v2','bubble-replay-v1'$n$),
 ('public.elf_arcade_prepare_replay(uuid)',1,$o$if r.validator='snow-campaign-replay-v2' then return elf_arcade_private.snow_prepare$o$,$n$if r.validator='potion-sort-endurance-v2' then return elf_arcade_private.syrup_prepare(r,a,clock_timestamp());end if;
 if r.validator='snow-campaign-replay-v2' then return elf_arcade_private.snow_prepare$n$),
 ('public.elf_arcade_finish(uuid,jsonb)',1,$o$'knockdown-endurance-replay-v2','bubble-replay-v1'$o$,$n$'knockdown-endurance-replay-v2','potion-sort-endurance-v2','bubble-replay-v1'$n$),
 ('public.elf_arcade_finish(uuid,jsonb)',1,$o$where id=r.game_id and elf_arcade_private.game_ranked(games) and validator=r.validator$o$,$n$where id=r.game_id and elf_arcade_private.game_ranked(games) and (validator=r.validator or (id='christmas-potion-sort' and validator='potion-sort-endurance-v2' and r.validator='potion-sort-v1'))$n$),
 ('public.elf_arcade_resume(uuid)',1,$o$if r.validator='snow-campaign-replay-v2'$o$,$n$if r.status='active' and r.validator='potion-sort-endurance-v2' then r:=elf_arcade_private.syrup_settle(r,clock_timestamp(),true);return elf_arcade_private.action_result(r);end if;
 if r.validator='snow-campaign-replay-v2'$n$),
 ('public.elf_arcade_abandon(uuid)',1,$o$if r.status='active' and r.validator='snow-campaign-replay-v2'$o$,$n$if r.status='active' and r.validator='potion-sort-endurance-v2' then r:=elf_arcade_private.syrup_settle(r,clock_timestamp(),true);return elf_arcade_private.syrup_ack(r,(elf_arcade_private.syrup_state(r.id)->>'next_board')::int-1);end if;
 if r.status='active' and r.validator='snow-campaign-replay-v2'$n$),
 ('public.elf_arcade_start_level(text,uuid,bigint)',1,$o$update elf_arcade_private.attempts set status='expired' where player_id=a$o$,$n$for r in select * from elf_arcade_private.attempts where player_id=a and status='active' and validator='potion-sort-endurance-v2' and (expires_at<=ts or elf_arcade_private.pause_deadline(id,expires_at)<=ts) for update loop perform elf_arcade_private.syrup_settle(r,ts,true);end loop;
 update elf_arcade_private.attempts set status='expired' where player_id=a$n$)
 ) as x(sig,n,old_text,new_text)
 loop target:=to_regprocedure(p.sig);if target is null then raise exception 'Syrup prerequisite missing: %',p.sig;end if;src:=pg_get_functiondef(target);occ:=(length(src)-length(replace(src,p.old_text,'')))/length(p.old_text);if occ<>p.n then raise exception 'Syrup migration incompatible % expected % found %',p.sig,p.n,occ;end if;execute replace(src,p.old_text,p.new_text);end loop;
end $patch$;
update elf_arcade_private.games set validator='potion-sort-endurance-v2' where id='christmas-potion-sort' and validator='potion-sort-v1';
revoke all on function elf_arcade_private.syrup_state(uuid),elf_arcade_private.syrup_settle(elf_arcade_private.attempts,timestamptz,boolean),elf_arcade_private.syrup_ack(elf_arcade_private.attempts,int),elf_arcade_private.syrup_prepare(elf_arcade_private.attempts,uuid,timestamptz),public.elf_arcade_commit_syrup_board(uuid,uuid,uuid,jsonb,int,int,text) from public,anon,authenticated,service_role;
grant execute on function public.elf_arcade_commit_syrup_board(uuid,uuid,uuid,jsonb,int,int,text) to service_role;
commit;
