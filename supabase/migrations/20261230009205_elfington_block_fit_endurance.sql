-- Continuous, version-pinned Block Fit. Existing table attempts/receipts untouched.
begin;
create table elf_arcade_private.blocks_endurance_receipts(
 attempt_id uuid not null references elf_arcade_private.attempts(id) on delete cascade,
 request_id uuid not null,seq integer not null check(seq>=1),
 action_hash bytea not null check(octet_length(action_hash)=32),
 primary key(attempt_id,request_id),unique(attempt_id,seq)
);
alter table elf_arcade_private.blocks_endurance_receipts enable row level security;
revoke all on elf_arcade_private.blocks_endurance_receipts from public,anon,authenticated,service_role;
alter table elf_arcade_private.action_state drop constraint action_state_seq_check;
alter table elf_arcade_private.action_state add constraint action_state_seq_check
 check(seq>=0 and (seq<=110 or coalesce(secret->>'rules'='letter-endurance-v2',false)
 or (secret ? 'salad_probe_count' and seq<=230) or coalesce(secret->>'rules'='block-fit-endurance-v2',false)));
create function elf_arcade_private.blocks_v2_tray(p_seed text,p_index int) returns jsonb language plpgsql immutable set search_path='' as $$
declare shapes jsonb:='[[[0,0]],[[0,0],[1,0]],[[0,0],[0,1]],[[0,0],[1,0],[2,0]],[[0,0],[0,1],[0,2]],[[0,0],[1,0],[0,1]],[[0,0],[1,0],[1,1]],[[0,0],[0,1],[1,1]],[[1,0],[0,1],[1,1]],[[0,0],[1,0],[0,1],[1,1]],[[0,0],[1,0],[2,0],[3,0]],[[0,0],[0,1],[0,2],[0,3]],[[0,0],[1,0],[2,0],[1,1]],[[1,0],[0,1],[1,1],[2,1]],[[0,0],[1,0],[1,1],[2,1]],[[1,0],[2,0],[0,1],[1,1]],[[0,0],[0,1],[0,2],[1,2]],[[1,0],[1,1],[0,2],[1,2]],[[0,0],[1,0],[2,0],[0,1],[0,2]],[[0,0],[1,0],[2,0],[2,1],[2,2]],[[1,0],[0,1],[1,1],[2,1],[1,2]],[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1]],[[0,0],[1,0],[2,0],[3,0],[4,0]],[[0,0],[0,1],[0,2],[0,3],[0,4]],[[0,0],[1,0],[0,1],[1,1],[0,2],[1,2]],[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1],[0,2],[1,2],[2,2]],[[0,0],[1,0],[2,0],[1,1],[1,2]],[[0,0],[0,1],[1,1],[2,1],[2,2]],[[0,0],[1,0],[2,0],[2,1],[1,2],[2,2]]]'; colors text[]:=array['red','green','yellow','blue']; out jsonb:='[]'; i int; stage int:=least(6,1+p_index/5); lo int; hi int; sh int;
begin
 for i in 1..3 loop
 -- First slot remains a flexible piece. Other slots widen the shape bank every 15 successful placements.
 lo:=case when i=1 then 0 else least(14,(stage-1)*2) end;
 hi:=case when i=1 then least(12,6+stage) else least(jsonb_array_length(shapes),12+(stage-1)*4) end;
 sh:=lo+elf_arcade_private.fair_number(p_seed,'block-v2:'||p_index||':'||i||':shape',hi-lo);
 out:=out||jsonb_build_array(jsonb_build_object('cells',shapes->sh,'color',colors[1+elf_arcade_private.fair_number(p_seed,'block-v2:'||p_index||':'||i||':color',4)],'used',false));
 end loop;
 return out;
end $$;
create function elf_arcade_private.blocks_v2_new(p_seed text) returns jsonb language sql volatile set search_path='' as $$
 select (elf_arcade_private.blocks_new()-'max_placements')||jsonb_build_object('version',2,'rules','block-fit-endurance-v2','fair_draw_seed',p_seed,'tray',elf_arcade_private.blocks_v2_tray(p_seed,0),'stage',1,'lines',0)
