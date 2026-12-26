-- PRIVATE candidate: matched UK-week ranked challenges, no score or wallet rewrites.
-- New V4 attempts only; practice and historical Elflympics untouched. All 28 share the exact board/course.
begin;
create table elf_arcade_private.ranked_week_challenges(
 game_id text not null references elf_arcade_private.games(id), validator text not null, week_start date not null,
 challenge jsonb not null, initial_secret jsonb, created_at timestamptz not null default now(),
 primary key(game_id,validator,week_start)
);
revoke all on elf_arcade_private.ranked_week_challenges from public,anon,authenticated,service_role;
alter table elf_arcade_private.ranked_week_challenges enable row level security;
-- All template minima were breadth-first exhaustively verified with the SQL maximal-pour rule.
create or replace function elf_arcade_private.potion_challenge() returns jsonb language plpgsql volatile set search_path='' as $$
declare patterns text[]:=array['CDBBBBCADDAACCAD','AADBCCBCADDBACDB','CBDDBBACADCABDAC','ADDBCCBDAABADCBC','AABCBDBAACCCDDBD','CADDBAABDCCABCDB','DBBCABCCCBAADDAD','CDADDBCCBDBABAAC','DCCAABBCADDDBABC','ADBACCCBDADDABBC'];
 opt int[]:=array[8,11,12,10,10,12,10,12,9,9];idx int:=1+floor(random()*10)::int;p text:=patterns[idx]; colors int[];bottles jsonb;out jsonb;
begin
 select array_agg(i order by random()) into colors from generate_series(0,3) i;
 select jsonb_agg(b order by random()) into out from (select coalesce((select jsonb_agg(colors[ascii(substr(p,i*4+j,1))-64] order by j) from generate_series(1,4) j where i<4),'[]'::jsonb) b from generate_series(0,5) i) q;
 return jsonb_build_object('version',1,'bottles',out,'capacity',4,'colors',4,'optimal_moves',opt[idx]);
end $$;
create function elf_arcade_private.fair_number(p_seed text,p_label text,p_mod int) returns int language sql immutable set search_path='' as $$
 select ((get_byte(h,0)::bigint*16777216+get_byte(h,1)*65536+get_byte(h,2)*256+get_byte(h,3))%p_mod)::int from (select sha256(convert_to(p_seed||'|'||p_label,'UTF8')) h) q
$$;
create function elf_arcade_private.fair_blocks_tray(p_seed text,p_index int) returns jsonb language plpgsql immutable set search_path='' as $$
declare shapes jsonb:='[[[0,0]],[[0,0],[1,0]],[[0,0],[0,1]],[[0,0],[1,0],[2,0]],[[0,0],[0,1],[0,2]],[[0,0],[1,0],[0,1]],[[0,0],[1,0],[1,1]],[[0,0],[0,1],[1,1]],[[1,0],[0,1],[1,1]],[[0,0],[1,0],[0,1],[1,1]],[[0,0],[1,0],[2,0],[3,0]],[[0,0],[0,1],[0,2],[0,3]],[[0,0],[1,0],[2,0],[1,1]],[[1,0],[0,1],[1,1],[2,1]],[[0,0],[1,0],[1,1],[2,1]],[[1,0],[2,0],[0,1],[1,1]],[[0,0],[0,1],[0,2],[1,2]],[[1,0],[1,1],[0,2],[1,2]],[[0,0],[1,0],[2,0],[0,1],[0,2]],[[0,0],[1,0],[2,0],[2,1],[2,2]],[[1,0],[0,1],[1,1],[2,1],[1,2]],[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1]]]';colors text[]:=array['red','green','yellow','blue'];out jsonb:='[]';i int;
begin for i in 1..3 loop out:=out||jsonb_build_array(jsonb_build_object('cells',shapes->elf_arcade_private.fair_number(p_seed,'block:'||p_index||':'||i||':shape',jsonb_array_length(shapes)),'color',colors[1+elf_arcade_private.fair_number(p_seed,'block:'||p_index||':'||i||':color',4)],'used',false));end loop;return out;end $$;
-- Immutable starting challenge per game/validator/UK week, generated once under a game-week lock.
-- A replay/quit never draws another seed. Each action attempt gets a pristine private initial state.
-- Jigsaw identity tokens are per-attempt, not shared, while artwork and shuffle seed remain identical.
create function elf_arcade_private.ranked_week_challenge(p_game text,p_validator text,p_ts timestamptz)
 returns table(challenge jsonb,secret jsonb) language plpgsql volatile security definer set search_path='' as $$
