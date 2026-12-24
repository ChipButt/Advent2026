-- Arcade 2027: entirely separate from 2026 race attempts and historical standings.
-- No client score, clock, player identity, payout, game ID or challenge can be substituted at finish.
begin;
create schema if not exists elf_arcade_private;
revoke all on schema elf_arcade_private from public,anon,authenticated,service_role;
create table elf_arcade_private.gate(singleton boolean primary key check(singleton),workshop_preview boolean not null default false);
insert into elf_arcade_private.gate values(true,false);
create table elf_arcade_private.games(
 id text primary key,label text not null,validator text,
 min_ms integer not null default 15000 check(min_ms between 1000 and 3600000),
 reward integer not null default 2 check(reward between 1 and 10),
 active boolean not null default true,
 reason text not null default 'Free play while ranked validation is being prepared.'
);
insert into elf_arcade_private.games(id,label,validator,min_ms) values
 ('mahjong','Mahjong','mahjong-v1',15000),
 ('star-battle','Star Battle','star-battle-v1',12000),
 ('christmas-potion-sort','Potion Sort','potion-sort-v1',15000),
 ('word-tiles','Word Tiles',null,15000),
 ('fleet-battle','Battleships',null,15000),
 ('block-breaker','Block Breaker',null,15000),
 ('bridgebound','Bridgebound',null,15000),
 ('chimney-drop-in','Chimney Drop-In',null,15000),
 ('christmas-dash','Christmas Dash',null,15000),
 ('christmas-village-hunt','Village Hunt',null,15000),
 ('festive-blocks','Festive Blocks',null,15000),
 ('fourfold','Fourfold',null,15000),
 ('gift-bubble-shooter','Bubble Shooter',null,15000),
 ('jigsaw','Jigsaw',null,15000),
 ('north-pole-pizzeria','Pizzeria',null,15000),
 ('present-stack','Present Stack',null,15000),
 ('santa-invaders','Invaders',null,15000),
 ('santa-letter-sort','Letter Sort',null,15000),
 ('santas-arrow-escape','Arrow Escape',null,15000),
 ('santas-sorting-shift','Sorting Shift',null,15000),
 ('shift-in-maze','Shift in Maze',null,15000),
 ('snow-shoveller','Snow Shoveller',null,15000),
 ('snowball-knockdown','Snowball Knockdown',null,15000),
 ('snowy-crossing','Snowy Crossing',null,15000),
 ('snowy-sweets','Snowy Sweets',null,15000),
 ('tiny-ski-run','Ski Run',null,15000),
 ('word-salad','Word Salad',null,15000),
 ('workshop-watch','Workshop Watch',null,15000);
create table elf_arcade_private.weekly (
 week_start date primary key check(extract(isodow from week_start)=1),
 game_id text not null references elf_arcade_private.games(id)
);
create table elf_arcade_private.attempts(
 id uuid primary key default gen_random_uuid(), player_id uuid not null references public.profiles(id) on delete cascade,
 request_id uuid not null, game_id text not null references elf_arcade_private.games(id),
 validator text not null, challenge jsonb not null,
 started_at timestamptz not null, expires_at timestamptz not null,
 uk_day date not null, reward_kind text not null check(reward_kind in ('ticket','snowball')),
 reward_amount integer not null check(reward_amount between 1 and 10),
 status text not null default 'active' check(status in ('active','finished','abandoned','expired','invalid')),
 failures integer not null default 0 check(failures between 0 and 8),
 completed_at timestamptz, score int check(score>=1000),
 trace jsonb, unique(player_id,request_id),
 check(expires_at>started_at),
 check((status='finished')=(completed_at is not null and score is not null and trace is not null))
);
create unique index arcade_one_active on elf_arcade_private.attempts(player_id) where status='active';
create index arcade_attempt_actor_day on elf_arcade_private.attempts(player_id,uk_day);
create index arcade_rank_game_score on elf_arcade_private.attempts(game_id,score,completed_at,player_id) where status='finished';
create table elf_arcade_private.receipts (
 attempt_id uuid primary key references elf_arcade_private.attempts(id) on delete cascade,
 player_id uuid not null references public.profiles(id) on delete cascade,
 awarded_at timestamptz not null, uk_day date not null,
 kind text not null check(kind in ('ticket','snowball')),
 amount integer not null check(amount between 0 and 10)
);
create index arcade_reward_actor_day on elf_arcade_private.receipts(player_id,uk_day,kind);
alter table elf_arcade_private.gate enable row level security;
alter table elf_arcade_private.games enable row level security;
alter table elf_arcade_private.weekly enable row level security;
alter table elf_arcade_private.attempts enable row level security;
alter table elf_arcade_private.receipts enable row level security;
revoke all on all tables in schema elf_arcade_private from public,anon,authenticated,service_role;
-- Server-owned opening; the separate Workshop switch requires the pre-existing currency preview switch.
create function elf_arcade_private.is_open() returns boolean language sql stable security definer set search_path='' as $$
 select now()>='2027-01-01 00:00:00+00'::timestamptz or (
 coalesce((select workshop_preview from elf_arcade_private.gate where singleton),false)
 and coalesce((select workshop_preview from elf_admin_private.elfington_currency_gate where singleton),false))
