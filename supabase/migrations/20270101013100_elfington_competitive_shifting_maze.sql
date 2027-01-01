-- Ranked Shifting Maze v2: three genuine opponents share each board.
-- Existing v1 challenge rows, saved attempts, score policy and verifier remain valid.
begin;

-- Keep the original function OIDs because cached PL/pgSQL plans in existing
-- sessions can otherwise continue calling v1 after a rename/recreate.
do $preserve$
begin
 execute replace(pg_get_functiondef('elf_arcade_private.maze_challenge()'::regprocedure),'elf_arcade_private.maze_challenge(','elf_arcade_private.maze_challenge_v1(');
 execute replace(pg_get_functiondef('elf_arcade_private.maze_validate(jsonb,jsonb)'::regprocedure),'elf_arcade_private.maze_validate(','elf_arcade_private.maze_validate_v1(');
end $preserve$;

create or replace function elf_arcade_private.maze_challenge() returns jsonb language plpgsql volatile set search_path='' as $$
declare ch jsonb:=elf_arcade_private.maze_challenge_v1(); b jsonb:=ch->'board'; labels text[]; squares int[]; rivals jsonb:='[]'; h int; k int; j int; i int;
begin
 select array_agg(v) into labels from (select v from unnest(array['compass','lantern','anchor','feather','gem','book','hourglass','bell','shield','goblet','key','crown','mask','crystal','telescope','scroll','ring','star','moon','sun']) v where not ((ch->'targets') ? v) order by random() limit 9) q;
 select array_agg(v) into squares from (select v from generate_series(0,48) v where v not in (0,6,42,48) and b->(v/7)->(v%7)->>'relic' is null order by random() limit 9) q;
 for i in 1..9 loop k:=squares[i];b:=jsonb_set(b,array[(k/7)::text,(k%7)::text],(b->(k/7)->(k%7))||jsonb_build_object('relic',labels[i]));end loop;
 for i in 0..2 loop h:=(array[6,48,42])[i+1];j:=i*3+1;rivals:=rivals||jsonb_build_array(jsonb_build_object('home',jsonb_build_object('r',h/7,'c',h%7),'targets',to_jsonb(labels[j:j+2])));end loop;
 return ch||jsonb_build_object('version',2,'board',b,'rivals',rivals);
end $$;

-- Guard insertion even when a pre-migration pooled request retains a
-- prepared plan of the older challenge generator. Never alter existing rows.
create function elf_arcade_private.pin_maze_v2() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.game_id='shift-in-maze' and new.validator='shift-maze-v1' and new.challenge->>'version'='1' then new.challenge:=elf_arcade_private.maze_challenge();end if;
 return new;
end $$;
create trigger pin_maze_v2 before insert on elf_arcade_private.attempts for each row execute function elf_arcade_private.pin_maze_v2();

create function elf_arcade_private.maze_v2_blocked(last jsonb,side text,idx int) returns boolean language sql immutable set search_path='' as $$
 select coalesce((last->>'index')::int=idx and side=(case last->>'side' when 'left' then 'right' when 'right' then 'left' when 'top' then 'bottom' else 'top' end),false)
$$;

create function elf_arcade_private.maze_v2_shift(b jsonb,sp jsonb,positions jsonb,rot int,side text,idx int) returns jsonb language plpgsql immutable set search_path='' as $$
declare i int;e jsonb;p jsonb;r int;c int;out_positions jsonb:='[]';
begin
 sp:=sp||jsonb_build_object('rot',rot);
 if side='left' then
  e:=b->idx->6;for i in reverse 6..1 loop b:=jsonb_set(b,array[idx::text,i::text],b->idx->(i-1));end loop;b:=jsonb_set(b,array[idx::text,'0'],sp);
 elsif side='right' then
  e:=b->idx->0;for i in 0..5 loop b:=jsonb_set(b,array[idx::text,i::text],b->idx->(i+1));end loop;b:=jsonb_set(b,array[idx::text,'6'],sp);
 elsif side='top' then
  e:=b->6->idx;for i in reverse 6..1 loop b:=jsonb_set(b,array[i::text,idx::text],b->(i-1)->idx);end loop;b:=jsonb_set(b,array['0',idx::text],sp);
 elsif side='bottom' then
  e:=b->0->idx;for i in 0..5 loop b:=jsonb_set(b,array[i::text,idx::text],b->(i+1)->idx);end loop;b:=jsonb_set(b,array['6',idx::text],sp);
 else return null;end if;
 for p in select value from jsonb_array_elements(positions) loop
  r:=(p->>'r')::int;c:=(p->>'c')::int;
  if side='left' and r=idx then c:=(c+1)%7;
  elsif side='right' and r=idx then c:=(c+6)%7;
  elsif side='top' and c=idx then r:=(r+1)%7;
  elsif side='bottom' and c=idx then r:=(r+6)%7;end if;
  out_positions:=out_positions||jsonb_build_array(jsonb_build_object('r',r,'c',c));
 end loop;
 return jsonb_build_object('board',b,'spare',e,'positions',out_positions);
