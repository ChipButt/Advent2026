-- Follow-on: persistent global fixed levels for puzzles, weekly matched courses for endurance.
-- No rewrite of existing historical attempts, old weekly progress, receipts or balances.
begin;
create table elf_arcade_private.fixed_level_namespace(version text primary key,entropy uuid not null);
insert into elf_arcade_private.fixed_level_namespace values('fixed-level-v1',gen_random_uuid());
create table elf_arcade_private.fixed_level_challenges(
 game_id text not null references elf_arcade_private.games(id),validator text not null,version text not null references elf_arcade_private.fixed_level_namespace(version),
 level bigint not null check(level>0),challenge jsonb not null,initial_secret jsonb,fingerprint text not null,
 primary key(game_id,validator,version,level)
);
create table elf_arcade_private.fixed_level_completions(
 player_id uuid not null references public.profiles(id) on delete cascade,game_id text not null references elf_arcade_private.games(id),
 validator text not null,version text not null references elf_arcade_private.fixed_level_namespace(version),level bigint not null check(level>0),
 attempt_id uuid unique references elf_arcade_private.attempts(id) on delete set null,best_points int not null check(best_points>=0),
 primary key(player_id,game_id,validator,version,level)
);
create table elf_arcade_private.fixed_level_results(
 attempt_id uuid primary key references elf_arcade_private.attempts(id) on delete cascade
);
alter table elf_arcade_private.fixed_level_results enable row level security;
revoke all on elf_arcade_private.fixed_level_results from public,anon,authenticated,service_role;
alter table elf_arcade_private.fixed_level_namespace enable row level security;
alter table elf_arcade_private.fixed_level_challenges enable row level security;
alter table elf_arcade_private.fixed_level_completions enable row level security;
revoke all on elf_arcade_private.fixed_level_namespace,elf_arcade_private.fixed_level_challenges,elf_arcade_private.fixed_level_completions from public,anon,authenticated,service_role;
create function elf_arcade_private.fixed_level_count(v text) returns int language sql immutable set search_path='' as $$
 select case when v in ('potion-sort-v1','fourfold-v1') then 5 when elf_arcade_private.indexed_game(v) then 3 else 0 end
$$;
create function elf_arcade_private.fixed_level_type(v text) returns text language sql immutable set search_path='' as $$
 select case when v in ('potion-sort-v1','fourfold-v1') then 'level' else 'round' end
$$;
create function elf_arcade_private.fixed_level_max(v text,l bigint) returns int language sql immutable set search_path='' as $$
 select case when v='potion-sort-v1' then (array[20,25,30,35,40])[l::int] when v='fourfold-v1' then (array[17,23,29,32,35])[l::int] else null end
$$;
create function elf_arcade_private.fixed_level_options(v text) returns jsonb language sql immutable set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object('number',i,'max_points',elf_arcade_private.fixed_level_max(v,i),'kind',elf_arcade_private.fixed_level_type(v)) order by i),'[]'::jsonb)
 from generate_series(1,elf_arcade_private.fixed_level_count(v)) i
$$;
create function elf_arcade_private.fixed_level_next(a uuid,g text,v text,ver text default 'fixed-level-v1') returns bigint language sql stable security definer set search_path='' as $$
 select min(i)::bigint from generate_series(1,elf_arcade_private.fixed_level_count(v)) i where not exists(select 1 from elf_arcade_private.fixed_level_completions q where q.player_id=a and q.game_id=g and q.validator=v and q.version=ver and q.level=i)
