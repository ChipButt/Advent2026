-- Server-owned action games. Hidden opponent/bag and idempotent action log stay private.
begin;
alter table elf_arcade_private.games add column ranked_enabled boolean not null default true,
 add column score_unit text not null default 'ms' check(score_unit in ('ms','shots','points')),
 add column ranking text not null default 'asc' check(ranking in ('asc','desc'));
update elf_arcade_private.games set validator='fleet-v1',ranked_enabled=false,score_unit='shots',min_ms=1000,
 reason='Free play now; ranked Fleet is being integrated.' where id='fleet-battle';
update elf_arcade_private.games set validator='word-tiles-v1',ranked_enabled=false,score_unit='points',ranking='desc',min_ms=1000,
 reason='Free play now; ranked word challenge is being integrated.' where id='word-tiles';
alter table elf_arcade_private.attempts drop constraint attempts_status_check,
 add check(status in ('active','finished','abandoned','expired','invalid','lost'));
alter table elf_arcade_private.attempts drop constraint attempts_score_check,
 add check(score>=0);
create table elf_arcade_private.action_state(
 attempt_id uuid primary key references elf_arcade_private.attempts(id) on delete cascade,
 secret jsonb not null, seq integer not null default 0 check(seq between 0 and 110),
 last_action_at timestamptz
);
create table elf_arcade_private.action_receipts(
 attempt_id uuid not null references elf_arcade_private.attempts(id) on delete cascade,
 request_id uuid not null, seq integer not null check(seq between 1 and 110),
 action_hash bytea not null check(octet_length(action_hash)=32),primary key(attempt_id,request_id),
 unique(attempt_id,seq)
);
create table elf_arcade_private.word_dictionary(word text collate "C" primary key check(word~'^[A-Z]{2,15}$'));
create table elf_arcade_private.word_dictionary_version(id int primary key check(id=1),entries integer not null,source_blob text not null);
alter table elf_arcade_private.action_state enable row level security;
alter table elf_arcade_private.action_receipts enable row level security;
alter table elf_arcade_private.word_dictionary enable row level security;
alter table elf_arcade_private.word_dictionary_version enable row level security;
revoke all on all tables in schema elf_arcade_private from public,anon,authenticated,service_role;
create function elf_arcade_private.game_ranked(g elf_arcade_private.games) returns boolean language sql stable security definer set search_path='' as $$
 select g.active and g.ranked_enabled and g.validator is not null
 and (g.validator<>'word-tiles-v1' or exists(select 1 from elf_arcade_private.word_dictionary_version where id=1))
$$;
create or replace function elf_arcade_private.weekly_game(t timestamptz) returns text language sql stable security definer set search_path='' as $$
 select w.game_id from elf_arcade_private.weekly w join elf_arcade_private.games g on g.id=w.game_id
 where w.week_start=elf_arcade_private.uk_week(t) and elf_arcade_private.game_ranked(g)
$$;
-- Fleet setup: exactly one non-overlapping, contiguous straight ship of each native size.
create function elf_arcade_private.fleet_valid(ships jsonb) returns boolean language plpgsql immutable set search_path='' as $$
declare sizes int[]:=array[5,4,3,3,2];i int;j int;v int;p jsonb;item jsonb;allcells int[]:='{}';cells int[];d int;
begin
 if jsonb_typeof(ships) is distinct from 'array' then return false;end if;
 if jsonb_array_length(ships)<>5 then return false;end if;
 for i in 1..5 loop
  p:=ships->(i-1);if jsonb_typeof(p) is distinct from 'array' then return false;end if;
  if jsonb_array_length(p)<>sizes[i] then return false;end if;
  cells:='{}';
  for item in select value from jsonb_array_elements(p) loop
   if not elf_arcade_private.valid_int(item,0,99) then return false;end if;
   v:=item::text::int;if v=any(allcells) then return false;end if;
   allcells:=array_append(allcells,v);cells:=array_append(cells,v);
  end loop;
  select array_agg(x order by x) into cells from unnest(cells) x;
  d:=cells[2]-cells[1];if d not in(1,10) then return false;end if;
  for j in 2..sizes[i] loop
   if cells[j]-cells[j-1]<>d or (d=1 and cells[j]/10<>cells[1]/10) then return false;end if;
  end loop;
 end loop;return true;
