-- Jigsaw table v3: private per-competitor progress; no clock in scoring.
-- Existing attempts/receipts and all historical Elflympics rows remain intact.
begin;
insert into elf_arcade_private.fixed_level_namespace values('jigsaw-table-v3',gen_random_uuid());
create table elf_arcade_private.jigsaw_picture_catalog(id text primary key check(id~'^puzzle-[0-9]{2,4}$' and id<>'puzzle-00'),title text not null);
insert into elf_arcade_private.jigsaw_picture_catalog(id,title) values ('puzzle-01','Cotswold Lane'),('puzzle-02','Coastal Harbour'),('puzzle-03','Garden Pond'),('puzzle-04','Bakery Window'),('puzzle-05','Railway Station'),('puzzle-06','Woodland Friends'),('puzzle-07','Vintage Fairground'),('puzzle-08','Mediterranean Courtyard'),('puzzle-09','Mountain Lake'),('puzzle-10','Canal Narrowboat'),('puzzle-11','Flower and Fruit Market'),('puzzle-12','Tropical Aviary'),('puzzle-13','Cottage Kitchen'),('puzzle-14','Seaside Lighthouse'),('puzzle-15','Wildlife Meadow'),('puzzle-16','Old Library'),('puzzle-17','Country Farmyard'),('puzzle-18','Japanese Garden');
alter table elf_arcade_private.jigsaw_picture_catalog enable row level security;
revoke all on elf_arcade_private.jigsaw_picture_catalog from public,anon,authenticated,service_role;
create table elf_arcade_private.jigsaw_table_progress(
 player_id uuid not null references public.profiles(id) on delete cascade,
 picture text not null references elf_arcade_private.jigsaw_picture_catalog(id) on delete restrict,
 grid int not null check(grid between 3 and 8),
 generation uuid not null unique,
 seed text not null,tokens jsonb not null,placed jsonb not null default '[]',loose jsonb not null default '{}',
 revision int not null default 0 check(revision>=0),
 attempt_id uuid references elf_arcade_private.attempts(id) on delete set null,
 completed_attempt uuid references elf_arcade_private.attempts(id) on delete set null,
 updated_at timestamptz not null default clock_timestamp(),
 primary key(player_id,picture,grid)
);
create unique index jigsaw_one_unfinished on elf_arcade_private.jigsaw_table_progress(player_id) where completed_attempt is null;
alter table elf_arcade_private.jigsaw_table_progress enable row level security;
revoke all on elf_arcade_private.jigsaw_table_progress from public,anon,authenticated,service_role;
create function elf_arcade_private.jigsaw_is_table(r elf_arcade_private.attempts) returns boolean language sql immutable set search_path='' as $$
 select coalesce(r.validator='jigsaw-v1' and r.challenge->>'version'='3' and r.challenge->>'rules'='table-v3' and r.challenge->>'art_version'='arcade-table-v3',false)
$$;
create function elf_arcade_private.jigsaw_points(n int) returns int language sql immutable set search_path='' as $$
 select case when n between 3 and 8 then 10*(n*n/4) else null end
$$;
create function elf_arcade_private.jigsaw_table_policy() returns jsonb language sql immutable set search_path='' as $$
 select jsonb_build_object('mode','score','rules','table-v3','version','score-v4','points_basis','native','raw_score_step',10,'score_step',10,'summary','1 Ticket per 10 points. Complete the whole puzzle to earn Tickets.','points_description','Tickets are based only on piece count; no timer.','ranked_policy','fixed-level-v1')
$$;
create function elf_arcade_private.jigsaw_table_state(p elf_arcade_private.jigsaw_table_progress,st text default 'active') returns jsonb language sql stable set search_path='' as $$
 select jsonb_build_object('status',st,'attempt_id',p.attempt_id,'generation',p.generation,'revision',p.revision,'placed',p.placed,'loose',p.loose,'placed_count',jsonb_array_length(p.placed))
