-- Full table match. Transport validator remains compatible; challenge version
-- and match_rules explicitly pin new games. Historic AI-v2 state and receipts
-- continue using exactly their original short-match semantics.
begin;
create function elf_arcade_private.word_full_match(r elf_arcade_private.attempts) returns boolean language sql immutable set search_path='' as $$
 select r.validator='word-tiles-ai-v2' and coalesce(r.challenge->>'match_rules'='word-full-match-v3',false)
$$;
create function elf_arcade_private.word_rack_value(rack jsonb) returns int language sql immutable set search_path='' as $$
 select coalesce(sum(elf_arcade_private.letter_points(t)),0)::int from jsonb_array_elements_text(rack) t
$$;
create function elf_arcade_private.word_full_end(s jsonb,ending text,out_side text default null) returns jsonb language plpgsql immutable set search_path='' as $$
declare pv int:=elf_arcade_private.word_rack_value(s->'rack');cv int:=elf_arcade_private.word_rack_value(s->'cpu_rack');pp int:=(s->>'score')::int;cp int:=(s->>'cpu_score')::int;
begin
 pp:=pp-pv+case when out_side='player' then cv else 0 end;
 cp:=cp-cv+case when out_side='computer' then pv else 0 end;
 return s||jsonb_build_object('phase','done','score',pp,'cpu_score',cp,'last_rack_value',pv,'cpu_last_rack_value',cv,'ending',ending,'went_out',out_side,'match_outcome',case when pp>cp then 'win' when pp=cp then 'draw' else 'loss' end,'whose_turn',null);
end $$;
create function elf_arcade_private.word_full_step(s jsonb,a jsonb) returns jsonb language plpgsql volatile security definer set search_path='' as $$
declare player jsonb;cpu jsonb;move jsonb;d int:=(s->>'difficulty')::int;ppts int;cpts int;cnt int:=coalesce((s->>'scoreless_turns')::int,0);cpu_cells jsonb;
begin
 if s->>'phase'<>'battle' then raise exception 'Word challenge has ended';end if;
 -- Old single-turn validator is reused only as a primitive. A temporary 2
 -- permits exactly one move; it is never persisted or exposed as a limit.
 player:=elf_arcade_private.word_step(s||jsonb_build_object('turns_left',2),a)-'turns_left';
 ppts:=(player->>'score')::int-(s->>'score')::int;
 cnt:=case when ppts>0 then 0 else cnt+1 end;
 player:=player||jsonb_build_object('last_points',ppts,'last_type',a->>'type','turns_taken',coalesce((s->>'turns_taken')::int,0)+1,'scoreless_turns',cnt,'cpu_last_words','[]'::jsonb,'cpu_last_cells','[]'::jsonb,'cpu_last_type',null,'cpu_last_points',0,'whose_turn','player');
 if jsonb_array_length(player->'bag')=0 and jsonb_array_length(player->'rack')=0 then return elf_arcade_private.word_full_end(player,'rack-empty','player');end if;
 if cnt>=6 then return elf_arcade_private.word_full_end(player,'scoreless');end if;
 cpu:=jsonb_build_object('phase','battle','rack',s->'cpu_rack','bag',player->'bag','board',player->'board','score',s->'cpu_score','plays',s->'cpu_plays','turns_left',2,'last_words','[]'::jsonb,'fair_draw_seed',(s->>'fair_draw_seed')||':computer');
 move:=elf_arcade_private.word_ai_choose(cpu,d);
 cpu:=elf_arcade_private.word_step(cpu,move);
 cpts:=(cpu->>'score')::int-(s->>'cpu_score')::int;
 cnt:=case when cpts>0 then 0 else cnt+1 end;
 select coalesce(jsonb_agg(t->'cell'),'[]'::jsonb) into cpu_cells from jsonb_array_elements(coalesce(move->'tiles','[]'::jsonb)) t;
 player:=player||jsonb_build_object('board',cpu->'board','bag',cpu->'bag','cpu_rack',cpu->'rack','cpu_score',cpu->'score','cpu_plays',cpu->'plays','cpu_last_words',cpu->'last_words','cpu_last_cells',cpu_cells,'cpu_last_type',move->>'type','cpu_last_points',cpts,'scoreless_turns',cnt);
 if jsonb_array_length(cpu->'bag')=0 and jsonb_array_length(cpu->'rack')=0 then return elf_arcade_private.word_full_end(player,'rack-empty','computer');end if;
 if cnt>=6 then return elf_arcade_private.word_full_end(player,'scoreless');end if;
 return player;