$$;
create function elf_arcade_private.fixed_level_completed(a uuid,g text,v text,ver text default 'fixed-level-v1') returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(level order by level),'[]'::jsonb) from elf_arcade_private.fixed_level_completions where player_id=a and game_id=g and validator=v and version=ver
$$;
-- Authored Syrup levels: BFS minimum pours 8,9,10,11,12, canonical states expanded 198,259,430,443,512.
create function elf_arcade_private.fixed_potion_level(l int) returns jsonb language plpgsql immutable set search_path='' as $$
declare patterns text[]:=array['CDBBBBCADDAACCAD','DCCAABBCADDDBABC','ADDBCCBDAABADCBC','AADBCCBCADDBACDB','CBDDBBACADCABDAC'];p text:=patterns[l];out jsonb;
begin
 select jsonb_agg(b order by i) into out from (select i,coalesce((select jsonb_agg(ascii(substr(p,i*4+j,1))-65 order by j) from generate_series(1,4) j where i<4),'[]'::jsonb) b from generate_series(0,5) i) q;
 return jsonb_build_object('version',1,'bottles',out,'capacity',4,'colors',4,'optimal_moves',l+7,'max_points',elf_arcade_private.fixed_level_max('potion-sort-v1',l));
end $$;
-- Curated disjoint boards: direct categories -> increasingly linguistic/knowledge-based links and longer cipher.
create function elf_arcade_private.fixed_fourfold_level(l int,p_seed text) returns jsonb language plpgsql stable set search_path='' as $$
declare sets text[][]:=array[['g084','g011','g067','g045'],['g001','g017','g038','g156'],['g009','g035','g098','g159'],['g097','g133','g194','g204'],['g158','g192','g205','g224']];
 seals text[]:=array['PIG','QUEEN','CURTAIN','ECSTATIC','MINUSCULE'];shifts int[]:=array[1,5,9,17,25];ids text[];g record;groups jsonb:='[]';tiles jsonb;groups_out jsonb:='[]';used text[]:='{}';w jsonb;seal int;alphabet text:='ABCDEFGHIJKLMNOPQRSTUVWXYZ';shift int:=shifts[l];sealed_word text:=seals[l];code text;
begin
 ids:=array[sets[l][1],sets[l][2],sets[l][3],sets[l][4]];
 for g in select * from elf_arcade_private.fourfold_groups f where f.id=any(ids) order by array_position(ids,f.id) loop
  if exists(select 1 from jsonb_array_elements_text(g.words) v where v=any(used)) then raise exception 'Authored FourFold group overlap';end if;
  groups:=groups||jsonb_build_array(jsonb_build_object('name',g.name,'words',g.words));used:=used||array(select jsonb_array_elements_text(g.words));
 end loop;
 if cardinality(used)<>16 or jsonb_array_length(groups)<>4 or not sealed_word=any(used) then raise exception 'Authored FourFold board invalid';end if;
 select jsonb_agg(jsonb_build_object('id',(ord-1)::int,'word',word) order by ord) into tiles from (select u word,row_number() over(order by elf_arcade_private.fair_number(p_seed,'tile:'||u,2147483647),u) ord from unnest(used) u) q;
 for w in select value from jsonb_array_elements(groups) loop groups_out:=groups_out||jsonb_build_array(w||jsonb_build_object('tiles',(select jsonb_agg(value->'id' order by (value->>'id')::int) from jsonb_array_elements(tiles) t where w->'words' @> jsonb_build_array(value->>'word'))));end loop;
 select (value->>'id')::int into seal from jsonb_array_elements(tiles) where value->>'word'=sealed_word;
 code:=translate(sealed_word,alphabet,substr(alphabet,shift+1)||substr(alphabet,1,shift));
 return jsonb_build_object('phase','battle','groups',groups_out,'tiles',tiles,'sealed_id',seal,'code',code,'shift',shift,'unlocked',false,'solved','[]'::jsonb,'wrong','[]'::jsonb,'mistakes',0,'seal_errors',0,'notice','');
end $$;
create function elf_arcade_private.fixed_level_challenge(a uuid,p_game text,p_validator text,p_ts timestamptz,p_level bigint default null)
 returns table(challenge jsonb,secret jsonb) language plpgsql volatile security definer set search_path='' as $$
