-- FourFold cabinet: private deterministic, non-repeating, progressively harder boards.
-- Old attempts retain their exact fixed-level version, scoring, receipts and checkpoints.
begin;
create table elf_arcade_private.fourfold_endurance_receipts(
 attempt_id uuid not null references elf_arcade_private.attempts(id) on delete cascade,
 request_id uuid not null,seq integer not null check(seq>=1),action_hash bytea not null check(octet_length(action_hash)=32),
 primary key(attempt_id,request_id),unique(attempt_id,seq));
alter table elf_arcade_private.fourfold_endurance_receipts enable row level security;
revoke all on elf_arcade_private.fourfold_endurance_receipts from public,anon,authenticated,service_role;
alter table elf_arcade_private.action_state drop constraint action_state_seq_check;
alter table elf_arcade_private.action_state add constraint action_state_seq_check
 check(seq>=0 and (seq<=110 or coalesce(secret->>'rules' in ('letter-endurance-v2','fourfold-endurance-v2'),false) or (secret ? 'salad_probe_count' and seq<=230)));
create function elf_arcade_private.fourfold_is_endurance(r elf_arcade_private.attempts) returns boolean language sql immutable set search_path='' as $$
 select coalesce(r.validator='fourfold-v1' and r.challenge->>'rules'='fourfold-endurance-v2',false)
