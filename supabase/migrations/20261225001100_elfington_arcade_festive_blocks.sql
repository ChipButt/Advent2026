-- Festive Blocks: native piece bank, server-issued trays and authoritative placement/line score.
begin;
update elf_arcade_private.games set validator='festive-blocks-v1',ranked_enabled=false,min_ms=15000,score_unit='points',ranking='desc',reason='Free play while ranked Festive Blocks is integrated.' where id='festive-blocks';
create function elf_arcade_private.blocks_tray() returns jsonb language plpgsql volatile set search_path='' as $$
declare shapes jsonb:='[[[0,0]],[[0,0],[1,0]],[[0,0],[0,1]],[[0,0],[1,0],[2,0]],[[0,0],[0,1],[0,2]],[[0,0],[1,0],[0,1]],[[0,0],[1,0],[1,1]],[[0,0],[0,1],[1,1]],[[1,0],[0,1],[1,1]],[[0,0],[1,0],[0,1],[1,1]],[[0,0],[1,0],[2,0],[3,0]],[[0,0],[0,1],[0,2],[0,3]],[[0,0],[1,0],[2,0],[1,1]],[[1,0],[0,1],[1,1],[2,1]],[[0,0],[1,0],[1,1],[2,1]],[[1,0],[2,0],[0,1],[1,1]],[[0,0],[0,1],[0,2],[1,2]],[[1,0],[1,1],[0,2],[1,2]],[[0,0],[1,0],[2,0],[0,1],[0,2]],[[0,0],[1,0],[2,0],[2,1],[2,2]],[[1,0],[0,1],[1,1],[2,1],[1,2]],[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1]]]';colors text[]:=array['red','green','yellow','blue'];out jsonb:='[]';i int;
begin for i in 1..3 loop out:=out||jsonb_build_array(jsonb_build_object('cells',shapes->floor(random()*jsonb_array_length(shapes))::int,'color',colors[1+floor(random()*4)::int],'used',false));end loop;return out;end $$;
create function elf_arcade_private.blocks_new() returns jsonb language sql volatile set search_path='' as $$
 select jsonb_build_object('phase','battle','board',(select jsonb_agg(rval) from (select (select jsonb_agg(null::text) from generate_series(1,10)) rval from generate_series(1,10)) q),
 'tray',elf_arcade_private.blocks_tray(),'score',0,'placements',0,'max_placements',60,'notice','')
$$;
create function elf_arcade_private.blocks_can_place(b jsonb,p jsonb,r int,c int) returns boolean language plpgsql immutable set search_path='' as $$
declare v jsonb;x int;y int;begin
 if p is null or (p->>'used')::boolean then return false;end if;
 for v in select value from jsonb_array_elements(p->'cells') loop
  x:=c+(v->>0)::int;y:=r+(v->>1)::int;
  if x not between 0 and 9 or y not between 0 and 9 or b->y->x is distinct from 'null'::jsonb then return false;end if;
 end loop;return true;
end $$;
create function elf_arcade_private.blocks_any_fit(b jsonb,tray jsonb) returns boolean language plpgsql immutable set search_path='' as $$
declare p jsonb;r int;c int;begin
 for p in select value from jsonb_array_elements(tray) loop
  if (p->>'used')::boolean then continue;end if;
  for r in 0..9 loop for c in 0..9 loop if elf_arcade_private.blocks_can_place(b,p,r,c) then return true;end if;end loop;end loop;
 end loop;return false;