$$;
create function elf_arcade_private.actor() returns uuid language plpgsql stable security definer set search_path='' as $$
declare a uuid:=elf_admin_private.winter_actor();begin
 if not exists(select 1 from public.profiles where id=a) then raise exception 'Competitor unavailable' using errcode='42501'; end if;
 return a;
end $$;
create function elf_arcade_private.uk_week(t timestamptz) returns date language sql immutable set search_path='' as $$
 select date_trunc('week',t at time zone 'Europe/London')::date
$$;
create function elf_arcade_private.weekly_game(t timestamptz) returns text language sql stable security definer set search_path='' as $$
 select w.game_id from elf_arcade_private.weekly w join elf_arcade_private.games g on g.id=w.game_id
 where w.week_start=elf_arcade_private.uk_week(t) and g.active and g.validator is not null
$$;
-- Native Mahjong geometry, integer half coordinates internally, same overlap/free-side rule as GameBox.
create function elf_arcade_private.mahjong_free(b jsonb,i integer) returns boolean language sql immutable set search_path='' as $$
 with t as(select value from jsonb_array_elements(b) where (value->>'id')::int=i),
 q as(select value from jsonb_array_elements(b))
 select exists(select 1 from t) and not exists(select 1 from t,q where
 (q.value->>'z')::int>(t.value->>'z')::int and abs((q.value->>'x')::numeric-(t.value->>'x')::numeric)<1 and abs((q.value->>'y')::numeric-(t.value->>'y')::numeric)<1)
 and (not exists(select 1 from t,q where (q.value->>'z')::int=(t.value->>'z')::int and (t.value->>'x')::numeric-(q.value->>'x')::numeric>0 and (t.value->>'x')::numeric-(q.value->>'x')::numeric<=1 and abs((q.value->>'y')::numeric-(t.value->>'y')::numeric)<1)
 or not exists(select 1 from t,q where (q.value->>'z')::int=(t.value->>'z')::int and (q.value->>'x')::numeric-(t.value->>'x')::numeric>0 and (q.value->>'x')::numeric-(t.value->>'x')::numeric<=1 and abs((q.value->>'y')::numeric-(t.value->>'y')::numeric)<1))
