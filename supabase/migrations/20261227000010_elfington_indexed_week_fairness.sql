-- Private follow-on; preserve the existing matched-week rollout and every prior receipt.
begin;
create function elf_arcade_private.indexed_game(v text) returns boolean language sql immutable set search_path='' as $$ select v not like '%-replay-v1' or v='sweets-replay-v1' $$;
create table elf_arcade_private.indexed_week_challenges(
 game_id text not null references elf_arcade_private.games(id),validator text not null,week_start date not null,
 challenge_index bigint not null check(challenge_index>0),challenge jsonb not null,initial_secret jsonb,fingerprint text not null,
 primary key(game_id,validator,week_start,challenge_index)
);
create table elf_arcade_private.indexed_week_completions(
 player_id uuid not null references public.profiles(id) on delete cascade,game_id text not null references elf_arcade_private.games(id),validator text not null,
 week_start date not null,challenge_index bigint not null check(challenge_index>0),attempt_id uuid unique references elf_arcade_private.attempts(id) on delete set null,
 primary key(player_id,game_id,validator,week_start,challenge_index)
);
alter table elf_arcade_private.indexed_week_challenges enable row level security;
alter table elf_arcade_private.indexed_week_completions enable row level security;
revoke all on elf_arcade_private.indexed_week_challenges,elf_arcade_private.indexed_week_completions from public,anon,authenticated,service_role;
create function elf_arcade_private.indexed_next(a uuid,g text,v text,wk date) returns bigint language sql stable security definer set search_path='' as $$
 select coalesce(max(challenge_index),0)+1 from elf_arcade_private.indexed_week_completions where player_id=a and game_id=g and validator=v and week_start=wk
$$;
create function elf_arcade_private.indexed_challenge(a uuid,p_game text,p_validator text,p_ts timestamptz)
 returns table(challenge jsonb,secret jsonb) language plpgsql volatile security definer set search_path='' as $$
declare wk date:=elf_arcade_private.uk_week(p_ts);idx bigint;stored elf_arcade_private.indexed_week_challenges;c jsonb;s jsonb;fp text;tries int;
begin
 if not elf_arcade_private.indexed_game(p_validator) then return query select w.challenge,w.secret from elf_arcade_private.ranked_week_challenge(p_game,p_validator,p_ts) w;return;end if;
 idx:=elf_arcade_private.indexed_next(a,p_game,p_validator,wk);
 perform pg_advisory_xact_lock(hashtextextended(p_game||'|'||p_validator||'|'||wk::text||'|'||idx,717));
 select * into stored from elf_arcade_private.indexed_week_challenges w where w.game_id=p_game and w.validator=p_validator and w.week_start=wk and w.challenge_index=idx;
 if found then c:=stored.challenge;s:=stored.initial_secret;
 else
  for tries in 1..32 loop
   secret:=null;challenge:=null;
  if p_validator='fleet-v1' then secret:=elf_arcade_private.fleet_new();challenge:=jsonb_build_object('version',1,'size',10,'ship_sizes',jsonb_build_array(5,4,3,3,2))||elf_arcade_private.fleet_public(secret);
 elsif p_validator='word-tiles-v1' then secret:=elf_arcade_private.word_new();challenge:=jsonb_build_object('version',1,'size',15,'turns',10)||elf_arcade_private.word_public(secret);
 elsif p_validator='word-salad-v1' then secret:=elf_arcade_private.salad_new();challenge:=jsonb_build_object('version',1)||elf_arcade_private.salad_public(secret);
 elsif p_validator='fourfold-v1' then secret:=elf_arcade_private.fourfold_new();challenge:=jsonb_build_object('version',1)||elf_arcade_private.fourfold_public(secret);
 elsif p_validator='letter-sort-v1' then secret:=elf_arcade_private.letter_new();challenge:=jsonb_build_object('version',1)||secret;
 elsif p_validator='festive-blocks-v1' then secret:=elf_arcade_private.blocks_new();challenge:=jsonb_build_object('version',1)||secret;
 else challenge:=elf_arcade_private.challenge(p_validator);end if;

   c:=challenge-'tokens';s:=secret;
   if s is not null then s:=s||jsonb_build_object('fair_draw_seed',gen_random_uuid()::text);end if;
   -- Compare exact content, not the index, fresh proof IDs or hidden continuation seed; Letter Sort has intentionally identical ready screen.
   fp:=encode(sha256(convert_to((case when p_validator='fourfold-v1' then (select jsonb_agg(g->'words' order by (g->'words')::text) from jsonb_array_elements(s->'groups') q(g)) when p_validator='letter-sort-v1' then s else c||coalesce(s-'fair_draw_seed','{}'::jsonb) end)::text,'UTF8')),'hex');
   exit when not exists(select 1 from elf_arcade_private.indexed_week_challenges x where x.game_id=p_game and x.validator=p_validator and x.week_start=wk and x.challenge_index>=greatest(1,idx-7) and x.fingerprint=fp);
  end loop;
  -- No arbitrary challenge-count limit. A finite generator can eventually reuse layouts; the index is still matched and payout is unchanged.
  c:=c||jsonb_build_object('ranked_week',wk::text,'ranked_policy','matched-week-v1','ranked_index',idx);
  insert into elf_arcade_private.indexed_week_challenges values(p_game,p_validator,wk,idx,c,s,fp);
 end if;
 if p_validator='jigsaw-v1' then c:=c||jsonb_build_object('tokens',(select jsonb_agg(gen_random_uuid()::text) from generate_series(1,36)));end if;
 return query select c,s;