end $$;
create function elf_arcade_private.fleet_generate() returns jsonb language plpgsql volatile set search_path='' as $$
declare sizes int[]:=array[5,4,3,3,2];out jsonb:='[]';used int[]:='{}';ship int[];len int;trial int;
begin
 for trial in 1..20 loop
  out:='[]';used:='{}';
  foreach len in array sizes loop
   select cells into ship from(
    select array(select i+j*d from generate_series(0,len-1) j) cells
    from generate_series(0,99) i cross join (values(1),(10)) dirs(d)
    where (d=1 and i%10+len<=10) or (d=10 and i/10+len<=10)
   ) candidates where not (cells&&used) order by random() limit 1;
   if ship is null then exit;end if;out:=out||jsonb_build_array(to_jsonb(ship));used:=used||ship;
  end loop;
  if jsonb_array_length(out)=5 then return out;end if;
 end loop;raise exception 'Fleet generation failed';
end $$;
create function elf_arcade_private.ship_hit(f jsonb,cell int) returns boolean language sql immutable set search_path='' as $$
 select exists(select 1 from jsonb_array_elements(f) ship where ship.value @> jsonb_build_array(cell))
$$;
create function elf_arcade_private.shot_exists(shots jsonb,cell int) returns boolean language sql immutable set search_path='' as $$
 select exists(select 1 from jsonb_array_elements(shots) x where (x.value->>'cell')::int=cell)
$$;
create function elf_arcade_private.fleet_sunk(f jsonb,shots jsonb) returns int language sql immutable set search_path='' as $$
 select count(*)::int from jsonb_array_elements(f) s where not exists(select 1 from jsonb_array_elements(s.value) c where not elf_arcade_private.shot_exists(shots,c.value::text::int))
$$;
create function elf_arcade_private.fleet_public(s jsonb) returns jsonb language sql immutable set search_path='' as $$
 select jsonb_build_object('phase',s->>'phase','own_fleet',s->'own_fleet','own_shots',s->'own_shots',
 'enemy_shots',s->'enemy_shots','enemy_sunk',s->'enemy_sunk','own_sunk',s->'own_sunk',
 'shots',jsonb_array_length(s->'own_shots'))
$$;
create function elf_arcade_private.fleet_step(s jsonb,a jsonb) returns jsonb language plpgsql volatile set search_path='' as $$
declare k text:=a->>'type';cell int;cpu int;hit boolean;shots jsonb;es int;os int;phase text;
begin
 if k='setup' then
  if s->>'phase'<>'setup' or not elf_arcade_private.fleet_valid(a->'ships') then raise exception 'Invalid fleet setup';end if;
  return s||jsonb_build_object('phase','battle','own_fleet',a->'ships');
 elsif k='fire' then
  if s->>'phase'<>'battle' or not elf_arcade_private.valid_int(a->'cell',0,99) then raise exception 'Invalid shot';end if;
  cell:=(a->>'cell')::int;
  if elf_arcade_private.shot_exists(s->'own_shots',cell) then raise exception 'That square has already been fired at';end if;
  hit:=elf_arcade_private.ship_hit(s->'enemy_fleet',cell);
  shots:=(s->'own_shots')||jsonb_build_array(jsonb_build_object('cell',cell,'hit',hit));
  es:=elf_arcade_private.fleet_sunk(s->'enemy_fleet',shots);
  s:=s||jsonb_build_object('own_shots',shots,'enemy_sunk',es);
  if es=5 then return s||jsonb_build_object('phase','won');end if;
  -- The CPU samples only from unknown squares and prioritizes neighbours of observed hits.
  -- Its selection does not inspect the player's hidden ship coordinates.
  select c into cpu from generate_series(0,99) c where not elf_arcade_private.shot_exists(s->'enemy_shots',c)
   order by exists(select 1 from jsonb_array_elements(s->'enemy_shots') v where (v.value->>'hit')::boolean and
    (abs((v.value->>'cell')::int/10-c/10)+abs((v.value->>'cell')::int%10-c%10))=1) desc,random() limit 1;
  if cpu is null then raise exception 'Opponent has no available squares';end if;
  hit:=elf_arcade_private.ship_hit(s->'own_fleet',cpu);
  shots:=(s->'enemy_shots')||jsonb_build_array(jsonb_build_object('cell',cpu,'hit',hit));
  os:=elf_arcade_private.fleet_sunk(s->'own_fleet',shots);
  return s||jsonb_build_object('enemy_shots',shots,'own_sunk',os,'phase',case when os=5 then 'lost' else 'battle' end);
 end if;raise exception 'Unknown fleet action';