$$;
create function elf_arcade_private.blocks_v2_step(s jsonb,a jsonb) returns jsonb language plpgsql volatile set search_path='' as $$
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
  sc:=sc+lines*300+greatest(0,lines-1)*80+case when coalesce((s->>'lines')::int,0)=0 then 600 else 0 end;
 end if;
 if not exists(select 1 from jsonb_array_elements(tray) q where not (q.value->>'used')::boolean) then tray:=elf_arcade_private.blocks_v2_tray(s->>'fair_draw_seed',moves/3);end if;
 return s||jsonb_build_object('board',b,'tray',tray,'score',sc,'placements',moves,'stage',least(6,1+moves/15),'lines',coalesce((s->>'lines')::int,0)+lines,'notice',case when lines>0 then lines||' line'||case when lines=1 then '' else 's' end||' cleared!' else '' end,
 'phase',case when not elf_arcade_private.blocks_any_fit(b,tray) then 'done' else 'battle' end);
end $$;

do $patch$
declare p record;src text;target regprocedure;occ int;
begin
 for p in select * from (values
 ('elf_arcade_private.score_policy(text,text)',1,$o$('festive-blocks','festive-blocks-v1','native',2500,0,0),$o$,$n$('festive-blocks','festive-blocks-v1','native',2500,0,0),
 ('festive-blocks','block-fit-endurance-v2','native',1000,0,0),$n$),
 ('elf_arcade_private.indexed_game(text)',1,$o$v<>'letter-sort-v1'$o$,$n$v<>'letter-sort-v1' and v<>'block-fit-endurance-v2'$n$),
 ('elf_arcade_private.ranked_week_challenge(text,text,timestamp with time zone)',1,$o$elsif p_validator='festive-blocks-v1' then secret:=elf_arcade_private.blocks_new();challenge:=jsonb_build_object('version',1)||secret;$o$,$n$elsif p_validator='block-fit-endurance-v2' then secret:=elf_arcade_private.blocks_v2_new(gen_random_uuid()::text);challenge:=secret-'fair_draw_seed';
 elsif p_validator='festive-blocks-v1' then secret:=elf_arcade_private.blocks_new();challenge:=jsonb_build_object('version',1)||secret;$n$),
 ('elf_arcade_private.ranked_week_challenge(text,text,timestamp with time zone)',1,$o$if s is not null then s:=s||jsonb_build_object('fair_draw_seed',gen_random_uuid()::text);end if;$o$,$n$if s is not null and p_validator<>'block-fit-endurance-v2' then s:=s||jsonb_build_object('fair_draw_seed',gen_random_uuid()::text);end if;$n$),
 ('elf_arcade_private.action_result(elf_arcade_private.attempts,integer)',1,$o$when 'festive-blocks-v1' then st.secret-'fair_draw_seed'$o$,$n$when 'block-fit-endurance-v2' then st.secret-'fair_draw_seed' when 'festive-blocks-v1' then st.secret-'fair_draw_seed'$n$),
 ('public.elf_arcade_action(uuid,uuid,jsonb)',1,$o$'festive-blocks-v1','letter-sort-v1'$o$,$n$'festive-blocks-v1','block-fit-endurance-v2','letter-sort-v1'$n$),
 ('public.elf_arcade_finish(uuid,jsonb)',1,$o$'festive-blocks-v1','letter-sort-v1'$o$,$n$'festive-blocks-v1','block-fit-endurance-v2','letter-sort-v1'$n$),
 ('elf_arcade_private.pause_view(elf_arcade_private.attempts,timestamp with time zone,boolean)',1,$o$'festive-blocks-v1','letter-sort-v1'$o$,$n$'festive-blocks-v1','block-fit-endurance-v2','letter-sort-v1'$n$),
 ('public.elf_arcade_action(uuid,uuid,jsonb)',1,$o$and validator=r.validator;$o$,$n$and (validator=r.validator or (id='festive-blocks' and validator='block-fit-endurance-v2' and r.validator='festive-blocks-v1'));$n$),
 ('public.elf_arcade_action(uuid,uuid,jsonb)',1,$o$select * into prev from elf_arcade_private.action_receipts where attempt_id=r.id and request_id=p_request_id;$o$,$n$if r.validator='block-fit-endurance-v2' then select * into prev from elf_arcade_private.blocks_endurance_receipts where attempt_id=r.id and request_id=p_request_id; else select * into prev from elf_arcade_private.action_receipts where attempt_id=r.id and request_id=p_request_id; end if;$n$),
 ('public.elf_arcade_action(uuid,uuid,jsonb)',1,$o$insert into elf_arcade_private.action_receipts values(r.id,p_request_id,st.seq,h);$o$,$n$if r.validator='block-fit-endurance-v2' then insert into elf_arcade_private.blocks_endurance_receipts values(r.id,p_request_id,st.seq,h); else insert into elf_arcade_private.action_receipts values(r.id,p_request_id,st.seq,h); end if;$n$),
 ('public.elf_arcade_action(uuid,uuid,jsonb)',1,$o$elsif st.seq>=110 and not elf_arcade_private.letter_is_endurance(r)$o$,$n$elsif st.seq>=110 and r.validator<>'block-fit-endurance-v2' and not elf_arcade_private.letter_is_endurance(r)$n$),
 ('public.elf_arcade_action(uuid,uuid,jsonb)',1,$o$elsif r.validator='festive-blocks-v1' then
  if k is distinct from 'place'$o$,$n$elsif r.validator in ('festive-blocks-v1','block-fit-endurance-v2') then
  if k is distinct from 'place'$n$),
 ('public.elf_arcade_action(uuid,uuid,jsonb)',1,$o$v_next:=elf_arcade_private.blocks_step(st.secret,p_action);$o$,$n$v_next:=case when r.validator='block-fit-endurance-v2' then elf_arcade_private.blocks_v2_step(st.secret,p_action) else elf_arcade_private.blocks_step(st.secret,p_action) end;$n$),
 ('public.elf_arcade_action(uuid,uuid,jsonb)',1,$o$r.validator='festive-blocks-v1' and k='place'$o$,$n$r.validator in ('festive-blocks-v1','block-fit-endurance-v2') and k='place'$n$),
 ('public.elf_arcade_action(uuid,uuid,jsonb)',1,$o$r.validator='festive-blocks-v1' and v_next->>'phase'='done'$o$,$n$r.validator in ('festive-blocks-v1','block-fit-endurance-v2') and v_next->>'phase'='done'$n$),
 ('public.elf_arcade_level_leaderboard(text,integer,bigint)',1,$o$and (g.id<>'word-salad'$o$,$n$and (g.id<>'festive-blocks' or r.validator=g.validator) and (g.id<>'word-salad'$n$),
 ('elf_arcade_private.finish_receipt(elf_arcade_private.attempts)',2,$o$and (r.game_id<>'word-salad'$o$,$n$and (r.game_id<>'festive-blocks' or t.validator=r.validator) and (r.game_id<>'word-salad'$n$)
 ) as x(sig,n,old_text,new_text)
 loop target:=to_regprocedure(p.sig);if target is null then raise exception 'Block Fit prerequisite missing %',p.sig;end if;src:=pg_get_functiondef(target);
 -- Word Tiles 09200 may already have broadened this exact validator predicate.
 -- Retain both historical-validator exceptions when migrations run chronologically.
 if p.sig='public.elf_arcade_action(uuid,uuid,jsonb)' and p.old_text='and validator=r.validator;' and position($a$and (validator=r.validator or (id='word-tiles' and validator='word-tiles-ai-v2' and r.validator='word-tiles-v1'));$a$ in src)>0 then
  p.old_text:=$a$and (validator=r.validator or (id='word-tiles' and validator='word-tiles-ai-v2' and r.validator='word-tiles-v1'));$a$;
  p.new_text:=$a$and (validator=r.validator or (id='word-tiles' and validator='word-tiles-ai-v2' and r.validator='word-tiles-v1') or (id='festive-blocks' and validator='block-fit-endurance-v2' and r.validator='festive-blocks-v1'));$a$;
 end if;
 occ:=(length(src)-length(replace(src,p.old_text,'')))/length(p.old_text);if occ<>p.n then raise exception 'Block Fit migration incompatible % expected % found %',p.sig,p.n,occ;end if;execute replace(src,p.old_text,p.new_text);end loop;
end $patch$;
update elf_arcade_private.games set validator='block-fit-endurance-v2' where id='festive-blocks' and validator='festive-blocks-v1';
revoke all on all functions in schema elf_arcade_private from public,anon,authenticated,service_role;
commit;
