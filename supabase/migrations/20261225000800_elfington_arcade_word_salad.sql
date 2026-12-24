-- Word Salad: server owns six hidden target words and each accepted path.
begin;
create table elf_arcade_private.salad_templates(id int primary key,board jsonb not null);
alter table elf_arcade_private.salad_templates enable row level security;
revoke all on elf_arcade_private.salad_templates from public,anon,authenticated,service_role;
insert into elf_arcade_private.salad_templates values
(1,$board${"theme":"Cricket terms","grid":"ASSTEMAOUNIBRPSL","answers":[{"w":"BAIL","paths":[[11,6,10,15]]},{"w":"BATS","paths":[[11,6,3,2]]},{"w":"RUNS","paths":[[12,8,9,14]]},{"w":"SEAM","paths":[[1,4,0,5]]},{"w":"SPIN","paths":[[14,13,10,9]]},{"w":"TOSS","paths":[[3,7,2,1]]}],"difficulty":"Medium"}$board$::jsonb),
(2,$board${"theme":"Parts of a boat","grid":"ELLUEKHRRTAMNSLI","answers":[{"w":"HULL","paths":[[6,3,2,1]]},{"w":"KEEL","paths":[[5,0,4,1],[5,4,0,1]]},{"w":"MAST","paths":[[11,10,13,9]]},{"w":"RAIL","paths":[[7,10,15,14]]},{"w":"SAIL","paths":[[13,10,15,14]]},{"w":"STERN","paths":[[13,9,4,8,12]]}],"difficulty":"Medium"}$board$::jsonb),
(3,$board${"theme":"Beneath the waves","grid":"PSOELKRCEWKAFERL","answers":[{"w":"CORAL","paths":[[7,2,6,11,15]]},{"w":"EELS","paths":[[13,8,4,1]]},{"w":"KELP","paths":[[5,8,4,0]]},{"w":"REEF","paths":[[14,13,8,12]]},{"w":"ROCK","paths":[[6,2,7,10]]},{"w":"WRECK","paths":[[9,6,3,7,10]]}],"difficulty":"Medium"}$board$::jsonb),
(4,$board${"theme":"At the blacksmith","grid":"COEFALIVHMRNMEAO","answers":[{"w":"ANVIL","paths":[[14,11,7,6,5]]},{"w":"COAL","paths":[[0,1,4,5]]},{"w":"FILE","paths":[[3,6,5,2]]},{"w":"FIRE","paths":[[3,6,10,13]]},{"w":"HAMMER","paths":[[8,4,9,12,13,10]]},{"w":"IRON","paths":[[6,10,15,11]]}],"difficulty":"Medium"}$board$::jsonb),
(5,$board${"theme":"At the airport","grid":"WEONOTRPPLACIGPM","answers":[{"w":"APRON","paths":[[10,7,6,2,3]]},{"w":"CREW","paths":[[11,6,1,0]]},{"w":"GATE","paths":[[13,10,5,1]]},{"w":"PILOT","paths":[[8,12,9,4,5]]},{"w":"RAMP","paths":[[6,10,15,14]]},{"w":"TOWER","paths":[[5,4,0,1,6]]}],"difficulty":"Medium"}$board$::jsonb),
(6,$board${"theme":"In a bakery","grid":"YTUFTROLSAELPIYS","answers":[{"w":"FLOUR","paths":[[3,7,6,2,5]]},{"w":"PASTRY","paths":[[12,9,8,4,5,0]]},{"w":"PIES","paths":[[12,13,10,15]]},{"w":"ROLL","paths":[[5,6,7,11],[5,6,11,7]]},{"w":"TART","paths":[[4,9,5,1]]},{"w":"YEAST","paths":[[14,10,9,8,4]]}],"difficulty":"Medium"}$board$::jsonb),
(7,$board${"theme":"On a map","grid":"WSEHTEUTLAORTSCN","answers":[{"w":"EAST","paths":[[5,9,13,12]]},{"w":"NORTH","paths":[[15,10,11,7,3]]},{"w":"ROUTE","paths":[[11,10,6,7,2]]},{"w":"SCALE","paths":[[13,14,9,8,5]]},{"w":"SOUTH","paths":[[13,10,6,7,3]]},{"w":"WEST","paths":[[0,5,1,4]]}],"difficulty":"Medium"}$board$::jsonb),
(8,$board${"theme":"In the toolbox","grid":"LLECPSIVAFRESWLD","answers":[{"w":"DRILL","paths":[[15,10,6,1,0]]},{"w":"FILE","paths":[[9,6,1,2]]},{"w":"LEVEL","paths":[[1,2,7,11,14],[14,11,7,2,1]]},{"w":"PLIERS","paths":[[4,1,6,11,10,5]]},{"w":"SAWS","paths":[[5,8,13,12]]},{"w":"VICE","paths":[[7,6,3,2]]}],"difficulty":"Medium"}$board$::jsonb),
(9,$board${"theme":"Types of dance","grid":"OGURBMNIALAWSZTS","answers":[{"w":"RUMBA","paths":[[3,2,5,4,8]]},{"w":"SALSA","paths":[[15,10,9,12,8]]},{"w":"SAMBA","paths":[[15,10,5,4,8]]},{"w":"SWING","paths":[[15,11,7,6,1]]},{"w":"TANGO","paths":[[14,10,6,1,0]]},{"w":"WALTZ","paths":[[11,10,9,14,13]]}],"difficulty":"Medium"}$board$::jsonb),
(10,$board${"theme":"At the cinema","grid":"CKSNILEETARTSRCS","answers":[{"w":"CAST","paths":[[14,9,12,8]]},{"w":"REEL","paths":[[10,7,6,5]]},{"w":"SCREEN","paths":[[15,14,10,6,7,3],[15,14,10,7,6,3]]},{"w":"SEAT","paths":[[2,6,9,8]]},{"w":"TICKET","paths":[[8,4,0,1,6,11]]},{"w":"TRAILER","paths":[[8,13,9,4,5,6,10]]}],"difficulty":"Medium"}$board$::jsonb),
(11,$board${"theme":"Christmas pudding","difficulty":"Medium","grid":"STCNKAEOUEMPLCIS","answers":[{"w":"CAKE","paths":[[2,5,4,9]]},{"w":"LEMON","paths":[[12,9,10,7,3]]},{"w":"PEEL","paths":[[11,6,9,12]]},{"w":"SAUCE","paths":[[0,5,8,13,9]]},{"w":"SPICE","paths":[[15,11,14,13,9]]},{"w":"STEAM","paths":[[0,1,6,5,10]]}]}$board$::jsonb),
(12,$board${"theme":"Christmas pudding","difficulty":"Medium","grid":"RFSPAUITSCAEEKRM","answers":[{"w":"CAKE","paths":[[9,10,13,12]]},{"w":"CREAM","paths":[[9,14,11,10,15]]},{"w":"FRUIT","paths":[[1,0,5,6,7]]},{"w":"SAUCE","paths":[[8,4,5,9,12]]},{"w":"SPICE","paths":[[2,3,6,9,12]]},{"w":"STEAM","paths":[[2,7,11,10,15]]}]}$board$::jsonb),
(13,$board${"theme":"Santa's workshop","difficulty":"Medium","grid":"SKEVCLELOABSSPRW","answers":[{"w":"BLOCKS","paths":[[10,5,8,4,1,0]]},{"w":"ELVES","paths":[[2,7,3,6,11]]},{"w":"LABEL","paths":[[5,9,10,6,7]]},{"w":"PACK","paths":[[13,9,4,1]]},{"w":"SACK","paths":[[12,9,4,1]]},{"w":"WRAP","paths":[[15,14,9,13]]}]}$board$::jsonb),
(14,$board${"theme":"Santa's workshop","difficulty":"Medium","grid":"KSTGCNIFPARWDOOT","answers":[{"w":"GIFTS","paths":[[3,6,7,2,1]]},{"w":"PACK","paths":[[8,9,4,0]]},{"w":"PAINT","paths":[[8,9,6,5,2]]},{"w":"TRAIN","paths":[[15,10,9,6,5]]},{"w":"WOOD","paths":[[11,14,13,12]]},{"w":"WRAP","paths":[[11,10,9,8]]}]}$board$::jsonb),
(15,$board${"theme":"Festive songs","difficulty":"Medium","grid":"ESTNNVIHAOLGHERY","answers":[{"w":"GLORY","paths":[[11,10,9,14,15]]},{"w":"HEAVEN","paths":[[12,13,8,5,0,4]]},{"w":"IVORY","paths":[[6,5,9,14,15]]},{"w":"LIGHTS","paths":[[10,6,11,7,2,1]]},{"w":"NIGHT","paths":[[3,6,11,7,2]]},{"w":"NOEL","paths":[[4,9,13,10]]}]}$board$::jsonb),
(16,$board${"theme":"Festive songs","difficulty":"Medium","grid":"GBRONEYVAOLIMHLS","answers":[{"w":"ANGELS","paths":[[8,4,0,5,10,15]]},{"w":"BELLS","paths":[[1,5,10,14,15]]},{"w":"HOLLY","paths":[[13,9,14,10,6]]},{"w":"IVORY","paths":[[11,7,3,2,6]]},{"w":"MANGER","paths":[[12,8,4,0,5,2]]},{"w":"NOEL","paths":[[4,9,5,10]]}]}$board$::jsonb),
(17,$board${"theme":"Christmas market","difficulty":"Medium","grid":"EGTNICSUPFARSTOC","answers":[{"w":"CRAFTS","paths":[[15,11,10,9,13,12]]},{"w":"GIFTS","paths":[[1,4,9,13,12]]},{"w":"NUTS","paths":[[3,7,2,6]]},{"w":"SPICE","paths":[[12,8,4,5,0]]},{"w":"STARS","paths":[[12,13,10,11,6]]},{"w":"TOAST","paths":[[13,14,10,6,2]]}]}$board$::jsonb),
(18,$board${"theme":"Christmas market","difficulty":"Medium","grid":"OTKTFASEIRCVGSRA","answers":[{"w":"CAKES","paths":[[10,5,2,7,6]]},{"w":"CRAFTS","paths":[[10,9,5,4,1,6]]},{"w":"GIFTS","paths":[[12,8,4,1,6]]},{"w":"SCARVES","paths":[[13,10,15,14,11,7,6]]},{"w":"STARS","paths":[[6,1,5,9,13]]},{"w":"TOAST","paths":[[1,0,5,6,3]]}]}$board$::jsonb),
(19,$board${"theme":"Festive greenery","difficulty":"Medium","grid":"VPNCIIEOMERSCUTP","answers":[{"w":"CONES","paths":[[3,7,2,6,11]]},{"w":"IVIES","paths":[[4,0,5,6,11]]},{"w":"PINE","paths":[[1,5,2,6]]},{"w":"SPRUCE","paths":[[11,15,10,13,12,9]]},{"w":"STEM","paths":[[11,14,9,8]]},{"w":"TREE","paths":[[14,10,6,9],[14,10,9,6]]}]}$board$::jsonb),
(20,$board${"theme":"Festive greenery","difficulty":"Medium","grid":"SCENUSOEPREMINTS","answers":[{"w":"CONES","paths":[[1,6,3,2,5]]},{"w":"MOSS","paths":[[11,6,5,0]]},{"w":"PINE","paths":[[8,12,13,10]]},{"w":"SPRUCE","paths":[[5,8,9,4,1,2]]},{"w":"STEM","paths":[[15,14,10,11]]},{"w":"TREE","paths":[[14,9,10,7]]}]}$board$::jsonb),
(21,$board${"theme":"Christmas feast","difficulty":"Medium","grid":"SRGOEPOAICUSMNTE","answers":[{"w":"GOOSE","paths":[[2,3,6,11,15]]},{"w":"MINCE","paths":[[12,8,13,9,4]]},{"w":"PIES","paths":[[5,8,4,0]]},{"w":"ROAST","paths":[[1,6,7,11,14]]},{"w":"SAUCE","paths":[[11,7,10,9,4]]},{"w":"SPROUTS","paths":[[0,5,1,6,10,14,11]]}]}$board$::jsonb),
(22,$board${"theme":"Christmas feast","difficulty":"Medium","grid":"RMNEECISSAUPMTOR","answers":[{"w":"CREAM","paths":[[5,0,4,9,12]]},{"w":"MINCE","paths":[[1,6,2,5,4]]},{"w":"PIES","paths":[[11,6,3,7]]},{"w":"ROAST","paths":[[15,14,9,8,13]]},{"w":"SAUCE","paths":[[8,9,10,5,4]]},{"w":"SPROUTS","paths":[[7,11,15,14,10,13,8]]}]}$board$::jsonb),
(23,$board${"theme":"Gingerbread house","difficulty":"Medium","grid":"GKACAPESBLTRFOOU","answers":[{"w":"BAKE","paths":[[8,4,1,6]]},{"w":"CAKE","paths":[[3,2,1,6]]},{"w":"FLOUR","paths":[[12,9,14,15,11]]},{"w":"GABLE","paths":[[0,4,8,9,6]]},{"w":"PASTE","paths":[[5,2,7,10,6]]},{"w":"ROOF","paths":[[11,14,13,12]]}]}$board$::jsonb),
(24,$board${"theme":"Gingerbread house","difficulty":"Medium","grid":"EKACAGHDBFUOELOR","answers":[{"w":"BAKE","paths":[[8,4,1,0]]},{"w":"CAKE","paths":[[3,2,1,0]]},{"w":"DOUGH","paths":[[7,11,10,5,6]]},{"w":"FLOUR","paths":[[9,13,14,10,15]]},{"w":"GABLE","paths":[[5,4,8,13,12]]},{"w":"ROOF","paths":[[15,11,14,9]]}]}$board$::jsonb),
(25,$board${"theme":"Festive drinks","difficulty":"Medium","grid":"KRESCLEPLAIDUMEC","answers":[{"w":"CIDER","paths":[[15,10,11,6,1]]},{"w":"CREAM","paths":[[4,1,6,9,13]]},{"w":"MILK","paths":[[13,10,5,0]]},{"w":"MULLED","paths":[[13,12,8,5,6,11]]},{"w":"PEEL","paths":[[7,2,6,5],[7,6,2,5]]},{"w":"SPICE","paths":[[3,7,10,15,14]]}]}$board$::jsonb),
(26,$board${"theme":"Festive drinks","difficulty":"Medium","grid":"GRDSNEPIOAECRMLR","answers":[{"w":"CIDER","paths":[[11,7,2,5,1]]},{"w":"CREAM","paths":[[11,15,10,9,13]]},{"w":"LEMON","paths":[[14,10,13,8,4]]},{"w":"ORANGE","paths":[[8,12,9,4,0,5]]},{"w":"PEEL","paths":[[6,5,10,14]]},{"w":"SPICE","paths":[[3,6,7,11,10]]}]}$board$::jsonb),
(27,$board${"theme":"Christmas church","difficulty":"Medium","grid":"COIBLREPSLASMATC","answers":[{"w":"ALTAR","paths":[[13,9,14,10,5]]},{"w":"BELLS","paths":[[3,6,9,4,8]]},{"w":"CAROLS","paths":[[15,10,5,1,4,8]]},{"w":"CRIB","paths":[[0,5,2,3]]},{"w":"PSALM","paths":[[7,11,10,9,12]]},{"w":"STARS","paths":[[11,14,10,5,8]]}]}$board$::jsonb),
(28,$board${"theme":"Christmas church","difficulty":"Medium","grid":"BELSCILTRAOANGRS","answers":[{"w":"ALTAR","paths":[[9,6,7,11,14]]},{"w":"BELLS","paths":[[0,1,2,6,3],[0,1,6,2,3]]},{"w":"CAROLS","paths":[[4,9,14,10,6,3]]},{"w":"CRIB","paths":[[4,8,5,0]]},{"w":"ORGAN","paths":[[10,14,13,9,12]]},{"w":"STARS","paths":[[3,7,11,14,15]]}]}$board$::jsonb),
(29,$board${"theme":"Reindeer names and harness","difficulty":"Medium","grid":"HASLGNTLVIEZLBXR","answers":[{"w":"ANTLER","paths":[[1,5,6,7,10,15]]},{"w":"BELLS","paths":[[13,10,7,3,2]]},{"w":"BLITZEN","paths":[[13,12,9,6,11,10,5]]},{"w":"REINS","paths":[[15,10,9,5,2]]},{"w":"SLEIGH","paths":[[2,7,10,9,4,0]]},{"w":"VIXEN","paths":[[8,9,14,10,5]]}]}$board$::jsonb),
(30,$board${"theme":"Reindeer names and harness","difficulty":"Medium","grid":"CLRMUTEOPINCRADS","answers":[{"w":"ANTLER","paths":[[13,10,5,1,6,2]]},{"w":"COMET","paths":[[11,7,3,6,5]]},{"w":"CUPID","paths":[[0,4,8,9,14]]},{"w":"DANCER","paths":[[14,13,10,11,6,2]]},{"w":"PRANCER","paths":[[8,12,13,10,11,6,2]]},{"w":"REINS","paths":[[2,6,9,10,15]]}]}$board$::jsonb),
(31,$board${"theme":"Christmas crafts","difficulty":"Medium","grid":"WBTLOSEFSPADCRTS","answers":[{"w":"BEADS","paths":[[1,6,10,11,15]]},{"w":"BOWS","paths":[[1,4,0,5]]},{"w":"CRAFTS","paths":[[12,13,10,7,2,5]]},{"w":"FELT","paths":[[7,6,3,2]]},{"w":"PASTE","paths":[[9,10,5,2,6]]},{"w":"STARS","paths":[[15,14,10,13,8]]}]}$board$::jsonb),
(32,$board${"theme":"Christmas crafts","difficulty":"Medium","grid":"NILSSLTEEFABCRSD","answers":[{"w":"BEADS","paths":[[11,7,10,15,14]]},{"w":"BELLS","paths":[[11,7,2,5,4]]},{"w":"CRAFTS","paths":[[12,13,10,9,6,3]]},{"w":"FELT","paths":[[9,8,5,6]]},{"w":"STARS","paths":[[3,6,10,13,14]]},{"w":"TINSEL","paths":[[6,1,0,4,8,5]]}]}$board$::jsonb),
(33,$board${"theme":"The Nativity","difficulty":"Medium","grid":"GATSIMRCERYIHODB","answers":[{"w":"CRIB","paths":[[7,6,11,15]]},{"w":"HEROD","paths":[[12,8,9,13,14]]},{"w":"MAGI","paths":[[5,1,0,4]]},{"w":"MARY","paths":[[5,1,6,10]]},{"w":"MYRRH","paths":[[5,10,6,9,12]]},{"w":"STAR","paths":[[3,2,1,6]]}]}$board$::jsonb),
(34,$board${"theme":"The Nativity","difficulty":"Medium","grid":"HSTMECAHMERIPYRB","answers":[{"w":"CRIB","paths":[[5,10,11,15]]},{"w":"MARY","paths":[[3,6,10,13]]},{"w":"MYRRH","paths":[[8,13,14,10,7]]},{"w":"PEACE","paths":[[12,9,6,5,4]]},{"w":"SHEEP","paths":[[1,0,4,9,12]]},{"w":"STAR","paths":[[1,2,6,10]]}]}$board$::jsonb);
update elf_arcade_private.games set validator='word-salad-v1',ranked_enabled=false,min_ms=12000,reason='Free play while ranked Word Salad is integrated.' where id='word-salad';
create function elf_arcade_private.salad_new() returns jsonb language plpgsql volatile set search_path='' as $$
declare b jsonb;g text[]:=array_fill(''::text,array[16]);map int[]:=array_fill(0,array[16]);out_words jsonb:='[]';out_paths jsonb;word jsonb;p jsonb;arr jsonb;i int;x int;y int;j int;z int;fx boolean:=random()<.5;fy boolean:=random()<.5;swap boolean:=random()<.5;
begin
 select board into b from elf_arcade_private.salad_templates order by random() limit 1;
 for i in 0..15 loop
 x:=i%4;y:=i/4;if swap then z:=x;x:=y;y:=z;end if;if fx then x:=3-x;end if;if fy then y:=3-y;end if;j:=y*4+x;map[i+1]:=j;g[j+1]:=substr(b->>'grid',i+1,1);end loop;
 for word in select value from jsonb_array_elements(b->'answers') order by random() loop
 out_paths:='[]';for p in select value from jsonb_array_elements(word->'paths') loop
 select jsonb_agg(map[(value::text)::int+1] order by ord) into arr from jsonb_array_elements(p) with ordinality q(value,ord);out_paths:=out_paths||jsonb_build_array(arr);end loop;
 out_words:=out_words||jsonb_build_array(jsonb_build_object('w',word->>'w','paths',out_paths));end loop;
 return jsonb_build_object('phase','battle','theme',b->>'theme','grid',array_to_string(g,''),'answers',out_words,'found','[]'::jsonb,'mistakes',0,'notice','');