declare version_key text:='fixed-level-v1';idx bigint;stored elf_arcade_private.fixed_level_challenges;c jsonb;s jsonb;fp text;tries int;pre bigint;entropy uuid;level_seed text;
begin
 if not elf_arcade_private.indexed_game(p_validator) then if p_level is not null then raise exception 'This cabinet has no selectable levels';end if;return query select w.challenge,w.secret from elf_arcade_private.ranked_week_challenge(p_game,p_validator,p_ts) w;return;end if;
 idx:=coalesce(p_level,elf_arcade_private.fixed_level_next(a,p_game,p_validator,version_key),1);
 if idx<1 or idx>elf_arcade_private.fixed_level_count(p_validator) then raise exception 'Level is unavailable';end if;
 perform pg_advisory_xact_lock(hashtextextended(p_game||'|'||p_validator||'|'||version_key,718));
 select * into stored from elf_arcade_private.fixed_level_challenges w where w.game_id=p_game and w.validator=p_validator and w.version=version_key and w.level=idx;
 if found then c:=stored.challenge;s:=stored.initial_secret;
 else
  -- Materialize predecessors in deterministic order even when any authored level is selected first.
  if idx>1 then for pre in 1..idx-1 loop perform elf_arcade_private.fixed_level_challenge(a,p_game,p_validator,p_ts,pre);end loop;end if;
  select n.entropy into entropy from elf_arcade_private.fixed_level_namespace n where n.version=version_key;
  if entropy is null then raise exception 'Fixed level namespace unavailable';end if;
  for tries in 1..32 loop
   -- Stable private namespace-derived seed for this level and collision retry; never caller-controlled.
   level_seed:=encode(sha256(convert_to(entropy::text||'|'||version_key||'|'||p_game||'|'||p_validator||'|'||idx||'|'||tries,'UTF8')),'hex');
   perform setseed((2.0*elf_arcade_private.fair_number(level_seed,'generator',2147483647)::numeric/2147483646.0-1.0)::double precision);
   secret:=null;challenge:=null;
  if p_validator='potion-sort-v1' then challenge:=elf_arcade_private.fixed_potion_level(idx::int);
 elsif p_validator='fourfold-v1' then secret:=elf_arcade_private.fixed_fourfold_level(idx::int,level_seed);challenge:=jsonb_build_object('version',1,'max_points',elf_arcade_private.fixed_level_max(p_validator,idx))||elf_arcade_private.fourfold_public(secret);
 elsif p_validator='fleet-v1' then secret:=elf_arcade_private.fleet_new();challenge:=jsonb_build_object('version',1,'size',10,'ship_sizes',jsonb_build_array(5,4,3,3,2))||elf_arcade_private.fleet_public(secret);
 elsif p_validator='word-tiles-v1' then secret:=elf_arcade_private.word_new();challenge:=jsonb_build_object('version',1,'size',15,'turns',10)||elf_arcade_private.word_public(secret);
 elsif p_validator='word-salad-v1' then secret:=elf_arcade_private.salad_new();challenge:=jsonb_build_object('version',1)||elf_arcade_private.salad_public(secret);
 elsif p_validator='letter-sort-v1' then secret:=elf_arcade_private.letter_new();challenge:=jsonb_build_object('version',1)||secret;
 elsif p_validator='festive-blocks-v1' then secret:=elf_arcade_private.blocks_new();challenge:=jsonb_build_object('version',1)||secret;
 else challenge:=elf_arcade_private.challenge(p_validator);end if;


   c:=challenge-'tokens';s:=secret;
   if p_validator='jigsaw-v1' then c:=c||jsonb_build_object('seed',encode(sha256(convert_to(level_seed||'|jigsaw','UTF8')),'hex'));end if;
   if s is not null then s:=s||jsonb_build_object('fair_draw_seed',encode(sha256(convert_to(level_seed||'|continuation','UTF8')),'hex'));end if;
   fp:=encode(sha256(convert_to((case when p_validator='fourfold-v1' then (select jsonb_agg(g->'words' order by (g->'words')::text) from jsonb_array_elements(s->'groups') q(g)) when p_validator='letter-sort-v1' then s else c||coalesce(s-'fair_draw_seed','{}'::jsonb) end)::text,'UTF8')),'hex');
   exit when not exists(select 1 from elf_arcade_private.fixed_level_challenges x where x.game_id=p_game and x.validator=p_validator and x.version=version_key and x.level<idx and x.level>=greatest(1,idx-7) and x.fingerprint=fp);
  end loop;
  -- Re-seed this private session with unpredictable entropy after deterministic generation.
  perform setseed((2.0*elf_arcade_private.fair_number(gen_random_uuid()::text,'reset',2147483647)::numeric/2147483646.0-1.0)::double precision);
  c:=c||jsonb_build_object('ranked_policy',version_key,'ranked_level',idx);
  insert into elf_arcade_private.fixed_level_challenges values(p_game,p_validator,version_key,idx,c,s,fp);
 end if;
 if p_validator='jigsaw-v1' then c:=c||jsonb_build_object('tokens',(select jsonb_agg(gen_random_uuid()::text) from generate_series(1,36)));end if;
 return query select c,s;