$$;
create function elf_arcade_private.mahjong_challenge() returns jsonb language plpgsql volatile set search_path='' as $$
declare board jsonb; remain jsonb; output jsonb:='[]'; chosen jsonb; ids int[]; faces int[]; n int; f int; trial int;
begin
 select jsonb_agg(jsonb_build_object('id',i,'x',case when i<30 then (i%6)::numeric else 2.5+((i-30)%2) end,'y',case when i<30 then (i/6)::numeric else 1.5+((i-30)/2) end,'z',case when i<30 then 0 else 1 end)) into board from generate_series(0,35) i;
 select array_agg(i order by random()) into faces from generate_series(0,33) i;
 for trial in 1..100 loop
 remain:=board;output:='[]';
 for n in 1..18 loop
  select array_agg(id) into ids from (select (value->>'id')::int id from jsonb_array_elements(remain) where elf_arcade_private.mahjong_free(remain,(value->>'id')::int) order by random() limit 2) q;
  if cardinality(ids) is distinct from 2 then exit;end if;
  f:=faces[n];
  select jsonb_agg(value||jsonb_build_object('face',f)) into chosen from jsonb_array_elements(remain) where (value->>'id')::int=any(ids);
  output:=output||chosen;
  select coalesce(jsonb_agg(value),'[]'::jsonb) into remain from jsonb_array_elements(remain) where not ((value->>'id')::int=any(ids));
 end loop;
 exit when jsonb_array_length(output)=36;
 end loop;
 if jsonb_array_length(output)<>36 then raise exception 'Mahjong board generation failed';end if;
 -- Do not leak the generating solution via array order.
 select jsonb_agg(value order by (value->>'id')::int) into output from jsonb_array_elements(output);
 return jsonb_build_object('version',1,'level',0,'cols',6,'rows',5,'tiles',output);
end $$;
create function elf_arcade_private.star_challenge() returns jsonb language plpgsql volatile set search_path='' as $$
declare patterns jsonb:='[[0,0,0,0,0,0,0,0,1,1,0,0,2,2,1,1,0,0,0,0,2,3,3,3,3,0,0,2,3,3,3,4,0,0,2,3,3,3,4,6,5,5,3,3,6,6,6,5,5],[0,0,0,0,2,2,2,0,0,1,2,2,2,2,3,3,3,3,3,2,2,4,4,3,3,3,3,3,4,4,4,3,3,5,3,4,4,4,4,5,5,5,4,4,4,5,5,6,6],[0,2,2,2,2,2,1,2,2,2,2,2,1,1,2,2,2,4,4,1,3,2,2,4,4,4,1,3,5,5,4,4,4,4,4,5,5,4,4,4,4,4,5,5,4,4,6,6,6]]';p jsonb;out jsonb:='[]';i int;r int;c int;t int:=floor(random()*8)::int;labels int[];
begin
 p:=patterns->floor(random()*3)::int;
 select array_agg(j order by random()) into labels from generate_series(0,6) j;
 for i in 0..48 loop
  r:=i/7;c:=i%7;
  if t>=4 then r:=6-r;end if;
  if t%4=1 then r:=i%7;c:=6-i/7; if t>=4 then r:=6-r;end if;
  elsif t%4=2 then r:=6-r;c:=6-c;
  elsif t%4=3 then r:=6-i%7;c:=i/7;if t>=4 then r:=6-r;end if;end if;
  out:=out||to_jsonb(labels[(p->>(r*7+c))::int+1]);
 end loop;
 return jsonb_build_object('version',1,'n',7,'a',out);
end $$;
-- Four-colour proven boards from existing potion-sort engine; colour and bottle permutations.
create function elf_arcade_private.potion_challenge() returns jsonb language plpgsql volatile set search_path='' as $$
declare patterns text[]:=array['CDBBBBCADDAACCAD','AADBCCBCADDBACDB','CBDDBBACADCABDAC','ADDBCCBDAABADCBC','AABCBDBAACCCDDBD','CADDBAABDCCABCDB','DBBCABCCCBAADDAD','CDADDBCCBDBABAAC','DCCAABBCADDDBABC','ADBACCCBDADDABBC'];
 p text:=patterns[1+floor(random()*10)::int]; colors int[];bottles jsonb;out jsonb;
begin
 select array_agg(i order by random()) into colors from generate_series(0,3) i;
 select jsonb_agg(b order by random()) into out from (select coalesce((select jsonb_agg(colors[ascii(substr(p,i*4+j,1))-64] order by j) from generate_series(1,4) j where i<4),'[]'::jsonb) b from generate_series(0,5) i) q;
 return jsonb_build_object('version',1,'bottles',out,'capacity',4,'colors',4);