declare wk date:=elf_arcade_private.uk_week(p_ts);stored elf_arcade_private.ranked_week_challenges;c jsonb;s jsonb;drawseed text;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_game||'|'||p_validator||'|'||wk::text,716));
 select * into stored from elf_arcade_private.ranked_week_challenges w where w.game_id=p_game and w.validator=p_validator and w.week_start=wk;
 if found then c:=stored.challenge;s:=stored.initial_secret;
 else
  if p_validator='fleet-v1' then secret:=elf_arcade_private.fleet_new();challenge:=jsonb_build_object('version',1,'size',10,'ship_sizes',jsonb_build_array(5,4,3,3,2))||elf_arcade_private.fleet_public(secret);
 elsif p_validator='word-tiles-v1' then secret:=elf_arcade_private.word_new();challenge:=jsonb_build_object('version',1,'size',15,'turns',10)||elf_arcade_private.word_public(secret);
 elsif p_validator='word-salad-v1' then secret:=elf_arcade_private.salad_new();challenge:=jsonb_build_object('version',1)||elf_arcade_private.salad_public(secret);
 elsif p_validator='fourfold-v1' then secret:=elf_arcade_private.fourfold_new();challenge:=jsonb_build_object('version',1)||elf_arcade_private.fourfold_public(secret);
 elsif p_validator='letter-sort-v1' then secret:=elf_arcade_private.letter_new();challenge:=jsonb_build_object('version',1)||secret;
 elsif p_validator='festive-blocks-v1' then secret:=elf_arcade_private.blocks_new();challenge:=jsonb_build_object('version',1)||secret;
 else challenge:=elf_arcade_private.challenge(p_validator);end if;
  c:=challenge||jsonb_build_object('ranked_week',wk::text,'ranked_policy','matched-week-v1');
  s:=secret;
  if s is not null then s:=s||jsonb_build_object('fair_draw_seed',gen_random_uuid()::text);end if;
  if p_validator='jigsaw-v1' then c:=c-'tokens';end if;
  insert into elf_arcade_private.ranked_week_challenges(game_id,validator,week_start,challenge,initial_secret) values(p_game,p_validator,wk,c,s);
 end if;
 if p_validator='jigsaw-v1' then c:=c||jsonb_build_object('tokens',(select jsonb_agg(gen_random_uuid()::text) from generate_series(1,36)));end if;
 return query select c,s;
end $$;
create function elf_arcade_private.fair_catalog_policy(p_game text,p_validator text) returns jsonb language sql immutable set search_path='' as $$
 select elf_arcade_private.common_score_policy(p_game,p_validator)||jsonb_build_object('ranked_policy','matched-week-v1')||
 case p_validator when 'potion-sort-v1' then jsonb_build_object('points_basis','verified_excess_moves','perfect_points',20,'points_description','20 points for a minimum-move clear; lose 1 point per extra move, minimum 10 for a completed board.')
 when 'fourfold-v1' then jsonb_build_object('points_basis','verified_puzzle_accuracy','perfect_points',16,'points_description','Perfect board: 16 points. Mistakes reduce points. Time does not affect score.') else '{}'::jsonb end
