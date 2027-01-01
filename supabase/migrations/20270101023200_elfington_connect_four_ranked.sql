-- Connect Four: server-owned turn state, deterministic computer, natural terminal only.
-- Registration remains disabled until the approved matched frontend is ready.
begin;
create function elf_arcade_private.c4_won(b bigint) returns boolean language sql immutable set search_path='' as $$
 select ((b & (b>>1) & (b>>2) & (b>>3))<>0 or (b & (b>>7) & (b>>14) & (b>>21))<>0 or (b & (b>>6) & (b>>12) & (b>>18))<>0 or (b & (b>>8) & (b>>16) & (b>>24))<>0)
$$;
create function elf_arcade_private.c4_bit(occupied bigint,c int) returns bigint language plpgsql immutable set search_path='' as $$
declare h int;v bigint;
begin
 if c not between 0 and 6 then return 0;end if;
 for h in 0..5 loop v:=1::bigint<<(c*7+h);if (occupied&v)=0 then return v;end if;end loop;return 0;
end $$;
create function elf_arcade_private.c4_row(occupied bigint,c int) returns int language plpgsql immutable set search_path='' as $$
declare h int;
begin for h in 0..5 loop if (occupied&(1::bigint<<(c*7+h)))=0 then return 5-h;end if;end loop;return null;end $$;
create function elf_arcade_private.c4_eval(h bigint,a bigint) returns int language plpgsql immutable set search_path='' as $$
declare masks bigint[]:=array[67637280::bigint,60::bigint,8521760::bigint,8657571840::bigint,7680::bigint,1090785280::bigint,1108169195520::bigint,983040::bigint,139620515840::bigint,141845657026560::bigint,125829120::bigint,17871426027520::bigint,67372036::bigint,16106127360::bigint,8623620608::bigint,2061584302080::bigint,1103823437824::bigint,263882790666240::bigint,141289400041472::bigint,33818640::bigint,30::bigint,4260880::bigint,4328785920::bigint,3840::bigint,545392640::bigint,554084597760::bigint,491520::bigint,69810257920::bigint,70922828513280::bigint,62914560::bigint,8935713013760::bigint,33686018::bigint,8053063680::bigint,4311810304::bigint,1030792151040::bigint,551911718912::bigint,131941395333120::bigint,70644700020736::bigint,16909320::bigint,15::bigint,2130440::bigint,2164392960::bigint,1920::bigint,272696320::bigint,277042298880::bigint,245760::bigint,34905128960::bigint,35461414256640::bigint,31457280::bigint,4467856506880::bigint,16843009::bigint,4026531840::bigint,2155905152::bigint,515396075520::bigint,275955859456::bigint,65970697666560::bigint,35322350010368::bigint,8454660::bigint,1082196480::bigint,138521149440::bigint,17730707128320::bigint,4227330::bigint,541098240::bigint,69260574720::bigint,8865353564160::bigint,2113665::bigint,270549120::bigint,34630287360::bigint,4432676782080::bigint]; m bigint; x int;y int;score int:=5*(bit_count((a&(63::bigint<<21))::bit(64))-bit_count((h&(63::bigint<<21))::bit(64)));
begin
 foreach m in array masks loop
  x:=bit_count((a&m)::bit(64));y:=bit_count((h&m)::bit(64));
  if y=0 then score:=score+(array[0,1,8,50,10000])[x+1];end if;
  if x=0 then score:=score-(array[0,1,8,55,10000])[y+1];end if;
 end loop;return score;
end $$;
create function elf_arcade_private.c4_search(h bigint,a bigint,d int,alpha int,beta int,p int) returns int language plpgsql immutable set search_path='' as $$
declare c int;v bigint;z int;s int;lo int:=alpha;hi int:=beta;occupied bigint:=h|a;
begin
 if elf_arcade_private.c4_won(a) then return 100000+d;elsif elf_arcade_private.c4_won(h) then return -100000-d;elsif occupied=279258638311359::bigint then return 0;end if;
 if d=0 then return elf_arcade_private.c4_eval(h,a);end if;
 s:=case when p=2 then -1000000 else 1000000 end;
 foreach c in array array[3,2,4,1,5,0,6] loop
  v:=elf_arcade_private.c4_bit(occupied,c);if v=0 then continue;end if;
  if p=2 then z:=elf_arcade_private.c4_search(h,a|v,d-1,lo,hi,1);s:=greatest(s,z);lo:=greatest(lo,s);
  else z:=elf_arcade_private.c4_search(h|v,a,d-1,lo,hi,2);s:=least(s,z);hi:=least(hi,s);end if;
  exit when hi<=lo;
 end loop;return s;