$$;
-- Accept only true native snap trace rows and normalized loose-piece centres.
create function elf_arcade_private.jigsaw_table_validate(n int,tk jsonb,pl jsonb,lo jsonb) returns boolean language plpgsql immutable set search_path='' as $$
declare p jsonb;id int;rr int;cc int;x int;y int;used int[]:='{}';tid text;item record;
begin
 if n not between 3 and 8 or jsonb_typeof(tk) is distinct from 'array' or jsonb_array_length(tk)<>n*n
 or jsonb_typeof(pl) is distinct from 'array' or jsonb_typeof(lo) is distinct from 'object'
 or octet_length(pl::text)>8192 or octet_length(lo::text)>8192 or jsonb_array_length(pl)>n*n then return false;end if;
 for p in select value from jsonb_array_elements(pl) loop
  if jsonb_typeof(p) is distinct from 'array' or jsonb_array_length(p)<>5 or jsonb_typeof(p->0) is distinct from 'string'
  or not elf_arcade_private.valid_int(p->1,0,n-1) or not elf_arcade_private.valid_int(p->2,0,n-1)
  or jsonb_typeof(p->3) is distinct from 'number' or jsonb_typeof(p->4) is distinct from 'number'
  or (p->>3)!~'^-?[0-9]{1,3}$' or (p->>4)!~'^-?[0-9]{1,3}$' then return false;end if;
  rr:=(p->>1)::int;cc:=(p->>2)::int;x:=(p->>3)::int;y:=(p->>4)::int;id:=rr*n+cc;tid:=p->>0;
  if id=any(used) or tk->>id is distinct from tid or x*x+y*y>241*241 then return false;end if;
  used:=array_append(used,id);
 end loop;
 for item in select key,value from jsonb_each(lo) loop
  select (ordinality-1)::int into id from jsonb_array_elements_text(tk) with ordinality t(v,ordinality) where v=item.key;
  if not found or id=any(used) or jsonb_typeof(item.value) is distinct from 'array' or jsonb_array_length(item.value)<>2
  or jsonb_typeof(item.value->0) is distinct from 'number' or jsonb_typeof(item.value->1) is distinct from 'number'
  or (item.value->>0)!~'^[0-9]{1,5}$' or (item.value->>1)!~'^[0-9]{1,5}$' then return false;end if;
  if (item.value->>0)::int>10000 or (item.value->>1)::int>10000 then return false;end if;
 end loop;
 return true;
end $$;
create function public.elf_jigsaw_list() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare a uuid:=elf_arcade_private.actor();out jsonb;
begin
 select jsonb_build_object('saves',coalesce(jsonb_agg(jsonb_build_object('picture',p.picture,'grid',p.grid,'generation',p.generation,'revision',p.revision,'placed_count',jsonb_array_length(p.placed),'updated_at',p.updated_at) order by p.updated_at desc),'[]'::jsonb))
 into out from elf_arcade_private.jigsaw_table_progress p where p.player_id=a and p.completed_attempt is null;
 return out;