end $$;
create function elf_arcade_private.indexed_complete(r elf_arcade_private.attempts,eligible boolean) returns void language plpgsql volatile security definer set search_path='' as $$
declare wk date;idx bigint;
begin
 if not (r.challenge ? 'ranked_index') or eligible is not true then return;end if;
 wk:=(r.challenge->>'ranked_week')::date;idx:=(r.challenge->>'ranked_index')::bigint;
 -- Existing actor lock serializes starts/completion; primary and unique keys are additional transaction-level nevers.
 if idx<>elf_arcade_private.indexed_next(r.player_id,r.game_id,r.validator,wk) then raise exception 'Ranked challenge already completed';end if;
 insert into elf_arcade_private.indexed_week_completions values(r.player_id,r.game_id,r.validator,wk,idx,r.id);
end $$;
create or replace function elf_arcade_private.reward_descriptor(r elf_arcade_private.attempts) returns jsonb language sql immutable set search_path='' as $$
 select case when r.reward_policy='score-v4' and r.challenge->>'ranked_policy'='matched-week-v1' then elf_arcade_private.fair_catalog_policy(r.game_id,r.validator)||jsonb_build_object('ranked_week',r.challenge->>'ranked_week')||case when r.challenge ? 'ranked_index' then jsonb_build_object('ranked_index',(r.challenge->>'ranked_index')::bigint) else '{}'::jsonb end
 when r.reward_policy='score-v4' then elf_arcade_private.common_score_policy(r.game_id,r.validator) when r.reward_policy='score-v3' then elf_arcade_private.score_policy(r.game_id,r.validator) when r.reward_policy='performance-v2' then elf_arcade_private.performance_policy(r.game_id,r.validator)
 else jsonb_build_object('version','flat-v1','mode','clear','max_tickets',r.reward_amount,'summary',r.reward_amount||' Tickets for a qualifying completed run.') end