end $$;
create function elf_arcade_private.fixed_level_complete(r elf_arcade_private.attempts,eligible boolean,points int) returns int language plpgsql volatile security definer set search_path='' as $$
declare ver text:=r.challenge->>'ranked_policy';idx bigint;old_best int;
begin
 if ver is distinct from 'fixed-level-v1' or eligible is not true then return 0;end if;
 idx:=(r.challenge->>'ranked_level')::bigint;
 if idx<1 or idx>elf_arcade_private.fixed_level_count(r.validator) then raise exception 'Ranked level unavailable';end if;
 insert into elf_arcade_private.fixed_level_results values(r.id);
 select best_points into old_best from elf_arcade_private.fixed_level_completions where player_id=r.player_id and game_id=r.game_id and validator=r.validator and version=ver and level=idx for update;
 if not found then insert into elf_arcade_private.fixed_level_completions values(r.player_id,r.game_id,r.validator,ver,idx,r.id,points);return 0;end if;
 update elf_arcade_private.fixed_level_completions set best_points=greatest(best_points,points) where player_id=r.player_id and game_id=r.game_id and validator=r.validator and version=ver and level=idx;
 -- Full payout for every eligible replay: old best is informational only.
 return old_best;
end $$;
create function elf_arcade_private.level_timed(v text) returns boolean language sql immutable set search_path='' as $$
 select v in ('potion-sort-v1','fourfold-v1','mahjong-v1','star-battle-v1','arrow-escape-v1','ice-links-v1','jigsaw-v1','word-salad-v1')
$$;
-- Wall-clock server elapsed is deliberately used for a tie only. Help pause still freezes gameplay/scoring,
-- but studying a static puzzle during pause must not manufacture a faster competitive time.
create function elf_arcade_private.level_tie_ms(r elf_arcade_private.attempts) returns bigint language sql immutable set search_path='' as $$
 select case when r.challenge->>'ranked_policy'='fixed-level-v1' and r.status='finished' and elf_arcade_private.level_timed(r.validator)
 then greatest(0,floor(extract(epoch from (r.completed_at-r.started_at))*1000))::bigint else null end