$$;
create function elf_arcade_private.fair_puzzle_points(r elf_arcade_private.attempts,p_trace jsonb,p_score int,eligible boolean) returns int language plpgsql stable security definer set search_path='' as $$
declare optimum int;actual int;st jsonb;policy jsonb:=elf_arcade_private.score_policy(r.game_id,r.validator);
begin
 if r.challenge->>'ranked_policy' is distinct from 'matched-week-v1' or r.reward_policy<>'score-v4' then return elf_arcade_private.common_points(policy,elf_arcade_private.score_reward_points(policy,p_score,eligible));end if;
 if eligible is not true then return 0;end if;
 if r.validator='potion-sort-v1' then
  optimum:=(r.challenge->>'optimal_moves')::int;actual:=jsonb_array_length(p_trace);
  if optimum is null or optimum not between 8 and 12 or actual<optimum then raise exception 'Invalid calibrated potion trace';end if;
  return greatest(10,20-(actual-optimum));
 elsif r.validator='fourfold-v1' then
  select secret into st from elf_arcade_private.action_state where attempt_id=r.id;
  if st is null or jsonb_array_length(st->'solved')<>4 or not (st->>'unlocked')::boolean then return 0;end if;
  return elf_arcade_private.common_points(policy,elf_arcade_private.fourfold_score(st,0));
 end if;
 return elf_arcade_private.common_points(policy,elf_arcade_private.score_reward_points(policy,p_score,eligible));
end $$;
create or replace function elf_arcade_private.reward_descriptor(r elf_arcade_private.attempts) returns jsonb language sql immutable set search_path='' as $$
 select case when r.reward_policy='score-v4' and r.challenge->>'ranked_policy'='matched-week-v1' then elf_arcade_private.fair_catalog_policy(r.game_id,r.validator)||jsonb_build_object('ranked_week',r.challenge->>'ranked_week')
 when r.reward_policy='score-v4' then elf_arcade_private.common_score_policy(r.game_id,r.validator) when r.reward_policy='score-v3' then elf_arcade_private.score_policy(r.game_id,r.validator) when r.reward_policy='performance-v2' then elf_arcade_private.performance_policy(r.game_id,r.validator)
 else jsonb_build_object('version','flat-v1','mode','clear','max_tickets',r.reward_amount,'summary',r.reward_amount||' Tickets for a qualifying completed run.') end
$$;
create or replace function elf_arcade_private.arcade_game_stat(r elf_arcade_private.attempts) returns jsonb language sql immutable set search_path='' as $$
 select case when r.validator='potion-sort-v1' and r.challenge->>'ranked_policy'='matched-week-v1' and jsonb_typeof(r.trace)='array' then jsonb_build_object('unit','moves','value',jsonb_array_length(r.trace),'minimum',(r.challenge->>'optimal_moves')::int,'excess',jsonb_array_length(r.trace)-(r.challenge->>'optimal_moves')::int,'elapsed_ms',r.score)
 else case p->>'points_basis' when 'verified_ms' then jsonb_build_object('unit','ms','value',r.score) when 'verified_turns' then jsonb_build_object('unit','turns','value',r.score) when 'verified_shots' then jsonb_build_object('unit','shots','value',r.score) else null end end from (select elf_arcade_private.score_policy(r.game_id,r.validator) p) q