$$;
create or replace function public.elf_arcade_leaderboard(p_game_id text,p_limit int default 25) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare a uuid:=elf_arcade_private.actor();g elf_arcade_private.games;wk date:=elf_arcade_private.uk_week(now());lim int:=greatest(1,least(coalesce(p_limit,25),50));idx bigint;begin
 if not elf_arcade_private.is_open() then raise exception 'Arcade is not open' using errcode='42501';end if;
 select * into g from elf_arcade_private.games where id=p_game_id and active;
 if not found then raise exception 'Game unavailable';end if;
 if elf_arcade_private.indexed_game(g.validator) then idx:=greatest(1,elf_arcade_private.indexed_next(a,g.id,g.validator,wk)-1);end if;
 return (with best as(
 select distinct on (r.player_id) r.player_id,p.display_name name,elf_arcade_private.public_arcade_score(r) score,
 case when r.validator in ('potion-sort-v1','fourfold-v1') then 0 when g.ranking='desc' then -r.score else r.score end raw_tie,
 elf_arcade_private.arcade_game_stat(r) game_stat,r.completed_at
 from elf_arcade_private.attempts r join public.profiles p on p.id=r.player_id
 where r.game_id=g.id and r.status='finished' and r.challenge->>'ranked_policy'='matched-week-v1' and r.challenge->>'ranked_week'=wk::text and (idx is null or exists(select 1 from elf_arcade_private.indexed_week_completions x where x.attempt_id=r.id and x.challenge_index=idx)) and elf_admin_private.moderation_state(r.player_id)->>'status'='active'
 order by r.player_id,elf_arcade_private.public_arcade_score(r) desc,raw_tie,r.completed_at,r.id
 ), ranked as(select rank() over(order by score desc,raw_tie) rank,player_id,name,score,'points'::text score_unit,game_stat,completed_at from best),
 top_rows as(select * from ranked order by rank,completed_at,player_id limit lim)
 select jsonb_build_object('game_id',g.id,'ranked',elf_arcade_private.game_ranked(g),'week_start',wk,'ranking_policy','matched-week-v1','challenge_index',idx,'next_challenge_index',case when idx is not null then elf_arcade_private.indexed_next(a,g.id,g.validator,wk) end,'score_unit',case when elf_arcade_private.game_ranked(g) then 'points' else null end,'rows',coalesce((select jsonb_agg(to_jsonb(top_rows) order by rank,completed_at,player_id) from top_rows),'[]'::jsonb),'personal_best',(select score from ranked where player_id=a)));
end $$;
-- Match the exact predecessor definitions. Any upstream drift aborts the migration.
do $patch$
declare p record;src text;occurrences int;target regprocedure;
begin
 for p in select * from (values
('public.elf_arcade_start(text,uuid)',1,$old$elf_arcade_private.ranked_week_challenge(g.id,g.validator,ts)$old$,$new$elf_arcade_private.indexed_challenge(a,g.id,g.validator,ts)$new$),
('elf_arcade_private.complete_ranked(elf_arcade_private.attempts,integer,jsonb,timestamp with time zone,boolean)',1,$old$insert into elf_arcade_private.receipts(attempt_id,player_id,awarded_at,uk_day,kind,amount)$old$,$new$perform elf_arcade_private.indexed_complete(r,eligible);
 insert into elf_arcade_private.receipts(attempt_id,player_id,awarded_at,uk_day,kind,amount)$new$),
('public.elf_arcade_catalog()',1,$old$'ticket_cap',null::integer$old$,$new$'ranked_next_index',case when elf_arcade_private.indexed_game(validator) then elf_arcade_private.indexed_next(a,id,validator,elf_arcade_private.uk_week(now())) end,'ticket_cap',null::integer$new$),
('elf_arcade_private.finish_receipt(elf_arcade_private.attempts)',1,$old$end)) else$old$,$new$end) and (case when r.challenge ? 'ranked_index' then t.challenge->>'ranked_index'=r.challenge->>'ranked_index' else not (t.challenge ? 'ranked_index') end)) else$new$),
('elf_arcade_private.action_result(elf_arcade_private.attempts,integer)',1,$old$when 'fourfold-v1' then elf_arcade_private.fourfold_public(st.secret)$old$,$new$when 'fourfold-v1' then case when r.challenge ? 'ranked_index' and st.secret->>'phase'='done' and jsonb_array_length(st.secret->'solved')<4 then elf_arcade_private.fourfold_public(st.secret)||jsonb_build_object('revealed','[]'::jsonb) else elf_arcade_private.fourfold_public(st.secret) end$new$)
 ) as x(signature,expected,old_text,new_text)
 loop target:=to_regprocedure(p.signature);if target is null then raise exception 'Indexed challenge prerequisite missing: %',p.signature;end if;
 src:=pg_get_functiondef(target);occurrences:=(length(src)-length(replace(src,p.old_text,'')))/length(p.old_text);
 if occurrences<>p.expected then raise exception 'Indexed challenge migration incompatible % (expected %, found %)',p.signature,p.expected,occurrences;end if;
 execute replace(src,p.old_text,p.new_text);
 end loop;
end $patch$;
revoke all on all functions in schema elf_arcade_private from public,anon,authenticated,service_role;
commit;