end $$;

-- Return BFS distance per flattened square; -1 denotes unreachable.
create function elf_arcade_private.maze_v2_map(b jsonb,p jsonb) returns int[] language plpgsql immutable set search_path='' as $$
declare distances int[]:=array_fill(-1,array[49]);queue int[];head int:=1;k int;r int;c int;nr int;nc int;d int;n int;
begin
 k:=(p->>'r')::int*7+(p->>'c')::int;distances[k+1]:=0;queue:=array[k];
 while head<=cardinality(queue) loop
  k:=queue[head];head:=head+1;r:=k/7;c:=k%7;
  foreach d in array elf_arcade_private.maze_openings(b->r->c) loop
   nr:=r+case d when 0 then -1 when 2 then 1 else 0 end;nc:=c+case d when 1 then 1 when 3 then -1 else 0 end;
   if nr not between 0 and 6 or nc not between 0 and 6 then continue;end if;n:=nr*7+nc;
   if distances[n+1]>=0 or not ((d+2)%4=any(elf_arcade_private.maze_openings(b->nr->nc))) then continue;end if;
   distances[n+1]:=distances[k+1]+1;queue:=array_append(queue,n);
  end loop;
 end loop;return distances;
end $$;

create function elf_arcade_private.maze_v2_ai(b jsonb,sp jsonb,p jsonb,target text,home jsonb,last jsonb,rival_index int,round_n int) returns jsonb language plpgsql immutable set search_path='' as $$
declare rot int;side text;idx int;sim jsonb;g jsonb;goal int;k int;md int;dist int[];sz int;sc int;bs int;winner int;choices jsonb:='[]';ord int:=0;pick int;
begin
 for rot in 0..3 loop
  foreach side in array array['left','right','top','bottom'] loop
   foreach idx in array array[1,3,5] loop
    if elf_arcade_private.maze_v2_blocked(last,side,idx) then continue;end if;
    sim:=elf_arcade_private.maze_v2_shift(b,sp,jsonb_build_array(p),rot,side,idx);g:=sim->'board';
    if target is null then goal:=(home->>'r')::int*7+(home->>'c')::int;else
     goal:=null;
     for k in 0..48 loop if g->(k/7)->(k%7)->>'relic'=target then goal:=k;exit;end if;end loop;
    end if;
    dist:=elf_arcade_private.maze_v2_map(g,sim->'positions'->0);select count(*)::int into sz from unnest(dist) x where x>=0;
    bs:=null;winner:=null;
    for k in 0..48 loop
     if dist[k+1]<0 then continue;end if;
     md:=case when goal is null then 20 else abs(k/7-goal/7)+abs(k%7-goal%7) end;
     sc:=case when goal is not null and md=0 then 10000 else 0 end-130*md-3*dist[k+1]+sz-case when goal is null then 2600 else 0 end;
     if bs is null or sc>bs then bs:=sc;winner:=k;end if;
    end loop;
    choices:=choices||jsonb_build_array(jsonb_build_object('rot',rot,'side',side,'index',idx,'row',winner/7,'col',winner%7,'score',bs,'ord',ord));ord:=ord+1;
   end loop;
  end loop;
 end loop;
 pick:=(round_n+rival_index)%least(3,ord);
 return (select value-'score'-'ord' from jsonb_array_elements(choices) order by (value->>'score')::int desc,(value->>'ord')::int asc limit 1 offset pick);
end $$;

create function elf_arcade_private.maze_v2_replay(ch jsonb,t jsonb) returns jsonb language plpgsql immutable set search_path='' as $$
declare b jsonb:=ch->'board';sp jsonb:=ch->'spare';players jsonb;positions jsonb;player jsonb;rival jsonb;sim jsonb;last jsonb;
 v jsonb;m jsonb;idx int;rot int;side text;nr int;nc int;slot int;j int;target_index int;target text;round_n int:=0;human_moves int:=0;winner int:=null;dist int[];pos jsonb;length_n int;