end $$;
create function elf_arcade_private.c4_ai(h bigint,a bigint,level int) returns int language plpgsql immutable set search_path='' as $$
declare c int;v bigint;s int;best int;best_s int:=-1000001;d int:=case level when 1 then 1 when 3 then 4 else 3 end;occupied bigint:=h|a;
begin
 foreach c in array array[3,2,4,1,5,0,6] loop v:=elf_arcade_private.c4_bit(occupied,c);if v<>0 and elf_arcade_private.c4_won(a|v) then return c;end if;end loop;
 foreach c in array array[3,2,4,1,5,0,6] loop v:=elf_arcade_private.c4_bit(occupied,c);if v<>0 and elf_arcade_private.c4_won(h|v) then return c;end if;end loop;
 foreach c in array array[3,2,4,1,5,0,6] loop
  v:=elf_arcade_private.c4_bit(occupied,c);if v=0 then continue;end if;
  s:=elf_arcade_private.c4_search(h,a|v,d,-1000000,1000000,1);if s>best_s then best_s:=s;best:=c;end if;
 end loop;return best;
end $$;
create function elf_arcade_private.c4_new(level int) returns jsonb language sql immutable set search_path='' as $$
 select jsonb_build_object('version','connect-four-1','phase','battle','difficulty',level,'level',(array['easy','normal','hard'])[level],'board','[[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0]]'::jsonb,'moves','[]'::jsonb,'human_bits',0,'computer_bits',0,'turns',0,'outcome',null,'points',0,'last_moves','[]'::jsonb)
$$;
create function elf_arcade_private.c4_public(s jsonb) returns jsonb language sql immutable set search_path='' as $$
 select s-'human_bits'-'computer_bits'
$$;
create function elf_arcade_private.c4_step(s jsonb,p jsonb) returns jsonb language plpgsql immutable set search_path='' as $$
declare h bigint:=(s->>'human_bits')::bigint;a bigint:=(s->>'computer_bits')::bigint;level int:=(s->>'difficulty')::int;turns int:=(s->>'turns')::int+1;
 b jsonb:=s->'board';last jsonb:='[]';c int;row_n int;v bigint;outcome text;
begin
 if s->>'phase'<>'battle' or s->>'version'<>'connect-four-1' or turns not between 1 and 21 then raise exception 'Match already ended';end if;
 if p->>'type' is distinct from 'drop' or (select count(*) from jsonb_object_keys(p))<>3 or not elf_arcade_private.valid_int(p->'column',0,6) or not elf_arcade_private.valid_int(p->'seq',0,20) or (p->>'seq')::int<>turns-1 then raise exception 'Invalid or stale Connect Four move';end if;
 c:=(p->>'column')::int;v:=elf_arcade_private.c4_bit(h|a,c);row_n:=elf_arcade_private.c4_row(h|a,c);if v=0 then raise exception 'Column is full';end if;
 h:=h|v;b:=jsonb_set(b,array[row_n::text,c::text],'1');last:=jsonb_build_array(jsonb_build_object('row',row_n,'col',c,'player',1));
 if elf_arcade_private.c4_won(h) then outcome:='win';
 elsif (h|a)=279258638311359::bigint then outcome:='draw';
 else
  c:=elf_arcade_private.c4_ai(h,a,level);v:=elf_arcade_private.c4_bit(h|a,c);row_n:=elf_arcade_private.c4_row(h|a,c);
  if v=0 or row_n is null then raise exception 'Computer move unavailable';end if;
  a:=a|v;b:=jsonb_set(b,array[row_n::text,c::text],'2');last:=last||jsonb_build_array(jsonb_build_object('row',row_n,'col',c,'player',2));
  if elf_arcade_private.c4_won(a) then outcome:='loss';elsif (h|a)=279258638311359::bigint then outcome:='draw';end if;
 end if;
 return s||jsonb_build_object('phase',case when outcome is null then 'battle' else 'done' end,'board',b,'human_bits',h,'computer_bits',a,'turns',turns,'last_moves',last,'moves',(s->'moves')||last,'outcome',outcome,
 'points',case outcome when 'win' then 20+level*10 when 'draw' then case when level=1 then 20 else 30 end when 'loss' then case when turns>=12 then 20 else 10 end else 0 end);