end $$;
create function public.elf_jigsaw_begin(p_picture text,p_grid int,p_request_id uuid,p_restart boolean default false) returns jsonb language plpgsql volatile security definer set search_path='' as $$
declare a uuid:=elf_arcade_private.actor();p elf_arcade_private.jigsaw_table_progress;r elf_arcade_private.attempts;g elf_arcade_private.games;ts timestamptz;d date;w text;c jsonb;
begin
 if p_picture is null or not exists(select 1 from elf_arcade_private.jigsaw_picture_catalog where id=p_picture) or p_grid is null or p_grid not between 3 and 8 or p_request_id is null or p_restart is null then raise exception 'Invalid Jigsaw selection';end if;
 if not elf_arcade_private.is_open() then raise exception 'Arcade is not open' using errcode='42501';end if;
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));ts:=clock_timestamp();d:=(ts at time zone 'Europe/London')::date;
 update elf_arcade_private.attempts set status='expired' where player_id=a and status='active' and (expires_at<=ts or elf_arcade_private.pause_deadline(id,expires_at)<=ts);
 select * into r from elf_arcade_private.attempts where player_id=a and request_id=p_request_id;
 if found then
  if not elf_arcade_private.jigsaw_is_table(r) or r.challenge->>'picture'<>p_picture or (r.challenge->>'grid')::int<>p_grid then raise exception 'Request already used for another game';end if;
  return elf_arcade_private.attempt_state(r)||case when r.status='finished' then jsonb_build_object('result',elf_arcade_private.finish_receipt(r)) else '{}'::jsonb end;
 end if;
 select * into g from elf_arcade_private.games where id='jigsaw' and elf_arcade_private.game_ranked(games);
 if not found then raise exception 'This cabinet is not available';end if;
 if exists(select 1 from elf_arcade_private.attempts q where q.player_id=a and q.status='active' and not elf_arcade_private.jigsaw_is_table(q)) then raise exception 'A ranked game is already in progress';end if;
 select * into p from elf_arcade_private.jigsaw_table_progress where player_id=a and completed_attempt is null for update;
 if found and p_restart is false and (p.picture<>p_picture or p.grid<>p_grid) then raise exception 'Scrap your unfinished Jigsaw before starting another';end if;
 if found and p_restart is false and p.attempt_id is not null then
  select * into r from elf_arcade_private.attempts where id=p.attempt_id and player_id=a and status='active' for update;
  if found then return elf_arcade_private.attempt_state(r);end if;
 end if;
 -- Only an explicitly authorised restart may discard the one unfinished table.
 update elf_arcade_private.attempts q set status='abandoned' where q.player_id=a and q.status='active' and elf_arcade_private.jigsaw_is_table(q);
 if p_restart then delete from elf_arcade_private.jigsaw_table_progress where player_id=a and completed_attempt is null;end if;
 if p.generation is null or p_restart then
  insert into elf_arcade_private.jigsaw_table_progress(player_id,picture,grid,generation,seed,tokens,updated_at)
  values(a,p_picture,p_grid,gen_random_uuid(),gen_random_uuid()::text,(select jsonb_agg(gen_random_uuid()::text) from generate_series(1,p_grid*p_grid)),ts)
  on conflict(player_id,picture,grid) do update set generation=excluded.generation,seed=excluded.seed,tokens=excluded.tokens,placed='[]',loose='{}',revision=0,attempt_id=null,completed_attempt=null,updated_at=ts returning * into p;
 end if;
 c:=jsonb_build_object('version',3,'art_version','arcade-table-v3','rules','table-v3','ranked_policy','fixed-level-v1','ranked_level',p_grid-2,'grid',p_grid,'picture',p_picture,'seed',p.seed,'tokens',p.tokens,'generation',p.generation,'placed',p.placed,'loose',p.loose,'revision',p.revision);
 w:=elf_arcade_private.weekly_game(ts);
 insert into elf_arcade_private.attempts(player_id,request_id,game_id,validator,challenge,started_at,expires_at,uk_day,reward_kind,reward_amount,reward_policy)
 values(a,p_request_id,'jigsaw','jigsaw-v1',c,ts,ts+interval '7 days',d,case when w='jigsaw' then 'snowball' else 'ticket' end,g.reward,'score-v4') returning * into r;
 update elf_arcade_private.jigsaw_table_progress set attempt_id=r.id,updated_at=ts where player_id=a and picture=p_picture and grid=p_grid;
 return elf_arcade_private.attempt_state(r);