end $$;
-- Word-game rules exactly use the native 15x15 premium square geometry and letter values.
create function elf_arcade_private.letter_points(l text) returns int language sql immutable set search_path='' as $$
 select case when l='?' then 0 when l~'^[AEILNORSTU]$' then 1 when l~'^[DG]$' then 2 when l~'^[BCMP]$' then 3
 when l~'^[FHVWY]$' then 4 when l='K' then 5 when l in ('J','X') then 8 when l in ('Q','Z') then 10 else null end
$$;
create function elf_arcade_private.word_bonus(i int) returns text language sql immutable set search_path='' as $$
 with q as(select least(i/15,14-i/15) r,least(i%15,14-i%15) c)
 select case when (r,c) in ((0,0),(0,7),(7,0)) then 'TW'
 when (r,c) in ((1,1),(2,2),(3,3),(4,4),(7,7)) then 'DW'
 when (r,c) in ((1,5),(5,1),(5,5)) then 'TL'
 when (r,c) in ((0,3),(3,0),(2,6),(6,2),(3,7),(7,3),(6,6)) then 'DL' else '' end from q
$$;
create function elf_arcade_private.word_line(b jsonb,i int,d int) returns int[] language plpgsql immutable set search_path='' as $$
declare x int:=i; out int[];begin
 while x-d>=0 and (d=15 or (x-d)/15=x/15) and b ? (x-d)::text loop x:=x-d;end loop;
 out:=array[x];
 while x+d<225 and (d=15 or (x+d)/15=x/15) and b ? (x+d)::text loop x:=x+d;out:=array_append(out,x);end loop;
 return out;
end $$;
create function elf_arcade_private.word_draw(s jsonb) returns jsonb language plpgsql immutable set search_path='' as $$
declare rack jsonb:=s->'rack';bag jsonb:=s->'bag';begin
 while jsonb_array_length(rack)<7 and jsonb_array_length(bag)>0 loop
 rack:=rack||jsonb_build_array(bag->0);bag:=bag-0;end loop;
 return s||jsonb_build_object('rack',rack,'bag',bag);
end $$;
create function elf_arcade_private.word_new() returns jsonb language plpgsql volatile set search_path='' as $$
declare bag jsonb;begin
 select jsonb_agg(to_jsonb(l) order by random()) into bag from (values
 ('A',9),('B',2),('C',2),('D',4),('E',12),('F',2),('G',3),('H',2),('I',9),('J',1),('K',1),('L',4),('M',2),('N',6),('O',8),('P',2),('Q',1),('R',6),('S',4),('T',6),('U',4),('V',2),('W',2),('X',1),('Y',2),('Z',1),('?',2)) counts(l,n) cross join lateral generate_series(1,n) j;
 return elf_arcade_private.word_draw(jsonb_build_object('phase','battle','board','{}'::jsonb,'rack','[]'::jsonb,'bag',bag,'score',0,'turns_left',10,'plays',0,'last_words','[]'::jsonb));
end $$;
create function elf_arcade_private.word_public(s jsonb) returns jsonb language sql immutable set search_path='' as $$
 select jsonb_build_object('phase',s->>'phase','board',s->'board','rack',s->'rack','score',s->'score',
 'turns_left',s->'turns_left','bag_count',jsonb_array_length(s->'bag'),'last_words',s->'last_words')