$$;
create function elf_arcade_private.fourfold_endurance_board(seed text,b int,m int,bank int,seen jsonb,ts timestamptz) returns jsonb language plpgsql immutable set search_path='' as $$
declare pool text[];pools text[];used text[];chosen text[];g elf_arcade_private.fourfold_groups;groups jsonb;tiles jsonb;groups_out jsonb;w jsonb;i int;trial int;fp text;seal int;sealed_word text;shift int;level int:=least(5,b);lo int;hi int;alphabet text:='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
begin
 if b<1 or m<0 or m>3 then raise exception 'Invalid FourFold progression';end if;
 -- A single curated domain per slot. Compound/spelling overlaps are checked against every authored group.
 pools:=case level when 1 then array['food','animals','objects','general']
 when 2 then array['food','objects','knowledge','spelling']
 when 3 then array['general','compound','meaning','knowledge']
 when 4 then array['phrase','compound','spelling','knowledge']
 else array['phrase','compound','meaning','spelling'] end;
 lo:=case level when 1 then 3 when 2 then 4 when 3 then 5 when 4 then 6 else 7 end;
 hi:=case level when 1 then 5 when 2 then 7 when 3 then 8 when 4 then 9 else 10 end;
 for trial in 1..256 loop
  used:='{}';chosen:='{}';groups:='[]';
  for i in 1..4 loop
   pool:=case pools[i]
    when 'food' then string_to_array('g011,g012,g013,g014,g015,g016,g075,g076,g078',',')
    when 'animals' then string_to_array('g054,g055,g056,g057,g058,g059,g061,g062,g084,g085',',')
    when 'objects' then string_to_array('g020,g021,g022,g026,g029,g031,g033,g034,g035,g036,g037,g038,g042,g043,g044,g063,g073,g074,g080,g081,g082,g083,g089,g092,g096',',')
    when 'general' then string_to_array('g001,g002,g004,g007,g008,g045,g046,g047,g048,g049,g050,g051,g052,g053,g064,g065,g066,g067,g069,g070,g071,g072,g094',',')
    when 'knowledge' then string_to_array('g223,g224,g225,g226,g227,g238,g239,g240,g243,g244,g245,g246,g247,g248,g249,g250,g251,g252,g253,g254,g255,g256,g257,g258,g259,g260,g261,g262,g263,g264',',')
    when 'compound' then string_to_array('g156,g157,g158,g159,g160,g161,g162,g163,g165,g167,g168,g169,g172,g173,g174,g175,g176,g177,g178,g179,g180,g181,g182,g184,g185,g186,g187,g188,g189,g190,g191,g192',',')
    when 'phrase' then string_to_array('g114,g115,g116,g117,g118,g119,g120,g121,g122,g123,g124,g125,g126,g127,g128,g129,g130,g131',',')
    when 'spelling' then string_to_array('g132,g133,g134,g135,g136,g137,g138,g139,g140,g141,g143,g144,g145,g146,g147,g148,g149,g150,g151,g152,g153,g154,g155',',')
    when 'meaning' then string_to_array('g193,g194,g195,g196,g197,g198,g199,g200,g201,g202,g203,g204,g205,g206,g207,g208,g209,g210,g211,g212,g213,g214,g215,g217,g218,g219,g220,g221,g222',',') end;
   select * into g from elf_arcade_private.fourfold_groups f where f.id=any(pool) and not f.id=any(chosen)
    and not exists(select 1 from jsonb_array_elements_text(f.words) v where v=any(used))
    and not exists(select 1 from jsonb_array_elements(groups) q where q->>'name'=f.name)
    order by elf_arcade_private.fair_number(seed,'board:'||b||':trial:'||trial||':slot:'||i||':group:'||f.id,2147483647),f.id limit 1;
   if not found then exit;end if;
   chosen:=array_append(chosen,g.id);groups:=groups||jsonb_build_array(jsonb_build_object('name',g.name,'words',g.words));used:=used||array(select jsonb_array_elements_text(g.words));
  end loop;
  if cardinality(used)<>16 then continue;end if;
  if exists(select 1 from elf_arcade_private.fourfold_groups f where not f.id=any(chosen) and f.words <@ to_jsonb(used)) then continue;end if;
  select string_agg(x,',' order by x) into fp from unnest(chosen) x;
  if seen @> jsonb_build_array(fp) or not exists(select 1 from unnest(used) x where x~'^[A-Z]+$' and length(x) between lo and hi) then continue;end if;
  exit;
 end loop;
 if cardinality(used)<>16 or fp is null or seen @> jsonb_build_array(fp) or exists(select 1 from elf_arcade_private.fourfold_groups f where not f.id=any(chosen) and f.words <@ to_jsonb(used)) then raise exception 'FourFold board generation failed';end if;
 select jsonb_agg(jsonb_build_object('id',(ord-1)::int,'word',word) order by ord) into tiles from(select x word,row_number() over(order by elf_arcade_private.fair_number(seed,'board:'||b||':tile:'||x,2147483647),x) ord from unnest(used) x) q;
 groups_out:='[]';
 for w in select value from jsonb_array_elements(groups) loop
  groups_out:=groups_out||jsonb_build_array(w||jsonb_build_object('tiles',(select jsonb_agg(value->'id' order by (value->>'id')::int) from jsonb_array_elements(tiles) t where w->'words' @> jsonb_build_array(value->>'word'))));
 end loop;
 select (value->>'id')::int,value->>'word' into seal,sealed_word from jsonb_array_elements(tiles) where value->>'word'~'^[A-Z]+$' and length(value->>'word') between lo and hi order by elf_arcade_private.fair_number(seed,'board:'||b||':seal:'||(value->>'id'),2147483647) limit 1;
 if seal is null then raise exception 'No suitable cipher word';end if;
 shift:=case level when 1 then 1+elf_arcade_private.fair_number(seed,'shift:'||b,3) when 2 then 4+elf_arcade_private.fair_number(seed,'shift:'||b,5) when 3 then 9+elf_arcade_private.fair_number(seed,'shift:'||b,4) when 4 then 13+elf_arcade_private.fair_number(seed,'shift:'||b,7) else 20+elf_arcade_private.fair_number(seed,'shift:'||b,6) end;
 return jsonb_build_object('rules','fourfold-endurance-v2','phase','battle','groups',groups_out,'tiles',tiles,'sealed_id',seal,'code',translate(sealed_word,alphabet,substr(alphabet,shift+1)||substr(alphabet,1,shift)),'shift',shift,'unlocked',false,'solved','[]'::jsonb,'wrong','[]'::jsonb,'mistakes',m,'seal_errors',0,'notice','','seed',seed,'board',b,'banked',bank,'clears',b-1,'board_start_strikes',m,'seen',seen||jsonb_build_array(fp),'board_started_at',ts);
end $$;
create function elf_arcade_private.fourfold_endurance_public(s jsonb) returns jsonb language sql immutable set search_path='' as $$
 select elf_arcade_private.fourfold_public(s)||jsonb_build_object('rules',s->'rules','board',s->'board','banked',s->'banked','clears',s->'clears','board_points',coalesce(s->'board_points','0'::jsonb),'revealed','[]'::jsonb)