end $$;
create function elf_arcade_private.challenge(v text) returns jsonb language plpgsql volatile set search_path='' as $$
begin
 case v when 'mahjong-v1' then return elf_arcade_private.mahjong_challenge();
 when 'star-battle-v1' then return elf_arcade_private.star_challenge();
 when 'potion-sort-v1' then return elf_arcade_private.potion_challenge();
 else raise exception 'Ranked validation unavailable';end case;
end $$;
-- Bound every accepted value before parsing; malformed input cannot cause an unlimited replay loop.
create function elf_arcade_private.valid_int(v jsonb,lo int,hi int) returns boolean language plpgsql immutable set search_path='' as $$
begin
 if jsonb_typeof(v) is distinct from 'number' or v::text !~ '^[0-9]{1,4}$' then return false;end if;
 return (v::text)::int between lo and hi;
end $$;
create function elf_arcade_private.validate(v text,c jsonb,t jsonb) returns boolean language plpgsql immutable set search_path='' as $$
declare b jsonb; pair jsonb;i int;j int; f int; g int; p jsonb; s jsonb; d jsonb; stars int[]:='{}'; old int; n int; x int; y int;
begin
 if t is null or octet_length(t::text)>8192 or jsonb_typeof(t) is distinct from 'array' then return false;end if;
 if v='mahjong-v1' then
  b:=c->'tiles';
  if jsonb_array_length(t)<>18 then return false;end if;
  for pair in select value from jsonb_array_elements(t) loop
   if jsonb_typeof(pair) is distinct from 'array' then return false;end if;
   if jsonb_array_length(pair)<>2 or not elf_arcade_private.valid_int(pair->0,0,35) or not elf_arcade_private.valid_int(pair->1,0,35) then return false;end if;
   i:=(pair->>0)::int;j:=(pair->>1)::int;
   if i=j or not elf_arcade_private.mahjong_free(b,i) or not elf_arcade_private.mahjong_free(b,j) then return false;end if;
   select (value->>'face')::int into f from jsonb_array_elements(b) where (value->>'id')::int=i;
   select (value->>'face')::int into g from jsonb_array_elements(b) where (value->>'id')::int=j;
   if f is distinct from g then return false;end if;
   select coalesce(jsonb_agg(value),'[]'::jsonb) into b from jsonb_array_elements(b) where (value->>'id')::int not in(i,j);
  end loop;
  return jsonb_array_length(b)=0;
 elsif v='star-battle-v1' then
  n:=(c->>'n')::int;b:=c->'a';
  if jsonb_array_length(t)<>n then return false;end if;
  for p in select value from jsonb_array_elements(t) loop
   if not elf_arcade_private.valid_int(p,0,n*n-1) then return false;end if;
   i:=p::text::int;
   foreach old in array stars loop
    if i/n=old/n or i%n=old%n or b->i=b->old or (abs(i/n-old/n)<=1 and abs(i%n-old%n)<=1) then return false;end if;
   end loop;
   stars:=array_append(stars,i);
  end loop;
  return true;
 elsif v='potion-sort-v1' then
  b:=c->'bottles';
  if jsonb_array_length(t) not between 1 and 100 then return false;end if;
  for pair in select value from jsonb_array_elements(t) loop
   if jsonb_typeof(pair) is distinct from 'array' then return false;end if;
   if jsonb_array_length(pair)<>2 or not elf_arcade_private.valid_int(pair->0,0,5) or not elf_arcade_private.valid_int(pair->1,0,5) then return false;end if;
   i:=(pair->>0)::int;j:=(pair->>1)::int;s:=b->i;d:=b->j;
   x:=jsonb_array_length(s);y:=jsonb_array_length(d);
   if i=j or x=0 or y>=4 then return false;end if;
   p:=s->(x-1);
   if y>0 and d->(y-1)<>p then return false;end if;
   -- Maximal pours, like the native engine.
   while x>0 and y<4 and s->(x-1)=p loop
    s:=s-(x-1);d:=d||p;x:=x-1;y:=y+1;
   end loop;
   b:=jsonb_set(jsonb_set(b,array[i::text],s),array[j::text],d);
  end loop;
  for p in select value from jsonb_array_elements(b) loop
   if jsonb_array_length(p)<>0 and (jsonb_array_length(p)<>4 or not (p->0=p->1 and p->0=p->2 and p->0=p->3)) then return false;end if;
  end loop;
  return true;
 end if;
 return false;