begin
 if ch->>'version' is distinct from '2' or jsonb_typeof(ch->'rivals') is distinct from 'array' or jsonb_array_length(ch->'rivals')<>3 then return null;end if;
 if t is null or jsonb_typeof(t) is distinct from 'array' or octet_length(t::text)>8192 then return null;end if;
 length_n:=jsonb_array_length(t);if length_n not between 1 and 40 then return null;end if;
 players:=jsonb_build_array(jsonb_build_object('position',ch->'position','home',ch->'home','targets',ch->'targets','targetIndex',0));
 for rival in select value from jsonb_array_elements(ch->'rivals') loop
  players:=players||jsonb_build_array(jsonb_build_object('position',rival->'home','home',rival->'home','targets',rival->'targets','targetIndex',0));
 end loop;
 for v in select value from jsonb_array_elements(t) loop
  if winner is not null then return null;end if;round_n:=round_n+1;
  if jsonb_typeof(v) is distinct from 'object' or (select count(*) from jsonb_object_keys(v))<>5 or not elf_arcade_private.valid_int(v->'rot',0,3) or not elf_arcade_private.valid_int(v->'index',1,5) or not elf_arcade_private.valid_int(v->'row',0,6) or not elf_arcade_private.valid_int(v->'col',0,6) then return null;end if;
  for slot in 0..3 loop
   player:=players->slot;target_index:=(player->>'targetIndex')::int;target:=player->'targets'->>target_index;
   if slot=0 then m:=v;else m:=elf_arcade_private.maze_v2_ai(b,sp,player->'position',target,player->'home',last,slot,round_n);end if;
   side:=m->>'side';idx:=(m->>'index')::int;rot:=(m->>'rot')::int;nr:=(m->>'row')::int;nc:=(m->>'col')::int;
   if side is null or side not in('left','right','top','bottom') or idx%2<>1 or elf_arcade_private.maze_v2_blocked(last,side,idx) then return null;end if;
   select jsonb_agg(value->'position' order by ordinality) into positions from jsonb_array_elements(players) with ordinality;
   sim:=elf_arcade_private.maze_v2_shift(b,sp,positions,rot,side,idx);b:=sim->'board';sp:=sim->'spare';
   for j in 0..3 loop players:=jsonb_set(players,array[j::text,'position'],sim->'positions'->j);end loop;
   pos:=players->slot->'position';dist:=elf_arcade_private.maze_v2_map(b,pos);
   if dist[nr*7+nc+1]<0 then return null;end if;
   if slot=0 and pos is distinct from jsonb_build_object('r',nr,'c',nc) then human_moves:=human_moves+1;end if;
   pos:=jsonb_build_object('r',nr,'c',nc);players:=jsonb_set(players,array[slot::text,'position'],pos);last:=jsonb_build_object('side',side,'index',idx);
   if target_index<3 and b->nr->nc->>'relic'=target then target_index:=target_index+1;players:=jsonb_set(players,array[slot::text,'targetIndex'],to_jsonb(target_index));end if;
   if target_index=3 and pos=players->slot->'home' then winner:=slot;exit;end if;
  end loop;
 end loop;
 return jsonb_build_object('winner',winner,'round',round_n,'human_moves',human_moves,'board',b,'spare',sp,'players',players,'last',last);
end $$;

create or replace function elf_arcade_private.maze_validate(ch jsonb,t jsonb) returns boolean language plpgsql immutable set search_path='' as $$
declare result jsonb;
begin
 if ch->>'version'='2' then result:=elf_arcade_private.maze_v2_replay(ch,t);return coalesce((result->>'winner')::int=0,false);end if;
 return elf_arcade_private.maze_validate_v1(ch,t);
end $$;