$$;
create function public.elf_arcade_level_leaderboard(p_game_id text,p_limit int,p_level bigint default null) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare a uuid:=elf_arcade_private.actor();g elf_arcade_private.games;wk date:=elf_arcade_private.uk_week(now());lim int:=greatest(1,least(coalesce(p_limit,25),50));idx bigint;fixed boolean;available bigint;begin
 if not elf_arcade_private.is_open() then raise exception 'Arcade is not open' using errcode='42501';end if;
 select * into g from elf_arcade_private.games where id=p_game_id and active;
 if not found then raise exception 'Game unavailable';end if;
 fixed:=elf_arcade_private.indexed_game(g.validator);
 if fixed then available:=elf_arcade_private.fixed_level_count(g.validator);idx:=coalesce(p_level,elf_arcade_private.fixed_level_next(a,g.id,g.validator),1);if idx<1 or idx>available then raise exception 'Level is unavailable';end if;
 elsif p_level is not null then raise exception 'This cabinet has no selectable levels';end if;
 return (with best as(
 select distinct on (r.player_id) r.player_id,p.display_name name,elf_arcade_private.public_arcade_score(r) score,
 case when fixed and elf_arcade_private.level_timed(r.validator) then elf_arcade_private.level_tie_ms(r) when g.ranking='desc' then -r.score else r.score end raw_tie,
 elf_arcade_private.level_tie_ms(r) tie_time_ms,
 elf_arcade_private.arcade_game_stat(r) game_stat,r.completed_at
 from elf_arcade_private.attempts r join public.profiles p on p.id=r.player_id
 where r.game_id=g.id and r.status='finished' and ((fixed and r.challenge->>'ranked_policy'='fixed-level-v1' and (r.challenge->>'ranked_level')::bigint=idx and exists(select 1 from elf_arcade_private.fixed_level_results x where x.attempt_id=r.id)) or (not fixed and r.challenge->>'ranked_policy'='matched-week-v1' and r.challenge->>'ranked_week'=wk::text)) and elf_admin_private.moderation_state(r.player_id)->>'status'='active'
 order by r.player_id,elf_arcade_private.public_arcade_score(r) desc,raw_tie,r.completed_at,r.id
 ), ranked as(select rank() over(order by score desc,raw_tie) rank,player_id,name,score,'points'::text score_unit,game_stat,tie_time_ms,completed_at from best),
 top_rows as(select * from ranked order by rank,completed_at,player_id limit lim)
 select jsonb_build_object('game_id',g.id,'ranked',elf_arcade_private.game_ranked(g),'week_start',case when not fixed then wk end,'ranking_policy',case when fixed then 'fixed-level-v1' else 'matched-week-v1' end,'level',idx,'level_count',available,'level_type',case when fixed then elf_arcade_private.fixed_level_type(g.validator) end,'next_level',case when fixed then elf_arcade_private.fixed_level_next(a,g.id,g.validator) end,'completed_levels',case when fixed then elf_arcade_private.fixed_level_completed(a,g.id,g.validator) end,'tie_break',case when fixed and elf_arcade_private.level_timed(g.validator) then 'server_wall_time' end,'score_unit',case when elf_arcade_private.game_ranked(g) then 'points' else null end,'rows',coalesce((select jsonb_agg(to_jsonb(top_rows) order by rank,completed_at,player_id) from top_rows),'[]'::jsonb),'personal_best',(select score from ranked where player_id=a)));
end $$;
create or replace function public.elf_arcade_leaderboard(p_game_id text,p_limit int default 25) returns jsonb language sql stable security definer set search_path='' as $$
 select public.elf_arcade_level_leaderboard(p_game_id,p_limit,null)
$$;
-- Clone the exact existing, owner-locked, idempotent start RPC to add an explicit unlocked level.
do $start$
declare src text;old_header text:='FUNCTION public.elf_arcade_start(p_game_id text, p_request_id uuid)';new_header text:='FUNCTION public.elf_arcade_start_level(p_game_id text, p_request_id uuid, p_level bigint)';
begin
 src:=pg_get_functiondef('public.elf_arcade_start(text,uuid)'::regprocedure);
 if position(old_header in src)=0 or position('elf_arcade_private.indexed_challenge(a,g.id,g.validator,ts)' in src)=0 then raise exception 'Fixed level start prerequisite mismatch';end if;
 src:=replace(src,old_header,new_header);
 src:=replace(src,'elf_arcade_private.indexed_challenge(a,g.id,g.validator,ts)','elf_arcade_private.fixed_level_challenge(a,g.id,g.validator,ts,p_level)');
 src:=replace(src,'if r.game_id<>p_game_id then raise exception ''Request already used for another game'';end if;','if r.game_id<>p_game_id then raise exception ''Request already used for another game'';end if; if p_level is not null and (r.challenge->>''ranked_level'')::bigint is distinct from p_level then raise exception ''Request already used for another level'';end if;');
 execute src;