end $$;
create function elf_arcade_private.balance(a uuid) returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('tickets',coalesce((select balance from elf_admin_private.snowball_wallets where player_id=a),0),'snowballs',elf_admin_private.ammo_balance(a))
$$;
create function public.elf_arcade_catalog() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare a uuid:=elf_arcade_private.actor();w text:=elf_arcade_private.weekly_game(now());o boolean:=elf_arcade_private.is_open();begin
 return jsonb_build_object('open',o,'opens_at','2027-01-01T00:00:00Z','server_now',now(),'wallet',elf_arcade_private.balance(a),'weekly',case when o and w is not null then jsonb_build_object('game_id',w,'week_start',elf_arcade_private.uk_week(now()),'reward_kind','snowball') else null end,
 'games',(select jsonb_agg(jsonb_build_object('id',id,'label',label,'ranked',validator is not null,'reason',case when validator is null then reason else null end,'mode',case when validator is not null then 'ranked' else 'practice' end,'score_unit',case when validator is not null then 'ms' else null end,'ranking',case when validator is not null then 'asc' else null end,'ticket_cap',10,'reward_per_clear',reward) order by label) from elf_arcade_private.games where active));
end $$;
create function elf_arcade_private.attempt_state(r elf_arcade_private.attempts) returns jsonb language sql stable set search_path='' as $$
 select jsonb_build_object('attempt_id',r.id,'game_id',r.game_id,'status',r.status,'challenge',case when r.status='active' then r.challenge else null end,'expires_at',r.expires_at,'started_at',r.started_at,'mode','ranked','reward_kind',r.reward_kind)