end $$;
create function elf_arcade_private.salad_public(s jsonb) returns jsonb language sql immutable set search_path='' as $$
 with words as(select (ord-1)::int i,value a from jsonb_array_elements(s->'answers') with ordinality q(value,ord)),
 remaining as(select * from words where not s->'found' @> jsonb_build_array(i)),
 needed as(select distinct (cell.value::text)::int i from remaining cross join lateral jsonb_array_elements(a->'paths') p cross join lateral jsonb_array_elements(p.value) cell)
 select jsonb_build_object('phase',s->>'phase','theme',s->>'theme','grid',s->>'grid',
 'lengths',(select jsonb_agg(length(a->>'w') order by i) from words),
 'found',coalesce((select jsonb_agg(jsonb_build_object('index',i,'word',a->>'w') order by i) from words where s->'found' @> jsonb_build_array(i)),'[]'::jsonb),
 'cleared',coalesce((select jsonb_agg(j order by j) from generate_series(0,15) j where not exists(select 1 from needed where needed.i=j)),'[]'::jsonb),
 'mistakes',s->'mistakes','notice',s->>'notice')
$$;
create function elf_arcade_private.salad_step(s jsonb,a jsonb) returns jsonb language plpgsql immutable set search_path='' as $$
declare path jsonb:=a->'path';v jsonb;idx int;prev int:=-1;seen int[]:='{}';n int;word text;found_words jsonb:=s->'found';
begin
 if s->>'phase'<>'battle' or jsonb_typeof(path) is distinct from 'array' then raise exception 'Invalid word path';end if;
 if jsonb_array_length(path) not between 4 and 16 then raise exception 'Trace at least four adjacent letters';end if;
 for v in select value from jsonb_array_elements(path) loop
  if not elf_arcade_private.valid_int(v,0,15) then raise exception 'Invalid letter square';end if;
  n:=v::text::int;if n=any(seen) or (prev>=0 and (abs(n/4-prev/4)>1 or abs(n%4-prev%4)>1)) then raise exception 'Letters must form an adjacent path without repeats';end if;
  seen:=array_append(seen,n);prev:=n;
 end loop;
 select (ord-1)::int,value->>'w' into idx,word from jsonb_array_elements(s->'answers') with ordinality q(value,ord)
 where not (found_words @> jsonb_build_array((ord-1)::int)) and exists(select 1 from jsonb_array_elements(q.value->'paths') p where p.value=path) limit 1;
 if found then found_words:=found_words||to_jsonb(idx);
  return s||jsonb_build_object('found',found_words,'notice',word||' — found!','phase',case when jsonb_array_length(found_words)=6 then 'done' else 'battle' end);
 end if;
 n:=(s->>'mistakes')::int+1;
 return s||jsonb_build_object('mistakes',n,'notice','Not one of the remaining theme words.','phase',case when n>=100 then 'lost' else 'battle' end);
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
 if r.validator in ('fleet-v1','word-tiles-v1','word-salad-v1') then raise exception 'Use authoritative game actions';end if;
 elapsed:=floor(extract(epoch from (ts-r.started_at))*1000)::int;
 if not found or not elf_admin_private.elfington_ammo_enabled() then raise exception 'Ranked game unavailable';end if;
 if elapsed<g.min_ms or not elf_arcade_private.validate(r.validator,r.challenge,p_trace) then
  update elf_arcade_private.attempts set failures=failures+1,status=case when failures>=7 then 'invalid' else 'active' end where id=r.id returning * into r;
  return jsonb_build_object('attempt_id',r.id,'status','invalid_trace','retryable',r.status='active','reason','Invalid or incomplete play trace.');
 end if;
 r:=elf_arcade_private.complete_ranked(r,elapsed,p_trace,ts,true);
 return elf_arcade_private.finish_receipt(r);
end $$;
create or replace function elf_arcade_private.action_result(r elf_arcade_private.attempts,ack int default null) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare st elf_arcade_private.action_state;pub jsonb;begin
 select * into st from elf_arcade_private.action_state where attempt_id=r.id;
 if found then
  pub:=case r.validator when 'fleet-v1' then elf_arcade_private.fleet_public(st.secret) when 'word-tiles-v1' then elf_arcade_private.word_public(st.secret) when 'word-salad-v1' then elf_arcade_private.salad_public(st.secret) else null end;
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
 if r.validator not in ('fleet-v1','word-tiles-v1','word-salad-v1') then raise exception 'This game uses a completion trace';end if;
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
 elsif r.validator='word-tiles-v1' and v_next->>'phase'='done' then
  sc:=(v_next->>'score')::int;
  r:=elf_arcade_private.complete_ranked(r,sc,jsonb_build_object('actions',st.seq,'validator',r.validator),ts,sc>=25 and (v_next->>'plays')::int>=3);
 end if;
 return elf_arcade_private.action_result(r,st.seq);
end $$;
revoke all on all functions in schema elf_arcade_private from public,anon,authenticated,service_role;
commit;