end $$;
create function public.elf_jigsaw_save(p_attempt_id uuid,p_generation uuid,p_revision int,p_placed jsonb,p_loose jsonb) returns jsonb language plpgsql volatile security definer set search_path='' as $$
declare a uuid:=elf_arcade_private.actor();p elf_arcade_private.jigsaw_table_progress;r elf_arcade_private.attempts;ts timestamptz;pl jsonb;points int;
begin
 if p_attempt_id is null or p_generation is null or p_revision is null or p_revision<0 then raise exception 'Invalid Jigsaw save';end if;
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));ts:=clock_timestamp();
 select * into r from elf_arcade_private.attempts where id=p_attempt_id and player_id=a for update;
 if not found or not elf_arcade_private.jigsaw_is_table(r) or r.challenge->>'generation' is distinct from p_generation::text then raise exception 'Attempt unavailable' using errcode='42501';end if;
 if r.status='finished' then return jsonb_build_object('status','finished','attempt_id',r.id,'generation',p_generation,'revision',(r.challenge->>'revision')::int,'placed',r.challenge->'placed','loose',r.challenge->'loose','placed_count',jsonb_array_length(r.challenge->'placed'),'result',elf_arcade_private.finish_receipt(r));end if;
 select * into p from elf_arcade_private.jigsaw_table_progress where player_id=a and generation=p_generation for update;
 if not found or p.attempt_id is distinct from r.id then raise exception 'This Jigsaw save has been replaced' using errcode='42501';end if;
 if r.status<>'active' or ts>=r.expires_at or not elf_arcade_private.is_open() then
  if r.status='active' then update elf_arcade_private.attempts set status='expired' where id=r.id;end if;
  return elf_arcade_private.jigsaw_table_state(p,'expired');
 end if;
 if not exists(select 1 from elf_arcade_private.games where id='jigsaw' and elf_arcade_private.game_ranked(games)) then raise exception 'This cabinet is not available';end if;
 if elf_arcade_private.pause_is_open(r.id) then raise exception 'Resume before saving';end if;
 if not elf_arcade_private.jigsaw_table_validate(p.grid,p.tokens,p_placed,p_loose) then raise exception 'Invalid Jigsaw piece placement';end if;
 select coalesce(jsonb_agg(value order by (value->>1)::int,(value->>2)::int),'[]'::jsonb) into pl from jsonb_array_elements(p_placed);
 if p_revision<>p.revision then
  if p_revision=p.revision-1 and pl=p.placed and p_loose=p.loose then return elf_arcade_private.jigsaw_table_state(p);end if;
  return elf_arcade_private.jigsaw_table_state(p,'conflict');
 end if;
 if not (pl @> p.placed) then raise exception 'Previously snapped Jigsaw pieces cannot be removed';end if;
 if pl=p.placed and p_loose=p.loose then return elf_arcade_private.jigsaw_table_state(p);end if;
 update elf_arcade_private.jigsaw_table_progress set placed=pl,loose=p_loose,revision=revision+1,updated_at=ts where generation=p_generation returning * into p;
 update elf_arcade_private.attempts set challenge=challenge||jsonb_build_object('placed',p.placed,'loose',p.loose,'revision',p.revision) where id=r.id returning * into r;
 if jsonb_array_length(p.placed)=p.grid*p.grid then
  points:=elf_arcade_private.jigsaw_points(p.grid);
  r:=elf_arcade_private.complete_ranked(r,points,p.placed,ts,true);
  update elf_arcade_private.jigsaw_table_progress set completed_attempt=r.id where generation=p_generation returning * into p;
  return elf_arcade_private.jigsaw_table_state(p,'finished')||jsonb_build_object('result',elf_arcade_private.finish_receipt(r));
 end if;
 return elf_arcade_private.jigsaw_table_state(p);
end $$;