$$;
create function public.elf_arcade_start(p_game_id text,p_request_id uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_arcade_private.actor();r elf_arcade_private.attempts;g elf_arcade_private.games;ts timestamptz:=clock_timestamp();d date:=(ts at time zone 'Europe/London')::date;w text;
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
 select * into g from elf_arcade_private.games where id=p_game_id and active and validator is not null;
 if not found then raise exception 'This game is free play only';end if;
 if exists(select 1 from elf_arcade_private.attempts where player_id=a and status='active') then raise exception 'A ranked game is already in progress';end if;
 if exists(select 1 from elf_arcade_private.attempts where player_id=a and started_at>ts-interval '10 seconds') then raise exception 'Please wait before starting another ranked game';end if;
 if (select count(*) from elf_arcade_private.attempts where player_id=a and uk_day=d)>=60 then raise exception 'Ranked attempts reached today; free play remains available';end if;
 w:=elf_arcade_private.weekly_game(ts);
 insert into elf_arcade_private.attempts(player_id,request_id,game_id,validator,challenge,started_at,expires_at,uk_day,reward_kind,reward_amount)
 values(a,p_request_id,g.id,g.validator,elf_arcade_private.challenge(g.validator),ts,ts+interval '2 hours',d,
 case when w=g.id then 'snowball' else 'ticket' end,g.reward)
 returning * into r;
 return elf_arcade_private.attempt_state(r);
end $$;
create function public.elf_arcade_abandon(p_attempt_id uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_arcade_private.actor();r elf_arcade_private.attempts;begin
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 select * into r from elf_arcade_private.attempts where id=p_attempt_id and player_id=a for update;
 if not found then raise exception 'Attempt unavailable' using errcode='42501';end if;
 if r.status='active' then update elf_arcade_private.attempts set status='abandoned' where id=r.id returning * into r;end if;
 return jsonb_build_object('attempt_id',r.id,'status',r.status);
end $$;
create function elf_arcade_private.finish_receipt(r elf_arcade_private.attempts) returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('attempt_id',r.id,'status',r.status,'score',r.score,
 'tickets_awarded',case when rec.kind='ticket' then rec.amount else 0 end,
 'snowballs_awarded',case when rec.kind='snowball' then rec.amount else 0 end,
 'personal_best',(select min(score) from elf_arcade_private.attempts where player_id=r.player_id and game_id=r.game_id and status='finished'))
 ||elf_arcade_private.balance(r.player_id)
 from elf_arcade_private.receipts rec where rec.attempt_id=r.id
$$;
create function public.elf_arcade_finish(p_attempt_id uuid,p_trace jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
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
 select * into g from elf_arcade_private.games where id=r.game_id and active and validator=r.validator;
 elapsed:=floor(extract(epoch from (ts-r.started_at))*1000)::int;
 if not found or not elf_admin_private.elfington_ammo_enabled() then raise exception 'Ranked game unavailable';end if;
 if elapsed<g.min_ms or not elf_arcade_private.validate(r.validator,r.challenge,p_trace) then
  update elf_arcade_private.attempts set failures=failures+1,status=case when failures>=7 then 'invalid' else 'active' end where id=r.id returning * into r;
  return jsonb_build_object('attempt_id',r.id,'status','invalid_trace','retryable',r.status='active','reason','Invalid or incomplete play trace.');
 end if;
 -- Daily cap counted at completion date across all ranked games; no late cross-week ammo claims.
 select greatest(0,least(r.reward_amount,10-coalesce(sum(amount),0)::int)) into n from elf_arcade_private.receipts where player_id=a and uk_day=d and kind=r.reward_kind;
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
 update elf_arcade_private.attempts set status='finished',completed_at=ts,score=elapsed,trace=p_trace where id=r.id returning * into r;
 return elf_arcade_private.finish_receipt(r);
end $$;
create function public.elf_arcade_leaderboard(p_game_id text,p_limit int default 25) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare a uuid:=elf_arcade_private.actor();g elf_arcade_private.games;lim int:=greatest(1,least(coalesce(p_limit,25),50));begin
 if not elf_arcade_private.is_open() then raise exception 'Arcade is not open' using errcode='42501';end if;
 select * into g from elf_arcade_private.games where id=p_game_id and active;
 if not found then raise exception 'Game unavailable';end if;
 return (with best as(
 select distinct on (r.player_id) r.player_id,p.display_name name,r.score,r.completed_at
 from elf_arcade_private.attempts r join public.profiles p on p.id=r.player_id
 where r.game_id=g.id and r.status='finished' and elf_admin_private.moderation_state(r.player_id)->>'status'='active'
 order by r.player_id,r.score,r.completed_at,r.id
 ), ranked as(select rank() over(order by score) rank,player_id,name,score,'ms'::text score_unit,completed_at from best),
 top_rows as(select * from ranked order by rank,completed_at,player_id limit lim)
 select jsonb_build_object('game_id',g.id,'ranked',g.validator is not null,'score_unit',case when g.validator is not null then 'ms' else null end,'rows',coalesce((select jsonb_agg(to_jsonb(top_rows) order by rank,completed_at,player_id) from top_rows),'[]'::jsonb),'personal_best',(select score from ranked where player_id=a)));
end $$;
revoke all on all functions in schema elf_arcade_private from public,anon,authenticated,service_role;
revoke all on function public.elf_arcade_catalog(),public.elf_arcade_start(text,uuid),public.elf_arcade_finish(uuid,jsonb),public.elf_arcade_abandon(uuid),public.elf_arcade_leaderboard(text,int) from public,anon,authenticated,service_role;
grant execute on function public.elf_arcade_catalog(),public.elf_arcade_start(text,uuid),public.elf_arcade_finish(uuid,jsonb),public.elf_arcade_abandon(uuid),public.elf_arcade_leaderboard(text,int) to authenticated;
commit;