$$;
-- Weekly ranking compares only the shared challenge period. Equal calibrated perfect scores tie; raw completion time is informational.
create or replace function public.elf_arcade_leaderboard(p_game_id text,p_limit int default 25) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare a uuid:=elf_arcade_private.actor();g elf_arcade_private.games;wk date:=elf_arcade_private.uk_week(now());lim int:=greatest(1,least(coalesce(p_limit,25),50));begin
 if not elf_arcade_private.is_open() then raise exception 'Arcade is not open' using errcode='42501';end if;
 select * into g from elf_arcade_private.games where id=p_game_id and active;
 if not found then raise exception 'Game unavailable';end if;
 return (with best as(
 select distinct on (r.player_id) r.player_id,p.display_name name,elf_arcade_private.public_arcade_score(r) score,
 case when r.validator in ('potion-sort-v1','fourfold-v1') then 0 when g.ranking='desc' then -r.score else r.score end raw_tie,
 elf_arcade_private.arcade_game_stat(r) game_stat,r.completed_at
 from elf_arcade_private.attempts r join public.profiles p on p.id=r.player_id
 where r.game_id=g.id and r.status='finished' and r.challenge->>'ranked_policy'='matched-week-v1' and r.challenge->>'ranked_week'=wk::text and elf_admin_private.moderation_state(r.player_id)->>'status'='active'
 order by r.player_id,elf_arcade_private.public_arcade_score(r) desc,raw_tie,r.completed_at,r.id
 ), ranked as(select rank() over(order by score desc,raw_tie) rank,player_id,name,score,'points'::text score_unit,game_stat,completed_at from best),
 top_rows as(select * from ranked order by rank,completed_at,player_id limit lim)
 select jsonb_build_object('game_id',g.id,'ranked',elf_arcade_private.game_ranked(g),'week_start',wk,'ranking_policy','matched-week-v1','score_unit',case when elf_arcade_private.game_ranked(g) then 'points' else null end,'rows',coalesce((select jsonb_agg(to_jsonb(top_rows) order by rank,completed_at,player_id) from top_rows),'[]'::jsonb),'personal_best',(select score from ranked where player_id=a)));