end $$;
-- Keep old match algorithm unchanged for existing AI-v2 attempts.
do $patch$
declare d text;old text;new text;sig regprocedure;
begin
 sig:='elf_arcade_private.word_ai_step(jsonb,jsonb)'::regprocedure;d:=pg_get_functiondef(sig);
 old:=$o$begin
 if s->>'phase'<>'battle' or (s->>'turns_left')::int<=0$o$;
 new:=$n$begin
 if s->>'match_rules'='word-full-match-v3' then return elf_arcade_private.word_full_step(s,a);end if;
 if s->>'phase'<>'battle' or (s->>'turns_left')::int<=0$n$;
 if position(old in d)=0 then raise exception 'Word full match step anchor missing';end if;execute replace(d,old,new);
 sig:='elf_arcade_private.word_ai_public(jsonb)'::regprocedure;d:=pg_get_functiondef(sig);
 old:=$o$'match_outcome',s->'match_outcome')$o$;
 new:=$n$'match_outcome',s->'match_outcome')||case when s->>'match_rules'='word-full-match-v3' then jsonb_build_object('match_rules',s->'match_rules','turns_taken',s->'turns_taken','scoreless_turns',s->'scoreless_turns','whose_turn',s->'whose_turn','ending',s->'ending','went_out',s->'went_out','last_rack_value',s->'last_rack_value','cpu_last_rack_value',s->'cpu_last_rack_value') else '{}'::jsonb end$n$;
 if position(old in d)=0 then raise exception 'Word full public anchor missing';end if;execute replace(d,old,new);
 -- Every newly started match uses natural endings, old runs are untouched.
 sig:='elf_arcade_private.fixed_level_challenge(uuid,text,text,timestamptz,bigint)'::regprocedure;d:=pg_get_functiondef(sig);
 old:=$o$s:=elf_arcade_private.word_ai_new(idx::int)||jsonb_build_object('difficulty_score_policy','word-difficulty-v1');$o$;
 new:=$n$s:=(elf_arcade_private.word_ai_new(idx::int)-'turns_left')||jsonb_build_object('difficulty_score_policy','word-difficulty-v1','match_rules','word-full-match-v3','scoreless_turns',0,'turns_taken',0,'whose_turn','player');$n$;
 if position(old in d)=0 then raise exception 'Word full match challenge state anchor missing';end if;d:=replace(d,old,new);
 old:=$o$jsonb_build_object('version',2,'size',15,'turns',10,'ranked_policy','fixed-level-v1','ranked_level',idx,'difficulty_score_policy','word-difficulty-v1')$o$;
 new:=$n$jsonb_build_object('version',3,'size',15,'ranked_policy','fixed-level-v1','ranked_level',idx,'difficulty_score_policy','word-difficulty-v1','match_rules','word-full-match-v3')$n$;
 if position(old in d)=0 then raise exception 'Word full match challenge pin anchor missing';end if;execute replace(d,old,new);
end $patch$;
-- Natural terminal negative totals must never create negative reward points.
-- Existing v2 formula remains exactly as before.
create or replace function elf_arcade_private.word_ai_reward_raw(s jsonb) returns int language sql immutable set search_path='' as $$
 select case when s->>'match_rules'='word-full-match-v3' then greatest(0,(s->>'score')::int+elf_arcade_private.word_ai_difficulty_bonus(s)+elf_arcade_private.word_ai_win_bonus(s)) else (s->>'score')::int+elf_arcade_private.word_ai_difficulty_bonus(s)+elf_arcade_private.word_ai_win_bonus(s) end