-- Natural competitive defeat is verified independently of a win. Meaningful
-- play receives one base ticket (or the pinned featured snowball currency);
-- abandoned, idle and invalid traces do not. Defeat is not a leaderboard win.
create function public.elf_arcade_maze_loss(p_attempt_id uuid,p_trace jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_arcade_private.actor();r elf_arcade_private.attempts;res jsonb;winner int;ts timestamptz;rounds int;qualifies boolean;g elf_arcade_private.games;
begin
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));ts:=clock_timestamp();
 select * into r from elf_arcade_private.attempts where id=p_attempt_id and player_id=a and game_id='shift-in-maze' for update;
 if not found then raise exception 'Attempt unavailable' using errcode='42501';end if;
 if r.challenge->>'version' is distinct from '2' then raise exception 'Maze loss unavailable';end if;
 if r.status='finished' then
  if r.trace->>'terminal'='maze-defeat' and r.trace->'human_trace'=p_trace then return elf_arcade_private.finish_receipt(r);end if;
  raise exception 'Maze loss unavailable';
 end if;
 if r.status not in ('active','abandoned') then raise exception 'Maze loss unavailable';end if;
 if r.status='active' and (ts>=r.expires_at or not elf_arcade_private.is_open()) then
  update elf_arcade_private.attempts set status='expired' where id=r.id;return jsonb_build_object('attempt_id',r.id,'status','expired','score',null,'tickets_awarded',0,'snowballs_awarded',0);
 end if;
 select * into g from elf_arcade_private.games where id=r.game_id and validator=r.validator and elf_arcade_private.game_ranked(games);
 if not found or not elf_admin_private.elfington_ammo_enabled() then raise exception 'Ranked game unavailable';end if;
 res:=elf_arcade_private.maze_v2_replay(r.challenge,p_trace);winner:=(res->>'winner')::int;rounds:=(res->>'round')::int;
 if winner is null or winner not between 1 and 3 then raise exception 'Invalid maze defeat';end if;
 qualifies:=(rounds>=3 and (res->>'human_moves')::int>=3) or (rounds>=2 and (res->'players'->0->>'targetIndex')::int>=1);
 if r.status='active' and qualifies then
  if ts<r.started_at+make_interval(secs=>g.min_ms/1000.0) then return jsonb_build_object('attempt_id',r.id,'status','too_early','retryable',true,'retry_after_ms',ceil(extract(epoch from r.started_at+make_interval(secs=>g.min_ms/1000.0)-ts)*1000)::int);end if;
  -- The false eligibility flag excludes this from victory completion paths.
  r:=elf_arcade_private.complete_ranked(r,rounds,jsonb_build_object('terminal','maze-defeat','maze_participation',true,'maze_winner_slot',winner,'human_trace',p_trace,'turns',rounds),ts,false);
  return elf_arcade_private.finish_receipt(r);
 end if;
 if r.status='active' then update elf_arcade_private.attempts set status='abandoned' where id=r.id;end if;
 return jsonb_build_object('attempt_id',r.id,'status','lost','maze_defeat',true,'maze_winner_slot',winner,'score',null,'tickets_awarded',0,'snowballs_awarded',0);
end $$;

do $patch$
declare p record;f text;n int;
begin
 for p in select * from (values
 ('elf_arcade_private.complete_ranked(elf_arcade_private.attempts,integer,jsonb,timestamptz,boolean)',1,$o$gross:=points/10;$o$,$n$if r.game_id='shift-in-maze' and r.challenge->>'version'='2' and p_trace->>'terminal'='maze-defeat' and p_trace->>'maze_participation'='true' then points:=10;end if;gross:=points/10;$n$),
 ('elf_arcade_private.public_arcade_score(elf_arcade_private.attempts)',1,$o$when r.trace->>'terminal'='fleet-defeat' then null$o$,$n$when r.trace->>'terminal' in ('fleet-defeat','maze-defeat') then null$n$),
 ('elf_arcade_private.finish_receipt(elf_arcade_private.attempts)',1,$o$||elf_resolution_private.receipt(r.id)$o$,$n$||case when r.trace->>'terminal'='maze-defeat' then jsonb_build_object('maze_defeat',true,'maze_winner_slot',(r.trace->>'maze_winner_slot')::int) else '{}'::jsonb end||elf_resolution_private.receipt(r.id)$n$)
 ) x(sig,expected,old_text,new_text) loop
  f:=pg_get_functiondef(p.sig::regprocedure);n:=(length(f)-length(replace(f,p.old_text,'')))/length(p.old_text);
  if n<>p.expected then raise exception 'Maze participation prerequisite % expected % got %',p.sig,p.expected,n;end if;
  execute replace(f,p.old_text,p.new_text);
 end loop;
end $patch$;
revoke all on function public.elf_arcade_maze_loss(uuid,jsonb) from public,anon,service_role;
grant execute on function public.elf_arcade_maze_loss(uuid,jsonb) to authenticated;
revoke all on function elf_arcade_private.pin_maze_v2(),elf_arcade_private.maze_challenge_v1(),elf_arcade_private.maze_validate_v1(jsonb,jsonb),elf_arcade_private.maze_challenge(),elf_arcade_private.maze_validate(jsonb,jsonb),elf_arcade_private.maze_v2_blocked(jsonb,text,int),elf_arcade_private.maze_v2_shift(jsonb,jsonb,jsonb,int,text,int),elf_arcade_private.maze_v2_map(jsonb,jsonb),elf_arcade_private.maze_v2_ai(jsonb,jsonb,jsonb,text,jsonb,jsonb,int,int),elf_arcade_private.maze_v2_replay(jsonb,jsonb) from public,anon,authenticated,service_role;
commit;