end $$;
create function elf_arcade_private.blocks_step(s jsonb,a jsonb) returns jsonb language plpgsql volatile set search_path='' as $$
declare b jsonb:=s->'board';tray jsonb:=s->'tray';p jsonb;v jsonb;slot int;r int;c int;x int;y int;rows int[]:='{}';cols int[]:='{}';v_full boolean;lines int;sc int:=(s->>'score')::int;moves int:=(s->>'placements')::int+1;
begin
 if s->>'phase'<>'battle' or not elf_arcade_private.valid_int(a->'slot',0,2) or not elf_arcade_private.valid_int(a->'row',0,9) or not elf_arcade_private.valid_int(a->'col',0,9) then raise exception 'Invalid block placement';end if;
 slot:=(a->>'slot')::int;r:=(a->>'row')::int;c:=(a->>'col')::int;p:=tray->slot;
 if not elf_arcade_private.blocks_can_place(b,p,r,c) then raise exception 'That piece does not fit';end if;
 for v in select value from jsonb_array_elements(p->'cells') loop
  x:=c+(v->>0)::int;y:=r+(v->>1)::int;
  b:=jsonb_set(b,array[y::text,x::text],p->'color');
 end loop;
 sc:=sc+jsonb_array_length(p->'cells')*10;
 tray:=jsonb_set(tray,array[slot::text,'used'],'true'::jsonb);
 for y in 0..9 loop
  v_full:=true;for x in 0..9 loop if b->y->x='null'::jsonb then v_full:=false;exit;end if;end loop;
  if v_full then rows:=array_append(rows,y);end if;
 end loop;
 for x in 0..9 loop
  v_full:=true;for y in 0..9 loop if b->y->x='null'::jsonb then v_full:=false;exit;end if;end loop;
  if v_full then cols:=array_append(cols,x);end if;
 end loop;
 lines:=cardinality(rows)+cardinality(cols);
 -- Detect both axes before clearing, and count their intersection only once in board state.
 if lines>0 then
  for y in 0..9 loop for x in 0..9 loop if y=any(rows) or x=any(cols) then b:=jsonb_set(b,array[y::text,x::text],'null'::jsonb);end if;end loop;end loop;
  sc:=sc+lines*120+greatest(0,lines-1)*80;
 end if;
 if not exists(select 1 from jsonb_array_elements(tray) q where not (q.value->>'used')::boolean) then tray:=elf_arcade_private.blocks_tray();end if;
 return s||jsonb_build_object('board',b,'tray',tray,'score',sc,'placements',moves,'notice',case when lines>0 then lines||' line'||case when lines=1 then '' else 's' end||' cleared!' else '' end,
 'phase',case when moves>=60 or not elf_arcade_private.blocks_any_fit(b,tray) then 'done' else 'battle' end);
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
 elsif g.validator='word-salad-v1' then secret:=elf_arcade_private.salad_new();challenge:=jsonb_build_object('version',1)||elf_arcade_private.salad_public(secret);
 elsif g.validator='fourfold-v1' then secret:=elf_arcade_private.fourfold_new();challenge:=jsonb_build_object('version',1)||elf_arcade_private.fourfold_public(secret);
 elsif g.validator='festive-blocks-v1' then secret:=elf_arcade_private.blocks_new();challenge:=jsonb_build_object('version',1)||secret;
 else challenge:=elf_arcade_private.challenge(g.validator);end if;
 insert into elf_arcade_private.attempts(player_id,request_id,game_id,validator,challenge,started_at,expires_at,uk_day,reward_kind,reward_amount)
 values(a,p_request_id,g.id,g.validator,challenge,ts,ts+interval '2 hours',d,
 case when w=g.id then 'snowball' else 'ticket' end,g.reward)
 returning * into r;
 if secret is not null then insert into elf_arcade_private.action_state(attempt_id,secret) values(r.id,secret);end if;
 return elf_arcade_private.attempt_state(r);