$$;
create function elf_arcade_private.fourfold_endurance_step(s jsonb,a jsonb,ts timestamptz) returns jsonb language plpgsql immutable set search_path='' as $$
declare n jsonb;points int;b int:=(s->>'board')::int;k text:=a->>'type';
begin
 if s->>'phase'='boundary' then
  if k='cashout' then return s||jsonb_build_object('phase','done','terminal','cashout');end if;
  if k='continue' then return elf_arcade_private.fourfold_endurance_board(s->>'seed',b+1,(s->>'mistakes')::int,(s->>'banked')::int,s->'seen',ts);end if;
  raise exception 'Choose Continue or Cash Out';
 end if;
 if k in ('continue','cashout') then raise exception 'Complete the board first';end if;
 n:=elf_arcade_private.fourfold_step(s,a);
 if n->>'phase'='done' and jsonb_array_length(n->'solved')=4 then
  -- Existing anti-automation confirmation floor; no game timer or speed penalty.
  if ts-(s->>'board_started_at')::timestamptz<interval '12 seconds' then raise exception 'Wait a few seconds, then retry your final group to confirm the score.';end if;
  points:=greatest(10,round((array[17,23,29,32,35])[least(b,5)]/(1+.05*((n->>'mistakes')::int-(s->>'board_start_strikes')::int+(n->>'seal_errors')::int)))::int);
  return n||jsonb_build_object('phase','boundary','board_points',points,'banked',(s->>'banked')::int+points,'clears',b,'notice','Board complete!');
 elsif n->>'phase'='done' and (n->>'mistakes')::int>=4 then return n||jsonb_build_object('terminal','strikes');
 elsif n->>'phase'='done' then return n||jsonb_build_object('phase','battle','seal_errors',100);end if;
 return n;
end $$;
create function elf_arcade_private.fourfold_endurance_policy() returns jsonb language sql immutable set search_path='' as $$
 select elf_arcade_private.common_score_policy('fourfold','fourfold-v1')||jsonb_build_object('rules','fourfold-endurance-v2','points_description','Complete boards to bank points. Four wrong groups end the run.','raw_score_step',10,'score_step',10)
$$;
-- Modify only exact audited anchors, retaining concurrent unrelated cabinets.
do $patch$ declare d text:=pg_get_functiondef('elf_arcade_private.indexed_game(text)'::regprocedure);begin
 if (length(d)-length(replace(d,$old$and v<>'letter-sort-v1'$old$,'')))/length($old$and v<>'letter-sort-v1'$old$)<>1 then raise exception 'FourFold patch anchor missing: indexed_game';end if;
 execute replace(d,$old$and v<>'letter-sort-v1'$old$,$new$and v<>'letter-sort-v1' and v<>'fourfold-v1'$new$);end $patch$;
do $patch$ declare d text:=pg_get_functiondef('elf_arcade_private.fixed_level_challenge(uuid,text,text,timestamptz,bigint)'::regprocedure);begin
 if (length(d)-length(replace(d,$old$ if not elf_arcade_private.indexed_game(p_validator) then$old$,'')))/length($old$ if not elf_arcade_private.indexed_game(p_validator) then$old$)<>1 then raise exception 'FourFold patch anchor missing: fixed_level_challenge';end if;
 execute replace(d,$old$ if not elf_arcade_private.indexed_game(p_validator) then$old$,$new$ if p_validator='fourfold-v1' then
 if p_level is not null then raise exception 'This cabinet has no selectable levels';end if;
 s:=elf_arcade_private.fourfold_endurance_board(gen_random_uuid()::text,1,0,0,'[]'::jsonb,p_ts);
 c:=elf_arcade_private.fourfold_endurance_public(s)||jsonb_build_object('version','fourfold-endurance-v2','ranked_policy','matched-week-v1','ranked_week',elf_arcade_private.uk_week(p_ts)::text);
 return query select c,s;return;
 end if;
 if not elf_arcade_private.indexed_game(p_validator) then$new$);end $patch$;