-- New rules are exposed without changing pinned policies for earlier attempts.
do $patch$
declare p record;src text;occ int;target regprocedure;
begin
 for p in select * from (values
 ('elf_arcade_private.fixed_level_count(text)',1,$o$select case when v in$o$,$n$select case when v='jigsaw-v1' then 6 when v in$n$),
 ('elf_arcade_private.fixed_level_type(text)',1,$o$v in ('potion-sort-v1','fourfold-v1')$o$,$n$v in ('potion-sort-v1','fourfold-v1','jigsaw-v1')$n$),
 ('elf_arcade_private.fixed_level_max(text,bigint)',1,$o$select case when v='potion-sort-v1'$o$,$n$select case when v='jigsaw-v1' then elf_arcade_private.jigsaw_points(l::int+2) when v='potion-sort-v1'$n$),
 ('elf_arcade_private.fixed_level_next(uuid,text,text,text)',1,$o$q.version=ver$o$,$n$q.version=case when v='jigsaw-v1' then 'jigsaw-table-v3' else ver end$n$),
 ('elf_arcade_private.fixed_level_completed(uuid,text,text,text)',1,$o$version=ver$o$,$n$version=case when v='jigsaw-v1' then 'jigsaw-table-v3' else ver end$n$),
 ('elf_arcade_private.fixed_level_complete(elf_arcade_private.attempts,boolean,integer)',1,$o$idx:=(r.challenge->>'ranked_level')::bigint;$o$,$n$idx:=(r.challenge->>'ranked_level')::bigint;if elf_arcade_private.jigsaw_is_table(r) then ver:='jigsaw-table-v3';end if;$n$),
 ('elf_arcade_private.level_timed(text)',1,$o$,'jigsaw-v1'$o$,$n$$n$),
 ('elf_arcade_private.current_arcade_catalog_policy(text,text)',1,$o$select elf_arcade_private.fair_catalog_policy(p_game,p_validator)$o$,$n$select (case when p_game='jigsaw' and p_validator='jigsaw-v1' then elf_arcade_private.jigsaw_table_policy() else elf_arcade_private.fair_catalog_policy(p_game,p_validator) end)$n$),
 ('elf_arcade_private.reward_descriptor(elf_arcade_private.attempts)',1,$o$select case when r.reward_policy='score-v4'$o$,$n$select case when elf_arcade_private.jigsaw_is_table(r) then elf_arcade_private.jigsaw_table_policy()||jsonb_build_object('ranked_level',(r.challenge->>'ranked_level')::int,'level_type','level','perfect_points',elf_arcade_private.jigsaw_points((r.challenge->>'grid')::int)) when r.reward_policy='score-v4'$n$),
 ('elf_arcade_private.reward_descriptor(elf_arcade_private.attempts)',1,$o$'level_type',elf_arcade_private.fixed_level_type(r.validator)$o$,$n$'level_type',case when r.validator='jigsaw-v1' then 'round' else elf_arcade_private.fixed_level_type(r.validator) end$n$),
 ('elf_arcade_private.fair_puzzle_points(elf_arcade_private.attempts,jsonb,integer,boolean)',1,$o$begin
 if$o$,$n$begin
 if elf_arcade_private.jigsaw_is_table(r) then
  if eligible is not true or p_score is distinct from elf_arcade_private.jigsaw_points((r.challenge->>'grid')::int) then return 0;end if;
  return p_score;
 end if;
 if$n$),
 ('elf_arcade_private.arcade_game_stat(elf_arcade_private.attempts)',1,$o$select case when$o$,$n$select case when elf_arcade_private.jigsaw_is_table(r) then null when$n$),
 ('public.elf_arcade_level_leaderboard(text,int,bigint)',1,$o$where r.game_id=g.id and r.status='finished' and$o$,$n$where r.game_id=g.id and r.status='finished' and (r.validator<>'jigsaw-v1' or elf_arcade_private.jigsaw_is_table(r)) and$n$),
 ('elf_arcade_private.finish_receipt(elf_arcade_private.attempts)',2,$o$and (r.validator<>'cookie-co-replay-v1' or$o$,$n$and (r.validator<>'jigsaw-v1' or elf_arcade_private.jigsaw_is_table(t)=elf_arcade_private.jigsaw_is_table(r)) and (r.validator<>'cookie-co-replay-v1' or$n$),
 ('public.elf_arcade_start_level(text,uuid,bigint)',1,$o$select * into g from elf_arcade_private.games where id=p_game_id$o$,$n$if p_game_id='jigsaw' then raise exception 'Choose a Jigsaw picture and size';end if;
 select * into g from elf_arcade_private.games where id=p_game_id$n$),
 ('public.elf_arcade_finish(uuid,jsonb)',1,$o$if r.validator in ('christmas-dash-replay-v1'$o$,$n$if elf_arcade_private.jigsaw_is_table(r) then raise exception 'Use the Jigsaw save service';end if;
 if r.validator in ('christmas-dash-replay-v1'$n$)
 ) as x(signature,expected,old_text,new_text)
 loop
  target:=to_regprocedure(p.signature);if target is null then raise exception 'Jigsaw table prerequisite missing: %',p.signature;end if;
  src:=pg_get_functiondef(target);occ:=(length(src)-length(replace(src,p.old_text,'')))/length(p.old_text);
  if occ<>p.expected then raise exception 'Jigsaw table migration incompatible % expected % found %',p.signature,p.expected,occ;end if;
  execute replace(src,p.old_text,p.new_text);
 end loop;
end $patch$;
revoke all on function elf_arcade_private.jigsaw_is_table(elf_arcade_private.attempts),elf_arcade_private.jigsaw_points(int),elf_arcade_private.jigsaw_table_policy(),elf_arcade_private.jigsaw_table_state(elf_arcade_private.jigsaw_table_progress,text),elf_arcade_private.jigsaw_table_validate(int,jsonb,jsonb,jsonb) from public,anon,authenticated,service_role;
revoke all on function public.elf_jigsaw_list(),public.elf_jigsaw_begin(text,int,uuid,boolean),public.elf_jigsaw_save(uuid,uuid,int,jsonb,jsonb) from public,anon,service_role;
grant execute on function public.elf_jigsaw_list(),public.elf_jigsaw_begin(text,int,uuid,boolean),public.elf_jigsaw_save(uuid,uuid,int,jsonb,jsonb) to authenticated;
commit;