end $start$;
create or replace function public.elf_arcade_start(p_game_id text,p_request_id uuid) returns jsonb language sql volatile security definer set search_path='' as $$
 select public.elf_arcade_start_level(p_game_id,p_request_id,null)
$$;
create or replace function elf_arcade_private.reward_descriptor(r elf_arcade_private.attempts) returns jsonb language sql immutable set search_path='' as $$
 select case when r.reward_policy='score-v4' and r.challenge->>'ranked_policy'='fixed-level-v1' then elf_arcade_private.fair_catalog_policy(r.game_id,r.validator)||jsonb_build_object('ranked_policy','fixed-level-v1','ranked_level',(r.challenge->>'ranked_level')::bigint,'level_type',elf_arcade_private.fixed_level_type(r.validator))||case when r.challenge ? 'max_points' then jsonb_build_object('perfect_points',(r.challenge->>'max_points')::int,'points_description','Maximum '||(r.challenge->>'max_points')||' points for this fixed level; mistakes or extra moves reduce the score.') else '{}'::jsonb end
 when r.reward_policy='score-v4' and r.challenge->>'ranked_policy'='matched-week-v1' then elf_arcade_private.fair_catalog_policy(r.game_id,r.validator)||jsonb_build_object('ranked_week',r.challenge->>'ranked_week')||case when r.challenge ? 'ranked_index' then jsonb_build_object('ranked_index',(r.challenge->>'ranked_index')::bigint) else '{}'::jsonb end
 when r.reward_policy='score-v4' then elf_arcade_private.common_score_policy(r.game_id,r.validator) when r.reward_policy='score-v3' then elf_arcade_private.score_policy(r.game_id,r.validator) when r.reward_policy='performance-v2' then elf_arcade_private.performance_policy(r.game_id,r.validator)
 else jsonb_build_object('version','flat-v1','mode','clear','max_tickets',r.reward_amount,'summary',r.reward_amount||' Tickets for a qualifying completed run.') end