$$;
-- Word full-match uses a separate replay receipt ledger without the legacy
-- 110-turn cap. No other game's constraints or receipt behavior are loosened.
create table elf_arcade_private.word_full_receipts(
 attempt_id uuid not null references elf_arcade_private.attempts(id) on delete cascade,
 request_id uuid not null,seq integer not null check(seq>=1),action_hash bytea not null check(octet_length(action_hash)=32),
 primary key(attempt_id,request_id),unique(attempt_id,seq)
);
alter table elf_arcade_private.word_full_receipts enable row level security;
revoke all on table elf_arcade_private.word_full_receipts from public,anon,authenticated,service_role;
do $patch$
declare d text;old text;new text;sig regprocedure;con text;
begin
 select pg_get_constraintdef(c.oid) into con from pg_constraint c where c.conrelid='elf_arcade_private.action_state'::regclass and c.conname='action_state_seq_check';
 if con is null or left(con,7)<>'CHECK (' or right(con,1)<>')' then raise exception 'Missing action-state check';end if;
 alter table elf_arcade_private.action_state drop constraint action_state_seq_check;
 execute format('alter table elf_arcade_private.action_state add constraint action_state_seq_check check(seq>=0 and ((%s) or coalesce(secret->>''match_rules''=''word-full-match-v3'',false)))',substring(con from 8 for length(con)-8));
 sig:='public.elf_arcade_action(uuid,uuid,jsonb)'::regprocedure;d:=pg_get_functiondef(sig);
 old:=$o$elsif st.seq>=110 $o$;new:=$n$elsif st.seq>=110 and not elf_arcade_private.word_full_match(r) $n$;
 if position(old in d)=0 then raise exception 'Full Word action cap anchor missing';end if;d:=replace(d,old,new);
 old:=$o$select * into prev from elf_arcade_private.action_receipts where attempt_id=r.id and request_id=p_request_id;$o$;
 new:=$n$if elf_arcade_private.word_full_match(r) then select * into prev from elf_arcade_private.word_full_receipts where attempt_id=r.id and request_id=p_request_id;else select * into prev from elf_arcade_private.action_receipts where attempt_id=r.id and request_id=p_request_id;end if;$n$;
 if position(old in d)=0 then raise exception 'Full Word action read anchor missing';end if;d:=replace(d,old,new);
 old:=$o$insert into elf_arcade_private.action_receipts values(r.id,p_request_id,st.seq,h);$o$;
 new:=$n$if elf_arcade_private.word_full_match(r) then insert into elf_arcade_private.word_full_receipts values(r.id,p_request_id,st.seq,h);else insert into elf_arcade_private.action_receipts values(r.id,p_request_id,st.seq,h);end if;$n$;
 if position(old in d)=0 then raise exception 'Full Word action receipt anchor missing';end if;d:=replace(d,old,new);
 old:=$o$'difficulty_score_policy','word-difficulty-v1') else '{}'::jsonb end)$o$;
 new:=$n$'difficulty_score_policy','word-difficulty-v1') else '{}'::jsonb end||case when v_next->>'match_rules'='word-full-match-v3' then jsonb_build_object('match_rules',v_next->'match_rules','ending',v_next->'ending','went_out',v_next->'went_out','player_rack_value',v_next->'last_rack_value','computer_rack_value',v_next->'cpu_last_rack_value') else '{}'::jsonb end)$n$;
 if position(old in d)=0 then raise exception 'Full Word final match receipt anchor missing';end if;execute replace(d,old,new);
 -- Include computer-match public state on an unpaused resume.
 sig:='elf_arcade_private.pause_view(elf_arcade_private.attempts,timestamptz,boolean)'::regprocedure;d:=pg_get_functiondef(sig);
 old:=$o$'fleet-v1','word-tiles-v1','word-salad-v1'$o$;new:=$n$'fleet-v1','word-tiles-v1','word-tiles-ai-v2','word-salad-v1'$n$;
 if position(old in d)>0 then execute replace(d,old,new);end if;
 -- V3 full game rankings are not comparable with historical short matches.
 sig:='public.elf_arcade_word_tiles_high_scores(integer)'::regprocedure;d:=pg_get_functiondef(sig);
 old:=$o$and r.challenge->>'ranked_policy'='fixed-level-v1'$o$;
 new:=$n$and r.challenge->>'ranked_policy'='fixed-level-v1' and elf_arcade_private.word_full_match(r)$n$;
 if position(old in d)=0 then raise exception 'Full Word overall scores anchor missing';end if;execute replace(d,old,new);
 -- Legacy per-difficulty endpoint remains the short-match historical view.
 sig:='public.elf_arcade_level_leaderboard(text,integer,bigint)'::regprocedure;d:=pg_get_functiondef(sig);
 old:=$o$(g.id<>'word-tiles' or r.validator=g.validator)$o$;
 new:=$n$(g.id<>'word-tiles' or (r.validator=g.validator and not elf_arcade_private.word_full_match(r)))$n$;
 if position(old in d)=0 then raise exception 'Full Word legacy leaderboard anchor missing';end if;execute replace(d,old,new);
 -- Keep old per-difficulty receipt comparison in its historical version pool.
 sig:='elf_arcade_private.finish_receipt(elf_arcade_private.attempts)'::regprocedure;d:=pg_get_functiondef(sig);
 old:=$o$(r.game_id<>'word-tiles' or t.validator=r.validator)$o$;
 new:=$n$(r.game_id<>'word-tiles' or (t.validator=r.validator and elf_arcade_private.word_full_match(t)=elf_arcade_private.word_full_match(r)))$n$;
 if position(old in d)=0 then raise exception 'Full Word historical scores anchor missing';end if;execute replace(d,old,new);
end $patch$;
-- Initial creation is also durable, even if the page closes before opening
-- its run lease. Existing attempts are not rewritten.
create function elf_arcade_private.pin_word_full_lifetime() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if elf_arcade_private.word_full_match(new) then new.expires_at:='infinity'::timestamptz;end if;
 return new;
end $$;
create trigger pin_word_full_lifetime before insert on elf_arcade_private.attempts for each row execute function elf_arcade_private.pin_word_full_lifetime();
revoke all on all functions in schema elf_arcade_private from public,anon,authenticated,service_role;
commit;