end $$;
-- Preserve the exact already-tested pause and payout functions; fail closed on upstream drift.
do $patch$
declare p record;src text;occurrences int;target regprocedure;
begin
 for p in select * from (values
('public.elf_arcade_start(text,uuid)',1,$old$if g.validator='fleet-v1' then secret:=elf_arcade_private.fleet_new();challenge:=jsonb_build_object('version',1,'size',10,'ship_sizes',jsonb_build_array(5,4,3,3,2))||elf_arcade_private.fleet_public(secret);
 elsif g.validator='word-tiles-v1' then secret:=elf_arcade_private.word_new();challenge:=jsonb_build_object('version',1,'size',15,'turns',10)||elf_arcade_private.word_public(secret);
 elsif g.validator='word-salad-v1' then secret:=elf_arcade_private.salad_new();challenge:=jsonb_build_object('version',1)||elf_arcade_private.salad_public(secret);
 elsif g.validator='fourfold-v1' then secret:=elf_arcade_private.fourfold_new();challenge:=jsonb_build_object('version',1)||elf_arcade_private.fourfold_public(secret);
 elsif g.validator='letter-sort-v1' then secret:=elf_arcade_private.letter_new();challenge:=jsonb_build_object('version',1)||secret;
 elsif g.validator='festive-blocks-v1' then secret:=elf_arcade_private.blocks_new();challenge:=jsonb_build_object('version',1)||secret;
 else challenge:=elf_arcade_private.challenge(g.validator);end if;$old$,$new$select c.challenge,c.secret into challenge,secret from elf_arcade_private.ranked_week_challenge(g.id,g.validator,ts) c;$new$),
('elf_arcade_private.complete_ranked(elf_arcade_private.attempts,integer,jsonb,timestamp with time zone,boolean)',1,$old$points:=elf_arcade_private.common_points(policy,points);gross:=points/10;$old$,$new$points:=elf_arcade_private.fair_puzzle_points(r,p_trace,p_score,eligible);gross:=points/10;$new$),
('public.elf_arcade_catalog()',2,$old$elf_arcade_private.common_score_policy($old$,$new$elf_arcade_private.fair_catalog_policy($new$),
('public.elf_arcade_catalog()',1,$old$'pause_supported',true$old$,$new$'ranked_period',jsonb_build_object('policy','matched-week-v1','week_start',elf_arcade_private.uk_week(now())),'pause_supported',true$new$),
('elf_arcade_private.finish_receipt(elf_arcade_private.attempts)',1,$old$where player_id=r.player_id and game_id=r.game_id and status='finished') else$old$,$new$where player_id=r.player_id and game_id=r.game_id and status='finished' and (case when r.challenge ? 'ranked_week' then t.challenge->>'ranked_week'=r.challenge->>'ranked_week' else not (t.challenge ? 'ranked_week') end)) else$new$),
('elf_arcade_private.action_result(elf_arcade_private.attempts,integer)',1,$old$when 'festive-blocks-v1' then st.secret when 'letter-sort-v1' then st.secret$old$,$new$when 'festive-blocks-v1' then st.secret-'fair_draw_seed' when 'letter-sort-v1' then st.secret-'fair_draw_seed'$new$),
('elf_arcade_private.fleet_step(jsonb,jsonb)',1,$old$desc,random() limit 1;$old$,$new$desc,case when s ? 'fair_draw_seed' then elf_arcade_private.fair_number(s->>'fair_draw_seed','fleet:'||jsonb_array_length(s->'enemy_shots')||':'||c,2147483647)::numeric else random()*2147483647 end,c limit 1;$new$),
('elf_arcade_private.word_step(jsonb,jsonb)',1,$old$jsonb_agg(value order by random()),'[]'::jsonb) into bag from jsonb_array_elements((s->'bag')||rack);$old$,$new$jsonb_agg(value order by case when s ? 'fair_draw_seed' then elf_arcade_private.fair_number(s->>'fair_draw_seed','exchange:'||turns||':'||ord,2147483647)::numeric else random()*2147483647 end,ord),'[]'::jsonb) into bag from jsonb_array_elements((s->'bag')||rack) with ordinality q(value,ord);$new$),
('elf_arcade_private.blocks_step(jsonb,jsonb)',1,$old$tray:=elf_arcade_private.blocks_tray();$old$,$new$tray:=case when s ? 'fair_draw_seed' then elf_arcade_private.fair_blocks_tray(s->>'fair_draw_seed',moves/3) else elf_arcade_private.blocks_tray() end;$new$),
('elf_arcade_private.letter_issue(jsonb,timestamp with time zone)',1,$old$nr int:=1+floor(random()*98)::int;$old$,$new$nr int:=1+case when s ? 'fair_draw_seed' then elf_arcade_private.fair_number(s->>'fair_draw_seed','letter:'||(s->>'turn')||':nr',98) else floor(random()*98)::int end;$new$),
('elf_arcade_private.letter_issue(jsonb,timestamp with time zone)',1,$old$floor(random()*routes)::int$old$,$new$(case when s ? 'fair_draw_seed' then elf_arcade_private.fair_number(s->>'fair_draw_seed','letter:'||(s->>'turn')||':zone',routes) else floor(random()*routes)::int end)$new$),
('elf_arcade_private.letter_issue(jsonb,timestamp with time zone)',1,$old$floor(random()*16)::int$old$,$new$(case when s ? 'fair_draw_seed' then elf_arcade_private.fair_number(s->>'fair_draw_seed','letter:'||(s->>'turn')||':recipient',16) else floor(random()*16)::int end)$new$),
('elf_arcade_private.letter_issue(jsonb,timestamp with time zone)',1,$old$floor(random()*5)::int$old$,$new$(case when s ? 'fair_draw_seed' then elf_arcade_private.fair_number(s->>'fair_draw_seed','letter:'||(s->>'turn')||':street',5) else floor(random()*5)::int end)$new$)
 ) as x(signature,expected,old_text,new_text)
 loop
 target:=to_regprocedure(p.signature);if target is null then raise exception 'Matched challenge prerequisite missing: %',p.signature;end if;
 src:=pg_get_functiondef(target);occurrences:=(length(src)-length(replace(src,p.old_text,'')))/length(p.old_text);
 if occurrences<>p.expected then raise exception 'Matched challenge migration incompatible % (expected %, found %)',p.signature,p.expected,occurrences;end if;
 execute replace(src,p.old_text,p.new_text);
 end loop;
end $patch$;
revoke all on all functions in schema elf_arcade_private from public,anon,authenticated,service_role;
commit;