do $patch$ declare d text:=pg_get_functiondef('elf_arcade_private.action_result(elf_arcade_private.attempts,integer)'::regprocedure);begin
 if (length(d)-length(replace(d,$old$when 'fourfold-v1' then case when$old$,'')))/length($old$when 'fourfold-v1' then case when$old$)<>1 then raise exception 'FourFold patch anchor missing: action_result';end if;
 execute replace(d,$old$when 'fourfold-v1' then case when$old$,$new$when 'fourfold-v1' then case when elf_arcade_private.fourfold_is_endurance(r) then elf_arcade_private.fourfold_endurance_public(st.secret) when$new$);end $patch$;
do $patch$ declare d text:=pg_get_functiondef('elf_arcade_private.current_arcade_catalog_policy(text,text)'::regprocedure);begin
 if (length(d)-length(replace(d,$old$select (case when $old$,'')))/length($old$select (case when $old$)<>1 then raise exception 'FourFold patch anchor missing: current_arcade_catalog_policy';end if;
 execute replace(d,$old$select (case when $old$,$new$select (case when p_game='fourfold' and p_validator='fourfold-v1' then elf_arcade_private.fourfold_endurance_policy() when $new$);end $patch$;
do $patch$ declare d text:=pg_get_functiondef('elf_arcade_private.reward_descriptor(elf_arcade_private.attempts)'::regprocedure);begin
 if (length(d)-length(replace(d,$old$select case when r.validator='word-salad-v1'$old$,'')))/length($old$select case when r.validator='word-salad-v1'$old$)<>1 then raise exception 'FourFold patch anchor missing: reward_descriptor';end if;
 execute replace(d,$old$select case when r.validator='word-salad-v1'$old$,$new$select case when elf_arcade_private.fourfold_is_endurance(r) then elf_arcade_private.fourfold_endurance_policy()||jsonb_build_object('ranked_week',r.challenge->>'ranked_week') when r.validator='word-salad-v1'$new$);end $patch$;
do $patch$ declare d text:=pg_get_functiondef('elf_arcade_private.fair_puzzle_points(elf_arcade_private.attempts,jsonb,integer,boolean)'::regprocedure);begin
 if (length(d)-length(replace(d,$old$begin
 if r.validator$old$,'')))/length($old$begin
 if r.validator$old$)<>1 then raise exception 'FourFold patch anchor missing: fair_puzzle_points';end if;
 execute replace(d,$old$begin
 if r.validator$old$,$new$begin
 if elf_arcade_private.fourfold_is_endurance(r) then return case when eligible and p_score>=0 then p_score else 0 end;end if;
 if r.validator$new$);end $patch$;
do $patch$ declare d text:=pg_get_functiondef('public.elf_arcade_action(uuid,uuid,jsonb)'::regprocedure);begin
 if (length(d)-length(replace(d,$old$select * into prev from elf_arcade_private.letter_endurance_receipts where attempt_id=r.id and request_id=p_request_id;$old$,'')))/length($old$select * into prev from elf_arcade_private.letter_endurance_receipts where attempt_id=r.id and request_id=p_request_id;$old$)<>1 then raise exception 'FourFold patch anchor missing: elf_arcade_action';end if;
 execute replace(d,$old$select * into prev from elf_arcade_private.letter_endurance_receipts where attempt_id=r.id and request_id=p_request_id;$old$,$new$select * into prev from elf_arcade_private.letter_endurance_receipts where attempt_id=r.id and request_id=p_request_id;
 elsif elf_arcade_private.fourfold_is_endurance(r) then select * into prev from elf_arcade_private.fourfold_endurance_receipts where attempt_id=r.id and request_id=p_request_id;$new$);end $patch$;
do $patch$ declare d text:=pg_get_functiondef('public.elf_arcade_action(uuid,uuid,jsonb)'::regprocedure);begin
 if (length(d)-length(replace(d,$old$elsif st.seq>=110 and not elf_arcade_private.letter_is_endurance(r)$old$,'')))/length($old$elsif st.seq>=110 and not elf_arcade_private.letter_is_endurance(r)$old$)<>1 then raise exception 'FourFold patch anchor missing: elf_arcade_action';end if;
 execute replace(d,$old$elsif st.seq>=110 and not elf_arcade_private.letter_is_endurance(r)$old$,$new$elsif st.seq>=110 and not elf_arcade_private.letter_is_endurance(r) and not elf_arcade_private.fourfold_is_endurance(r)$new$);end $patch$;
do $patch$ declare d text:=pg_get_functiondef('public.elf_arcade_action(uuid,uuid,jsonb)'::regprocedure);begin
 if (length(d)-length(replace(d,$old$if (select count(*) from jsonb_object_keys(p_action))<>2 or not ((k='group' and p_action ? 'tiles') or (k='unlock' and p_action ? 'answer')) then$old$,'')))/length($old$if (select count(*) from jsonb_object_keys(p_action))<>2 or not ((k='group' and p_action ? 'tiles') or (k='unlock' and p_action ? 'answer')) then$old$)<>1 then raise exception 'FourFold patch anchor missing: elf_arcade_action';end if;
 execute replace(d,$old$if (select count(*) from jsonb_object_keys(p_action))<>2 or not ((k='group' and p_action ? 'tiles') or (k='unlock' and p_action ? 'answer')) then$old$,$new$if not (elf_arcade_private.fourfold_is_endurance(r) and k in ('continue','cashout') and (select count(*) from jsonb_object_keys(p_action))=1) and ((select count(*) from jsonb_object_keys(p_action))<>2 or not ((k='group' and p_action ? 'tiles') or (k='unlock' and p_action ? 'answer'))) then$new$);end $patch$;
do $patch$ declare d text:=pg_get_functiondef('public.elf_arcade_action(uuid,uuid,jsonb)'::regprocedure);begin
 if (length(d)-length(replace(d,$old$v_next:=elf_arcade_private.fourfold_step(st.secret,p_action);$old$,'')))/length($old$v_next:=elf_arcade_private.fourfold_step(st.secret,p_action);$old$)<>1 then raise exception 'FourFold patch anchor missing: elf_arcade_action';end if;
 execute replace(d,$old$v_next:=elf_arcade_private.fourfold_step(st.secret,p_action);$old$,$new$v_next:=case when elf_arcade_private.fourfold_is_endurance(r) then elf_arcade_private.fourfold_endurance_step(st.secret,p_action,ts) else elf_arcade_private.fourfold_step(st.secret,p_action) end;$new$);end $patch$;
do $patch$ declare d text:=pg_get_functiondef('public.elf_arcade_action(uuid,uuid,jsonb)'::regprocedure);begin
 if (length(d)-length(replace(d,$old$  else
   insert into elf_arcade_private.action_receipts$old$,'')))/length($old$  else
   insert into elf_arcade_private.action_receipts$old$)<>1 then raise exception 'FourFold patch anchor missing: elf_arcade_action';end if;
 execute replace(d,$old$  else
   insert into elf_arcade_private.action_receipts$old$,$new$  elsif elf_arcade_private.fourfold_is_endurance(r) then
   insert into elf_arcade_private.fourfold_endurance_receipts values(r.id,p_request_id,st.seq,h);
   update elf_arcade_private.attempts set expires_at=greatest(expires_at,ts+interval '2 hours') where id=r.id returning * into r;
  else
   insert into elf_arcade_private.action_receipts$new$);end $patch$;
do $patch$ declare d text:=pg_get_functiondef('public.elf_arcade_action(uuid,uuid,jsonb)'::regprocedure);begin
 if (length(d)-length(replace(d,$old$elsif r.validator='fourfold-v1' and v_next->>'phase'='done' then$old$,'')))/length($old$elsif r.validator='fourfold-v1' and v_next->>'phase'='done' then$old$)<>1 then raise exception 'FourFold patch anchor missing: elf_arcade_action';end if;
 execute replace(d,$old$elsif r.validator='fourfold-v1' and v_next->>'phase'='done' then$old$,$new$elsif elf_arcade_private.fourfold_is_endurance(r) and v_next->>'phase'='done' then
  sc:=(v_next->>'banked')::int;
  r:=elf_arcade_private.complete_ranked(r,sc,jsonb_build_object('actions',st.seq,'validator',r.validator,'cleared_boards',v_next->'clears','terminal',v_next->'terminal'),ts,sc>=10 and (v_next->>'clears')::int>=1);
 elsif r.validator='fourfold-v1' and v_next->>'phase'='done' then$new$);end $patch$;
do $patch$ declare d text:=pg_get_functiondef('public.elf_arcade_action(uuid,uuid,jsonb)'::regprocedure);begin
 if (length(d)-length(replace(d,$old$if r.validator='fourfold-v1' and v_next->>'phase'='done' and jsonb_array_length(v_next->'solved')=4$old$,'')))/length($old$if r.validator='fourfold-v1' and v_next->>'phase'='done' and jsonb_array_length(v_next->'solved')=4$old$)<>1 then raise exception 'FourFold patch anchor missing: elf_arcade_action';end if;
 execute replace(d,$old$if r.validator='fourfold-v1' and v_next->>'phase'='done' and jsonb_array_length(v_next->'solved')=4$old$,$new$if r.validator='fourfold-v1' and not elf_arcade_private.fourfold_is_endurance(r) and v_next->>'phase'='done' and jsonb_array_length(v_next->'solved')=4$new$);end $patch$;
do $patch$ declare d text:=pg_get_functiondef('elf_arcade_private.finish_receipt(elf_arcade_private.attempts)'::regprocedure);begin
 if (length(d)-length(replace(d,$old$and (r.validator<>'letter-sort-v1' or elf_arcade_private.letter_is_endurance(r)=elf_arcade_private.letter_is_endurance(t))$old$,'')))/length($old$and (r.validator<>'letter-sort-v1' or elf_arcade_private.letter_is_endurance(r)=elf_arcade_private.letter_is_endurance(t))$old$)<>2 then raise exception 'FourFold patch anchor missing: finish_receipt';end if;
 execute replace(d,$old$and (r.validator<>'letter-sort-v1' or elf_arcade_private.letter_is_endurance(r)=elf_arcade_private.letter_is_endurance(t))$old$,$new$and (r.validator<>'letter-sort-v1' or elf_arcade_private.letter_is_endurance(r)=elf_arcade_private.letter_is_endurance(t)) and (r.validator<>'fourfold-v1' or elf_arcade_private.fourfold_is_endurance(r)=elf_arcade_private.fourfold_is_endurance(t))$new$);end $patch$;
do $patch$ declare d text:=pg_get_functiondef('elf_arcade_private.finish_receipt(elf_arcade_private.attempts)'::regprocedure);begin
 if (length(d)-length(replace(d,$old$||case when r.validator='snow-campaign-replay-v2' then$old$,'')))/length($old$||case when r.validator='snow-campaign-replay-v2' then$old$)<>1 then raise exception 'FourFold patch anchor missing: finish_receipt';end if;
 execute replace(d,$old$||case when r.validator='snow-campaign-replay-v2' then$old$,$new$||case when elf_arcade_private.fourfold_is_endurance(r) then jsonb_build_object('cleared_boards',r.trace->'cleared_boards','terminal',r.trace->'terminal') else '{}'::jsonb end
 ||case when r.validator='snow-campaign-replay-v2' then$new$);end $patch$;
do $patch$ declare d text:=pg_get_functiondef('public.elf_arcade_level_leaderboard(text,integer,bigint)'::regprocedure);begin
 if (length(d)-length(replace(d,$old$where r.game_id=g.id and r.status='finished' and$old$,'')))/length($old$where r.game_id=g.id and r.status='finished' and$old$)<>1 then raise exception 'FourFold patch anchor missing: elf_arcade_level_leaderboard';end if;
 execute replace(d,$old$where r.game_id=g.id and r.status='finished' and$old$,$new$where r.game_id=g.id and r.status='finished' and (g.id<>'fourfold' or elf_arcade_private.fourfold_is_endurance(r)) and$new$);end $patch$;
revoke execute on function elf_arcade_private.fourfold_endurance_board(text,integer,integer,integer,jsonb,timestamptz),elf_arcade_private.fourfold_endurance_public(jsonb),elf_arcade_private.fourfold_endurance_step(jsonb,jsonb,timestamptz),elf_arcade_private.fourfold_is_endurance(elf_arcade_private.attempts),elf_arcade_private.fourfold_endurance_policy() from public,anon,authenticated,service_role;
commit;