end $$;
create or replace function public.elf_arcade_finish(p_attempt_id uuid,p_trace jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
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
 if r.validator in ('fleet-v1','word-tiles-v1','word-salad-v1','fourfold-v1','festive-blocks-v1') then raise exception 'Use authoritative game actions';end if;
 elapsed:=floor(extract(epoch from (ts-r.started_at))*1000)::int;
 if not found or not elf_admin_private.elfington_ammo_enabled() then raise exception 'Ranked game unavailable';end if;
 if elapsed<g.min_ms or not elf_arcade_private.validate(r.validator,r.challenge,p_trace) then
  update elf_arcade_private.attempts set failures=failures+1,status=case when failures>=7 then 'invalid' else 'active' end where id=r.id returning * into r;
  return jsonb_build_object('attempt_id',r.id,'status','invalid_trace','retryable',r.status='active','reason','Invalid or incomplete play trace.');
 end if;
 r:=elf_arcade_private.complete_ranked(r,case when r.validator='shift-maze-v1' then jsonb_array_length(p_trace) else elapsed end,p_trace,ts,true);
 return elf_arcade_private.finish_receipt(r);
end $$;
create or replace function elf_arcade_private.action_result(r elf_arcade_private.attempts,ack int default null) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare st elf_arcade_private.action_state;pub jsonb;begin
 select * into st from elf_arcade_private.action_state where attempt_id=r.id;
 if found then
  pub:=case r.validator when 'fleet-v1' then elf_arcade_private.fleet_public(st.secret) when 'word-tiles-v1' then elf_arcade_private.word_public(st.secret) when 'word-salad-v1' then elf_arcade_private.salad_public(st.secret) when 'fourfold-v1' then elf_arcade_private.fourfold_public(st.secret) when 'festive-blocks-v1' then st.secret else null end;
 end if;
 return jsonb_build_object('attempt_id',r.id,'game_id',r.game_id,'status',r.status,'state',pub,'seq',coalesce(st.seq,0),'ack_seq',ack,
 'challenge',case when st.seq is null or st.seq=0 then r.challenge else null end,
 'result',case when r.status='finished' then elf_arcade_private.finish_receipt(r) else null end)
 ||elf_arcade_private.balance(r.player_id);
end $$;
create or replace function public.elf_arcade_action(p_attempt_id uuid,p_request_id uuid,p_action jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_arcade_private.actor();r elf_arcade_private.attempts;g elf_arcade_private.games;st elf_arcade_private.action_state;prev elf_arcade_private.action_receipts;h bytea;ts timestamptz;v_next jsonb;k text;sc int;
begin
 if p_request_id is null or p_action is null or jsonb_typeof(p_action) is distinct from 'object' or octet_length(p_action::text)>2048 then raise exception 'Invalid action';end if;
 h:=sha256(convert_to(p_action::text,'UTF8'));
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 select * into r from elf_arcade_private.attempts where id=p_attempt_id and player_id=a for update;
 if not found then raise exception 'Attempt unavailable' using errcode='42501';end if;
 if r.validator not in ('fleet-v1','word-tiles-v1','word-salad-v1','fourfold-v1','festive-blocks-v1') then raise exception 'This game uses a completion trace';end if;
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
 elsif r.validator='word-salad-v1' then
  if k is distinct from 'word' or (select count(*) from jsonb_object_keys(p_action))<>2 or not p_action ? 'path' then raise exception 'Invalid word path action';end if;
  v_next:=elf_arcade_private.salad_step(st.secret,p_action);
 elsif r.validator='fourfold-v1' then
  if (select count(*) from jsonb_object_keys(p_action))<>2 or not ((k='group' and p_action ? 'tiles') or (k='unlock' and p_action ? 'answer')) then raise exception 'Invalid FourFold action';end if;
  v_next:=elf_arcade_private.fourfold_step(st.secret,p_action);
 elsif r.validator='festive-blocks-v1' then
  if k is distinct from 'place' or (select count(*) from jsonb_object_keys(p_action))<>4 then raise exception 'Invalid block action';end if;
  v_next:=elf_arcade_private.blocks_step(st.secret,p_action);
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
 elsif v_next->>'phase'='lost' then
  update elf_arcade_private.attempts set status='lost' where id=r.id returning * into r;
 elsif r.validator='word-salad-v1' and v_next->>'phase'='done' then
  sc:=floor(extract(epoch from (ts-r.started_at))*1000)::int;
  r:=elf_arcade_private.complete_ranked(r,greatest(g.min_ms,sc),jsonb_build_object('actions',st.seq,'validator',r.validator),ts,sc>=g.min_ms);
 elsif r.validator='fourfold-v1' and v_next->>'phase'='done' then
  sc:=floor(extract(epoch from (ts-r.started_at))*1000)::int;
  r:=elf_arcade_private.complete_ranked(r,elf_arcade_private.fourfold_score(v_next,sc),jsonb_build_object('actions',st.seq,'validator',r.validator),ts,jsonb_array_length(v_next->'solved')=4 and sc>=g.min_ms);
 elsif r.validator='festive-blocks-v1' and v_next->>'phase'='done' then
  sc:=(v_next->>'score')::int;
  r:=elf_arcade_private.complete_ranked(r,sc,jsonb_build_object('actions',st.seq,'validator',r.validator),ts,sc>=500 and (v_next->>'placements')::int>=10 and floor(extract(epoch from (ts-r.started_at))*1000)>=g.min_ms);
 elsif r.validator='word-tiles-v1' and v_next->>'phase'='done' then
  sc:=(v_next->>'score')::int;
  r:=elf_arcade_private.complete_ranked(r,sc,jsonb_build_object('actions',st.seq,'validator',r.validator),ts,sc>=25 and (v_next->>'plays')::int>=3);
 end if;
 return elf_arcade_private.action_result(r,st.seq);
end $$;
revoke all on all functions in schema elf_arcade_private from public,anon,authenticated,service_role;
commit;