end $$;

-- Exact predecessor anchors. Preserve existing function OIDs and every other game branch.
do $patch$
declare x record;d text;n int;
begin
 for x in select * from (values
 ('elf_arcade_private.score_policy(text,text)',1,$o$('fleet-battle','fleet-v1','verified_shots',100,75,200)$o$,$n$('fleet-battle','fleet-v1','verified_shots',100,75,200),('connect-four','connect-four-v1','native',10,0,0)$n$),
 ('elf_arcade_private.fixed_level_type(text)',1,$o$when v='word-tiles-ai-v2' then 'difficulty'$o$,$n$when v in ('word-tiles-ai-v2','connect-four-v1') then 'difficulty'$n$),
 ('elf_arcade_private.fixed_level_challenge(uuid,text,text,timestamp with time zone,bigint)',1,$o$ if not elf_arcade_private.indexed_game(p_validator) then$o$,$n$ if p_validator='connect-four-v1' then
  idx:=coalesce(p_level,2);if idx not between 1 and 3 then raise exception 'Choose Easy, Normal or Hard';end if;
  s:=elf_arcade_private.c4_new(idx::int);return query select elf_arcade_private.c4_public(s)||jsonb_build_object('ranked_policy','fixed-level-v1','ranked_level',idx),s;return;
 end if;
 if not elf_arcade_private.indexed_game(p_validator) then$n$),
 ('elf_arcade_private.action_result(elf_arcade_private.attempts,integer)',1,$o$when 'fleet-v1' then elf_arcade_private.fleet_public(st.secret)$o$,$n$when 'connect-four-v1' then elf_arcade_private.c4_public(st.secret) when 'fleet-v1' then elf_arcade_private.fleet_public(st.secret)$n$),
 ('public.elf_arcade_action(uuid,uuid,jsonb)',1,$o$if r.validator not in ('fleet-v1',$o$,$n$if r.validator not in ('connect-four-v1','fleet-v1',$n$),
 ('public.elf_arcade_action(uuid,uuid,jsonb)',1,$o$if r.validator not in ('connect-four-v1','fleet-v1',$o$,$n$if r.validator='connect-four-v1' then h:=sha256(convert_to((p_action-'lease')::text,'UTF8'));end if;
 if r.validator not in ('connect-four-v1','fleet-v1',$n$),
 ('public.elf_arcade_action(uuid,uuid,jsonb)',1,$o$if st.last_action_at>ts-interval '200 milliseconds' then$o$,$n$if r.validator='connect-four-v1' then
  if not exists(select 1 from elf_arcade_private.run_saves rs join elf_arcade_private.run_segments sg on sg.attempt_id=rs.attempt_id and sg.ended_at is null where rs.attempt_id=r.id and rs.lease_id::text=p_action->>'lease' and rs.lease_session=elf_arcade_private.run_session(a) and not rs.parked and not rs.end_requested and sg.touched_at+interval '8 seconds'>ts) then raise exception 'Open the saved game before playing' using errcode='42501';end if;
  if st.last_action_at>ts-interval '850 milliseconds' then raise exception 'Wait for the previous turn to finish';end if;
 end if;
 if st.last_action_at>ts-interval '200 milliseconds' then$n$),
 ('public.elf_arcade_action(uuid,uuid,jsonb)',1,$o$if r.validator='fleet-v1' then
  if k='setup'$o$,$n$if r.validator='connect-four-v1' then
  v_next:=elf_arcade_private.c4_step(st.secret,p_action-'lease');
 elsif r.validator='fleet-v1' then
  if k='setup'$n$),
 ('public.elf_arcade_action(uuid,uuid,jsonb)',1,$o$if r.validator='fleet-v1' and v_next->>'phase'='won' then$o$,$n$if r.validator='connect-four-v1' and v_next->>'phase'='done' then
  sc:=(v_next->>'points')::int;
  r:=elf_arcade_private.complete_ranked(r,sc,jsonb_build_object('actions',st.seq,'validator',r.validator,'connect_four_match',jsonb_build_object('outcome',v_next->'outcome','difficulty',v_next->'difficulty','turns',v_next->'turns','moves',jsonb_array_length(v_next->'moves'))),ts,true);
  -- Preserve a terminal receipt even when the accepting network response is
  -- lost and another device opens the game before the player acknowledges.
  update elf_arcade_private.run_segments set ended_at=greatest(started_at,least(ts,touched_at+interval '3 seconds')) where attempt_id=r.id and ended_at is null;
  update elf_arcade_private.run_saves set end_requested=true,parked=true where attempt_id=r.id;
 elsif r.validator='fleet-v1' and v_next->>'phase'='won' then$n$),
 ('elf_arcade_private.pause_view(elf_arcade_private.attempts,timestamp with time zone,boolean)',1,$o$('fleet-v1','word-tiles-v1'$o$,$n$('connect-four-v1','fleet-v1','word-tiles-v1'$n$),
 ('public.elf_arcade_run_open(uuid,uuid)',1,$o$'snowy-sweets','workshop-watch')$o$,$n$'snowy-sweets','workshop-watch','connect-four')$n$),
 ('elf_arcade_private.run_view(elf_arcade_private.attempts,elf_arcade_private.run_saves)',1,$o$r.game_id='santa-letter-sort' and r.status='active'$o$,$n$r.game_id in ('santa-letter-sort','connect-four') and r.status='active'$n$),
 ('elf_arcade_private.finish_receipt(elf_arcade_private.attempts)',1,$o$||elf_resolution_private.receipt(r.id)$o$,$n$||case when r.validator='connect-four-v1' then jsonb_build_object('connect_four_match',r.trace->'connect_four_match') else '{}'::jsonb end||elf_resolution_private.receipt(r.id)$n$),
 ('public.elf_arcade_overall_high_scores(text,integer)',1,$o$('mahjong','mahjong-v1'))$o$,$n$('mahjong','mahjong-v1'),('connect-four','connect-four-v1'))$n$)
 ) q(sig,expected,anchor,replacement)
 loop
  d:=pg_get_functiondef(x.sig::regprocedure);n:=(length(d)-length(replace(d,x.anchor,'')))/length(x.anchor);
  if n<>x.expected then raise exception 'Connect Four prerequisite % expected % got %',x.sig,x.expected,n;end if;
  execute replace(d,x.anchor,x.replacement);
 end loop;
end $patch$;
-- Explicitly disallow client completion traces on this action-only game; retain
-- exact historical dispatch. Other action games already use the same guard.
do $finish$
declare d text:=pg_get_functiondef('public.elf_arcade_finish(uuid,jsonb)'::regprocedure);anchor text:=$a$'fleet-v1','word-tiles-v1'$a$;
begin
 if position(anchor in d)=0 then raise exception 'Connect Four action completion guard missing';end if;
 execute replace(d,anchor,$b$'connect-four-v1','fleet-v1','word-tiles-v1'$b$);
end $finish$;
insert into elf_arcade_private.games(id,label,validator,min_ms,reward,active,ranked_enabled,score_unit,ranking,reason)
 values('connect-four','Connect Four','connect-four-v1',1000,2,false,false,'points','desc','Opening after approval');
revoke all on function elf_arcade_private.c4_won(bigint),elf_arcade_private.c4_bit(bigint,integer),elf_arcade_private.c4_row(bigint,integer),elf_arcade_private.c4_eval(bigint,bigint),elf_arcade_private.c4_search(bigint,bigint,integer,integer,integer,integer),elf_arcade_private.c4_ai(bigint,bigint,integer),elf_arcade_private.c4_new(integer),elf_arcade_private.c4_public(jsonb),elf_arcade_private.c4_step(jsonb,jsonb) from public,anon,authenticated,service_role;
commit;