$$;
create or replace function elf_arcade_private.fair_puzzle_points(r elf_arcade_private.attempts,p_trace jsonb,p_score int,eligible boolean) returns int language plpgsql stable security definer set search_path='' as $$
declare optimum int;actual int;maximum int;errors int;st jsonb;policy jsonb:=elf_arcade_private.score_policy(r.game_id,r.validator);
begin
 if r.challenge->>'ranked_policy'='fixed-level-v1' and r.reward_policy='score-v4' then
  if eligible is not true then return 0;end if;
  if r.validator='potion-sort-v1' then
   optimum:=(r.challenge->>'optimal_moves')::int;maximum:=(r.challenge->>'max_points')::int;actual:=jsonb_array_length(p_trace);
   if optimum not between 8 and 12 or maximum is distinct from elf_arcade_private.fixed_level_max(r.validator,(r.challenge->>'ranked_level')::bigint) or actual<optimum then raise exception 'Invalid fixed Syrup level proof';end if;
   return greatest(maximum/2,maximum-(actual-optimum));
  elsif r.validator='fourfold-v1' then
   maximum:=(r.challenge->>'max_points')::int;select secret into st from elf_arcade_private.action_state where attempt_id=r.id;
   if maximum is distinct from elf_arcade_private.fixed_level_max(r.validator,(r.challenge->>'ranked_level')::bigint) or st is null or jsonb_array_length(st->'solved')<>4 or not (st->>'unlocked')::boolean then return 0;end if;
   errors:=(st->>'mistakes')::int+(st->>'seal_errors')::int;return round(maximum/(1+.05*errors))::int;
  else return elf_arcade_private.common_points(policy,elf_arcade_private.score_reward_points(policy,p_score,eligible));end if;
 end if;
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
do $patch$
declare p record;src text;occ int;target regprocedure;
begin
 for p in select * from (values
 ('elf_arcade_private.arcade_game_stat(elf_arcade_private.attempts)',1,$old$r.challenge->>'ranked_policy'='matched-week-v1'$old$,$new$r.challenge->>'ranked_policy' in ('matched-week-v1','fixed-level-v1')$new$),
 ('elf_arcade_private.complete_ranked(elf_arcade_private.attempts,integer,jsonb,timestamp with time zone,boolean)',1,$old$perform elf_arcade_private.indexed_complete(r,eligible);$old$,$new$perform elf_arcade_private.indexed_complete(r,eligible);perform elf_arcade_private.fixed_level_complete(r,eligible,points);$new$),
 ('public.elf_arcade_catalog()',1,$old$'ranked_next_index',case when elf_arcade_private.indexed_game(validator) then elf_arcade_private.indexed_next(a,id,validator,elf_arcade_private.uk_week(now())) end$old$,$new$'ranked_next_level',case when elf_arcade_private.indexed_game(validator) then elf_arcade_private.fixed_level_next(a,id,validator) end,'ranked_level_policy',case when elf_arcade_private.indexed_game(validator) then 'fixed-level-v1' end,'ranked_level_type',case when elf_arcade_private.indexed_game(validator) then elf_arcade_private.fixed_level_type(validator) end,'ranked_level_options',elf_arcade_private.fixed_level_options(validator),'ranked_completed_levels',case when elf_arcade_private.indexed_game(validator) then elf_arcade_private.fixed_level_completed(a,id,validator) end$new$),
 ('elf_arcade_private.finish_receipt(elf_arcade_private.attempts)',1,$old$and (case when r.challenge ? 'ranked_week' then t.challenge->>'ranked_week'=r.challenge->>'ranked_week' else not (t.challenge ? 'ranked_week') end) and (case when r.challenge ? 'ranked_index' then t.challenge->>'ranked_index'=r.challenge->>'ranked_index' else not (t.challenge ? 'ranked_index') end)$old$,$new$and (case when r.challenge->>'ranked_policy'='fixed-level-v1' then t.challenge->>'ranked_policy'='fixed-level-v1' and t.challenge->>'ranked_level'=r.challenge->>'ranked_level' else coalesce(t.challenge->>'ranked_policy','')<>'fixed-level-v1' and (case when r.challenge ? 'ranked_week' then t.challenge->>'ranked_week'=r.challenge->>'ranked_week' else not (t.challenge ? 'ranked_week') end) and (case when r.challenge ? 'ranked_index' then t.challenge->>'ranked_index'=r.challenge->>'ranked_index' else not (t.challenge ? 'ranked_index') end) end)$new$),
 ('elf_arcade_private.action_result(elf_arcade_private.attempts,integer)',1,$old$r.challenge ? 'ranked_index' and st.secret->>'phase'='done'$old$,$new$(r.challenge ? 'ranked_index' or r.challenge->>'ranked_policy'='fixed-level-v1') and st.secret->>'phase'='done'$new$)
 ) as x(signature,expected,old_text,new_text)
 loop target:=to_regprocedure(p.signature);if target is null then raise exception 'Fixed level prerequisite missing: %',p.signature;end if;src:=pg_get_functiondef(target);occ:=(length(src)-length(replace(src,p.old_text,'')))/length(p.old_text);if occ<>p.expected then raise exception 'Fixed level migration incompatible % expected % found %',p.signature,p.expected,occ;end if;execute replace(src,p.old_text,p.new_text);end loop;
end $patch$;
revoke all on all functions in schema elf_arcade_private from public,anon,authenticated,service_role;
revoke all on function public.elf_arcade_start_level(text,uuid,bigint),public.elf_arcade_level_leaderboard(text,int,bigint) from public,anon,service_role;
grant execute on function public.elf_arcade_start_level(text,uuid,bigint),public.elf_arcade_level_leaderboard(text,int,bigint) to authenticated;
commit;