$$;
create function elf_arcade_private.word_step(s jsonb,a jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare k text:=a->>'type';b jsonb:=s->'board';rack jsonb:=s->'rack';bag jsonb:=s->'bag';
 p jsonb;pending jsonb:='{}';ids int[]:='{}';slots int[]:='{}';i int;j int;cell int;slot int;
 raw text;l text;direction int;line int[];lines jsonb:='[]';item jsonb;v_word text;words jsonb:='[]';mv int;sumv int;mult int;bonus text;
 points int:=0;connected boolean:=false;turns int:=(s->>'turns_left')::int-1;
begin
 if s->>'phase'<>'battle' or turns<0 then raise exception 'Word challenge has ended';end if;
 if k='play' then
  if jsonb_typeof(a->'tiles') is distinct from 'array' then raise exception 'Place a word first';end if;
  if jsonb_array_length(a->'tiles') not between 1 and 7 then raise exception 'Choose up to seven rack tiles';end if;
  for p in select value from jsonb_array_elements(a->'tiles') loop
   if jsonb_typeof(p) is distinct from 'object' or not elf_arcade_private.valid_int(p->'cell',0,224) or not elf_arcade_private.valid_int(p->'slot',0,jsonb_array_length(rack)-1) then raise exception 'Invalid tile placement';end if;
   cell:=(p->>'cell')::int;slot:=(p->>'slot')::int;l:=p->>'letter';raw:=rack->>slot;
   if l is null or l!~'^[A-Z]$' or (raw<>'?' and raw<>l) or cell=any(ids) or slot=any(slots) or b ? cell::text then raise exception 'Tile not available';end if;
   ids:=array_append(ids,cell);slots:=array_append(slots,slot);pending:=pending||jsonb_build_object(cell::text,jsonb_build_object('l',l,'raw',raw));
  end loop;
  if not exists(select 1 from unnest(ids) z where z/15<>ids[1]/15) then direction:=1;
  elsif not exists(select 1 from unnest(ids) z where z%15<>ids[1]%15) then direction:=15;
  else raise exception 'Place tiles in a single row or column';end if;
  b:=b||pending;
  if cardinality(ids)=1 and cardinality(elf_arcade_private.word_line(b,ids[1],15))>cardinality(elf_arcade_private.word_line(b,ids[1],1)) then direction:=15;end if;
  line:=elf_arcade_private.word_line(b,ids[1],direction);
  if not (line @> ids) then raise exception 'No gaps allowed';end if;
  if cardinality(line)>1 then lines:=lines||jsonb_build_array(to_jsonb(line));end if;
  foreach cell in array ids loop
   line:=elf_arcade_private.word_line(b,cell,case when direction=1 then 15 else 1 end);
   if cardinality(line)>1 then lines:=lines||jsonb_build_array(to_jsonb(line));end if;
  end loop;
  if jsonb_array_length(lines)=0 then raise exception 'Make a word of at least two letters';end if;
  if s->'board'='{}'::jsonb and not pending ? '112' then raise exception 'Cover the centre square';end if;
  for item in select value from jsonb_array_elements(lines) loop
   v_word:='';sumv:=0;mult:=1;
   for p in select value from jsonb_array_elements(item) loop
    i:=p::text::int;v_word:=v_word||(b->i::text->>'l');mv:=elf_arcade_private.letter_points(b->i::text->>'raw');
    if not pending ? i::text then connected:=true;bonus:='';else bonus:=elf_arcade_private.word_bonus(i);end if;
    sumv:=sumv+mv*case bonus when 'DL' then 2 when 'TL' then 3 else 1 end;
    mult:=mult*case bonus when 'DW' then 2 when 'TW' then 3 else 1 end;
   end loop;
   if not exists(select 1 from elf_arcade_private.word_dictionary wd where wd.word=v_word) then raise exception 'Not in the ranked word list: %',v_word;end if;
   points:=points+sumv*mult;words:=words||to_jsonb(v_word);
  end loop;
  if s->'board'<>'{}'::jsonb and not connected then raise exception 'Connect to an existing word';end if;
  if cardinality(ids)=7 then points:=points+50;end if;
  select coalesce(jsonb_agg(value order by ord),'[]'::jsonb) into rack from jsonb_array_elements(rack) with ordinality x(value,ord) where not ((ord-1)::int=any(slots));
  s:=s||jsonb_build_object('board',b,'rack',rack,'score',(s->>'score')::int+points,'plays',(s->>'plays')::int+1,'last_words',words);
  s:=elf_arcade_private.word_draw(s);
 elsif k='pass' then s:=s||jsonb_build_object('last_words','[]'::jsonb);
 elsif k='exchange' then
  if jsonb_array_length(bag)<7 then raise exception 'Not enough tiles to exchange';end if;
  s:=elf_arcade_private.word_draw(s||jsonb_build_object('rack','[]'::jsonb));
  select coalesce(jsonb_agg(value order by random()),'[]'::jsonb) into bag from jsonb_array_elements((s->'bag')||rack);
  s:=s||jsonb_build_object('bag',bag,'last_words','[]'::jsonb);
 else raise exception 'Unknown word action';end if;
 return s||jsonb_build_object('turns_left',turns,'phase',case when turns=0 then 'done' else 'battle' end);
end $$;
create function elf_arcade_private.fleet_new() returns jsonb language sql volatile set search_path='' as $$
 select jsonb_build_object('phase','setup','own_fleet','[]'::jsonb,'enemy_fleet',elf_arcade_private.fleet_generate(),
 'own_shots','[]'::jsonb,'enemy_shots','[]'::jsonb,'enemy_sunk',0,'own_sunk',0)
$$;
create or replace function public.elf_arcade_catalog() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare a uuid:=elf_arcade_private.actor();w text:=elf_arcade_private.weekly_game(now());o boolean:=elf_arcade_private.is_open();begin
 return jsonb_build_object('open',o,'opens_at','2027-01-01T00:00:00Z','server_now',now(),'wallet',elf_arcade_private.balance(a),'weekly',case when o and w is not null then jsonb_build_object('game_id',w,'week_start',elf_arcade_private.uk_week(now()),'reward_kind','snowball') else null end,
 'games',(select jsonb_agg(jsonb_build_object('id',id,'label',label,'ranked',elf_arcade_private.game_ranked(g),'reason',case when not elf_arcade_private.game_ranked(g) then reason else null end,'mode',case when elf_arcade_private.game_ranked(g) then 'ranked' else 'practice' end,'score_unit',case when elf_arcade_private.game_ranked(g) then score_unit else null end,'ranking',case when elf_arcade_private.game_ranked(g) then ranking else null end,'ticket_cap',10,'reward_per_clear',reward) order by label) from elf_arcade_private.games g where active));
end $$;
create or replace function public.elf_arcade_start(p_game_id text,p_request_id uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_arcade_private.actor();r elf_arcade_private.attempts;g elf_arcade_private.games;ts timestamptz:=clock_timestamp();d date:=(ts at time zone 'Europe/London')::date;w text;secret jsonb;challenge jsonb;
begin
 if not elf_arcade_private.is_open() then raise exception 'Arcade is not open' using errcode='42501';end if;
 if p_request_id is null or p_game_id is null or length(p_game_id)>80 then raise exception 'Invalid request';end if;
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 ts:=clock_timestamp();d:=(ts at time zone 'Europe/London')::date;
 update elf_arcade_private.attempts set status='expired' where player_id=a and status='active' and expires_at<=ts;
 select * into r from elf_arcade_private.attempts where player_id=a and request_id=p_request_id;
 if found then
  if r.game_id<>p_game_id then raise exception 'Request already used for another game';end if;
  return elf_arcade_private.attempt_state(r);
 end if;
 select * into g from elf_arcade_private.games where id=p_game_id and elf_arcade_private.game_ranked(games);
 if not found then raise exception 'This game is free play only';end if;
 if exists(select 1 from elf_arcade_private.attempts where player_id=a and status='active') then raise exception 'A ranked game is already in progress';end if;
 if exists(select 1 from elf_arcade_private.attempts where player_id=a and started_at>ts-interval '10 seconds') then raise exception 'Please wait before starting another ranked game';end if;
 if (select count(*) from elf_arcade_private.attempts where player_id=a and uk_day=d)>=60 then raise exception 'Ranked attempts reached today; free play remains available';end if;
 w:=elf_arcade_private.weekly_game(ts);
 if g.validator='fleet-v1' then secret:=elf_arcade_private.fleet_new();challenge:=jsonb_build_object('version',1,'size',10,'ship_sizes',jsonb_build_array(5,4,3,3,2))||elf_arcade_private.fleet_public(secret);
 elsif g.validator='word-tiles-v1' then secret:=elf_arcade_private.word_new();challenge:=jsonb_build_object('version',1,'size',15,'turns',10)||elf_arcade_private.word_public(secret);
 else challenge:=elf_arcade_private.challenge(g.validator);end if;
 insert into elf_arcade_private.attempts(player_id,request_id,game_id,validator,challenge,started_at,expires_at,uk_day,reward_kind,reward_amount)
 values(a,p_request_id,g.id,g.validator,challenge,ts,ts+interval '2 hours',d,
 case when w=g.id then 'snowball' else 'ticket' end,g.reward)
 returning * into r;
 if secret is not null then insert into elf_arcade_private.action_state(attempt_id,secret) values(r.id,secret);end if;
 return elf_arcade_private.attempt_state(r);
end $$;
create or replace function elf_arcade_private.finish_receipt(r elf_arcade_private.attempts) returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('attempt_id',r.id,'status',r.status,'score',r.score,
 'tickets_awarded',case when rec.kind='ticket' then rec.amount else 0 end,
 'snowballs_awarded',case when rec.kind='snowball' then rec.amount else 0 end,
 'personal_best',(select case when g.ranking='desc' then max(score) else min(score) end from elf_arcade_private.attempts where player_id=r.player_id and game_id=r.game_id and status='finished'))
 ||elf_arcade_private.balance(r.player_id)
 from elf_arcade_private.receipts rec join elf_arcade_private.games g on g.id=r.game_id where rec.attempt_id=r.id
$$;-- Common payout for both proof-based and action-based games; caller already holds actor lock.
create function elf_arcade_private.complete_ranked(r elf_arcade_private.attempts,p_score integer,p_trace jsonb,ts timestamptz,eligible boolean)
 returns elf_arcade_private.attempts language plpgsql security definer set search_path='' as $$
declare a uuid:=r.player_id;d date:=(ts at time zone 'Europe/London')::date;n int;pending int;
begin
 if r.status<>'active' then raise exception 'Attempt already completed';end if;
 select greatest(0,least(r.reward_amount,10-coalesce(sum(amount),0)::int)) into n from elf_arcade_private.receipts where player_id=a and uk_day=d and kind=r.reward_kind;
 if not eligible then n:=0;end if;
 if r.reward_kind='snowball' then
  if elf_arcade_private.uk_week(r.started_at)<>elf_arcade_private.uk_week(ts) or elf_arcade_private.weekly_game(ts) is distinct from r.game_id then n:=0;end if;
  select count(*) into pending from elf_admin_private.winter_shots where sender=a and funding='ammo' and resolved_at is null;
  n:=greatest(0,least(n,1000000-elf_admin_private.ammo_balance(a)-pending));
 end if;
 insert into elf_arcade_private.receipts(attempt_id,player_id,awarded_at,uk_day,kind,amount) values(r.id,a,ts,d,r.reward_kind,n);
 if n>0 and r.reward_kind='ticket' then perform elf_admin_private.winter_credit(a,'arcade',r.id::text,n);
 elsif n>0 then
  insert into elf_admin_private.snowball_ammo(player_id,balance) values(a,n)
  on conflict(player_id) do update set balance=elf_admin_private.snowball_ammo.balance+excluded.balance,updated_at=now();
 end if;
 update elf_arcade_private.attempts set status='finished',completed_at=ts,score=p_score,trace=p_trace where id=r.id returning * into r;
 return r;
end $$;create or replace function public.elf_arcade_finish(p_attempt_id uuid,p_trace jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_arcade_private.actor();r elf_arcade_private.attempts;g elf_arcade_private.games;ts timestamptz;d date;elapsed int;n int;pending int;
begin
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 select * into r from elf_arcade_private.attempts where id=p_attempt_id and player_id=a for update;
 if not found then raise exception 'Attempt unavailable' using errcode='42501';end if;
 -- Retry exact request after a lost response; another trace never changes score or pays twice.
 if r.status='finished' then return elf_arcade_private.finish_receipt(r);end if;
 if r.status<>'active' then return jsonb_build_object('attempt_id',r.id,'status',r.status);end if;
 ts:=clock_timestamp();d:=(ts at time zone 'Europe/London')::date;
 if ts>=r.expires_at or not elf_arcade_private.is_open() then
  update elf_arcade_private.attempts set status='expired' where id=r.id;
  return jsonb_build_object('attempt_id',r.id,'status','expired');
 end if;
 select * into g from elf_arcade_private.games where id=r.game_id and elf_arcade_private.game_ranked(games) and validator=r.validator;
 if r.validator in ('fleet-v1','word-tiles-v1') then raise exception 'Use authoritative game actions';end if;
 elapsed:=floor(extract(epoch from (ts-r.started_at))*1000)::int;
 if not found or not elf_admin_private.elfington_ammo_enabled() then raise exception 'Ranked game unavailable';end if;
 if elapsed<g.min_ms or not elf_arcade_private.validate(r.validator,r.challenge,p_trace) then
  update elf_arcade_private.attempts set failures=failures+1,status=case when failures>=7 then 'invalid' else 'active' end where id=r.id returning * into r;
  return jsonb_build_object('attempt_id',r.id,'status','invalid_trace','retryable',r.status='active','reason','Invalid or incomplete play trace.');
 end if;
 r:=elf_arcade_private.complete_ranked(r,elapsed,p_trace,ts,true);
 return elf_arcade_private.finish_receipt(r);
end $$;
create or replace function public.elf_arcade_leaderboard(p_game_id text,p_limit int default 25) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare a uuid:=elf_arcade_private.actor();g elf_arcade_private.games;lim int:=greatest(1,least(coalesce(p_limit,25),50));begin
 if not elf_arcade_private.is_open() then raise exception 'Arcade is not open' using errcode='42501';end if;
 select * into g from elf_arcade_private.games where id=p_game_id and active;
 if not found then raise exception 'Game unavailable';end if;
 return (with best as(
 select distinct on (r.player_id) r.player_id,p.display_name name,r.score,r.completed_at
 from elf_arcade_private.attempts r join public.profiles p on p.id=r.player_id
 where r.game_id=g.id and r.status='finished' and elf_admin_private.moderation_state(r.player_id)->>'status'='active'
 order by r.player_id,case when g.ranking='desc' then -r.score else r.score end,r.completed_at,r.id
 ), ranked as(select rank() over(order by case when g.ranking='desc' then -score else score end) rank,player_id,name,score,g.score_unit score_unit,completed_at from best),
 top_rows as(select * from ranked order by rank,completed_at,player_id limit lim)
 select jsonb_build_object('game_id',g.id,'ranked',elf_arcade_private.game_ranked(g),'score_unit',case when elf_arcade_private.game_ranked(g) then g.score_unit else null end,'rows',coalesce((select jsonb_agg(to_jsonb(top_rows) order by rank,completed_at,player_id) from top_rows),'[]'::jsonb),'personal_best',(select score from ranked where player_id=a)));
end $$;
create function elf_arcade_private.action_result(r elf_arcade_private.attempts,ack int default null) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare st elf_arcade_private.action_state;pub jsonb;begin
 select * into st from elf_arcade_private.action_state where attempt_id=r.id;
 if found then
  pub:=case r.validator when 'fleet-v1' then elf_arcade_private.fleet_public(st.secret) when 'word-tiles-v1' then elf_arcade_private.word_public(st.secret) else null end;
 end if;
 return jsonb_build_object('attempt_id',r.id,'game_id',r.game_id,'status',r.status,'state',pub,'seq',coalesce(st.seq,0),'ack_seq',ack,
 'challenge',case when st.seq is null or st.seq=0 then r.challenge else null end,
 'result',case when r.status='finished' then elf_arcade_private.finish_receipt(r) else null end)
 ||elf_arcade_private.balance(r.player_id);
end $$;
create function public.elf_arcade_resume(p_attempt_id uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_arcade_private.actor();r elf_arcade_private.attempts;
begin
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 select * into r from elf_arcade_private.attempts where id=p_attempt_id and player_id=a for update;
 if not found then raise exception 'Attempt unavailable' using errcode='42501';end if;
 if r.status='active' and (r.expires_at<=clock_timestamp() or not elf_arcade_private.is_open()) then
 update elf_arcade_private.attempts set status='expired' where id=r.id returning * into r;end if;
 return elf_arcade_private.action_result(r);
end $$;
create function public.elf_arcade_action(p_attempt_id uuid,p_request_id uuid,p_action jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_arcade_private.actor();r elf_arcade_private.attempts;g elf_arcade_private.games;st elf_arcade_private.action_state;prev elf_arcade_private.action_receipts;h bytea;ts timestamptz;v_next jsonb;k text;sc int;
begin
 if p_request_id is null or p_action is null or jsonb_typeof(p_action) is distinct from 'object' or octet_length(p_action::text)>2048 then raise exception 'Invalid action';end if;
 h:=sha256(convert_to(p_action::text,'UTF8'));
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 select * into r from elf_arcade_private.attempts where id=p_attempt_id and player_id=a for update;
 if not found then raise exception 'Attempt unavailable' using errcode='42501';end if;
 if r.validator not in ('fleet-v1','word-tiles-v1') then raise exception 'This game uses a completion trace';end if;
 select * into prev from elf_arcade_private.action_receipts where attempt_id=r.id and request_id=p_request_id;
 if found then
  if prev.action_hash<>h then raise exception 'Action reference already used';end if;
  -- Return the current authoritative state and original acknowledged sequence.
  return elf_arcade_private.action_result(r,prev.seq);
 end if;
 if r.status<>'active' then return elf_arcade_private.action_result(r);end if;
 ts:=clock_timestamp();
 if ts>=r.expires_at or not elf_arcade_private.is_open() then
 update elf_arcade_private.attempts set status='expired' where id=r.id returning * into r;return elf_arcade_private.action_result(r);end if;
 select * into g from elf_arcade_private.games where id=r.game_id and elf_arcade_private.game_ranked(games) and validator=r.validator;
 if not found or not elf_admin_private.elfington_ammo_enabled() then raise exception 'Ranked game unavailable';end if;
 select * into st from elf_arcade_private.action_state where attempt_id=r.id for update;
 if not found then raise exception 'Game state unavailable';end if;
 if st.last_action_at>ts-interval '200 milliseconds' then raise exception 'Wait for the previous turn to finish';end if;
 if st.seq>=110 then raise exception 'Game action limit reached';end if;
 k:=p_action->>'type';
 if r.validator='fleet-v1' then
  if k='setup' and (select count(*) from jsonb_object_keys(p_action))=2 and p_action ? 'ships' then null;
  elsif k='fire' and (select count(*) from jsonb_object_keys(p_action))=2 and p_action ? 'cell' then null;
  else raise exception 'Invalid fleet action';end if;
  v_next:=elf_arcade_private.fleet_step(st.secret,p_action);
 else
  if k='play' and (select count(*) from jsonb_object_keys(p_action))=2 and p_action ? 'tiles' then null;
  elsif k in ('pass','exchange') and (select count(*) from jsonb_object_keys(p_action))=1 then null;
  else raise exception 'Invalid word action';end if;
  v_next:=elf_arcade_private.word_step(st.secret,p_action);
 end if;
 update elf_arcade_private.action_state set secret=v_next,seq=seq+1,last_action_at=ts where attempt_id=r.id returning * into st;
 insert into elf_arcade_private.action_receipts values(r.id,p_request_id,st.seq,h);
 if r.validator='fleet-v1' and v_next->>'phase'='won' then
  sc:=jsonb_array_length(v_next->'own_shots');
  r:=elf_arcade_private.complete_ranked(r,sc,jsonb_build_object('actions',st.seq,'validator',r.validator),ts,true);
 elsif r.validator='fleet-v1' and v_next->>'phase'='lost' then
  update elf_arcade_private.attempts set status='lost' where id=r.id returning * into r;
 elsif r.validator='word-tiles-v1' and v_next->>'phase'='done' then
  sc:=(v_next->>'score')::int;
  r:=elf_arcade_private.complete_ranked(r,sc,jsonb_build_object('actions',st.seq,'validator',r.validator),ts,sc>=25 and (v_next->>'plays')::int>=3);
 end if;
 return elf_arcade_private.action_result(r,st.seq);
end $$;
revoke all on all functions in schema elf_arcade_private from public,anon,authenticated,service_role;
revoke all on function public.elf_arcade_action(uuid,uuid,jsonb),public.elf_arcade_resume(uuid) from public,anon,authenticated,service_role;
grant execute on function public.elf_arcade_action(uuid,uuid,jsonb),public.elf_arcade_resume(uuid) to authenticated;
commit;
