-- New Mahjong boards have meaningful four-of-a-kind choices. Geometry and
-- the guaranteed original pair-removal solution are unchanged. Old starts,
-- scores, challenge arrays and historical receipts remain pinned.
begin;
alter table elf_arcade_private.attempts add column mahjong_choice_v3 boolean not null default false;
create function elf_arcade_private.pin_mahjong_choice_v3() returns trigger language plpgsql security definer set search_path='' as $$
declare b jsonb;begin
 new.mahjong_choice_v3:=new.game_id='mahjong' and new.validator='mahjong-v1' and new.reward_policy='score-v4';
 if not new.mahjong_choice_v3 then return new;end if;
 -- Three groups of four, twelve normal pairs: every old legal solution
 -- remains legal after merging faces; preserve real tile positions and IDs.
 with f as(select distinct (value->>'face')::int face from jsonb_array_elements(new.challenge->'tiles')),
 n as(select face,row_number() over(order by face) ord from f),
 map as(select face,case when ord<=6 then min(face) over(partition by ((ord-1)/2)) else face end new_face from n)
 select jsonb_agg(value||jsonb_build_object('face',map.new_face) order by (value->>'id')::int) into b from jsonb_array_elements(new.challenge->'tiles') join map on map.face=(value->>'face')::int;
 if jsonb_array_length(b)<>36 then raise exception 'Mahjong layout unavailable';end if;
 new.challenge:=new.challenge||jsonb_build_object('tiles',b,'mahjong_rules','matching-choice-v3');
 return new;
end $$;
create trigger pin_mahjong_choice_v3 before insert on elf_arcade_private.attempts for each row execute function elf_arcade_private.pin_mahjong_choice_v3();
-- Replay legal prefix using exact existing free tile geometry and face match.
-- Never trust a client claim that the board is stuck. Null = not a deadlock.
create function elf_arcade_private.mahjong_deadlock_remaining(c jsonb,t jsonb) returns int language plpgsql immutable set search_path='' as $$
declare b jsonb:=c->'tiles';pair jsonb;i int;j int;f int;g int;remaining int;begin
 if c->>'mahjong_rules' is distinct from 'matching-choice-v3' or jsonb_typeof(b) is distinct from 'array' or jsonb_array_length(b)<>36 or jsonb_typeof(t) is distinct from 'array' or jsonb_array_length(t) not between 1 and 17 then return null;end if;
 for pair in select value from jsonb_array_elements(t) loop
  if jsonb_typeof(pair) is distinct from 'array' then return null;end if;
  if jsonb_array_length(pair)<>2 or not elf_arcade_private.valid_int(pair->0,0,35) or not elf_arcade_private.valid_int(pair->1,0,35) then return null;end if;
  i:=(pair->>0)::int;j:=(pair->>1)::int;
  if i=j or not elf_arcade_private.mahjong_free(b,i) or not elf_arcade_private.mahjong_free(b,j) then return null;end if;
  select (value->>'face')::int into f from jsonb_array_elements(b) where (value->>'id')::int=i;
  select (value->>'face')::int into g from jsonb_array_elements(b) where (value->>'id')::int=j;
  if f is distinct from g then return null;end if;
  select coalesce(jsonb_agg(value),'[]'::jsonb) into b from jsonb_array_elements(b) where (value->>'id')::int not in(i,j);
 end loop;
 remaining:=jsonb_array_length(b);if remaining<=0 then return null;end if;
 if exists(select 1 from jsonb_array_elements(b) x cross join jsonb_array_elements(b) y where (x.value->>'id')::int<(y.value->>'id')::int and x.value->>'face'=y.value->>'face' and elf_arcade_private.mahjong_free(b,(x.value->>'id')::int) and elf_arcade_private.mahjong_free(b,(y.value->>'id')::int)) then return null;end if;
 return remaining;
end $$;
-- Existing finish RPC provides owner/lock/idempotent receipt/clock behavior.
-- Mark the true deadlock as a finished zero-score attempt, not a completion.
-- The full completion path below remains intact, with its guaranteed floor.
do $patch$
declare p record;src text;target regprocedure;occ int;
begin
 for p in select * from (values
 ('public.elf_arcade_finish(uuid,jsonb)',1,$o$if not elf_arcade_private.validate(r.validator,r.challenge,p_trace) then$o$,$n$if r.mahjong_choice_v3 and jsonb_typeof(p_trace)='object' and p_trace->>'terminal'='deadlock' then
  if (p_trace-array['terminal','pairs'])<>'{}'::jsonb or elf_arcade_private.mahjong_deadlock_remaining(r.challenge,p_trace->'pairs') is null then
   return jsonb_build_object('attempt_id',r.id,'status','invalid_trace','retryable',true,'reason','The board still has a legal match or the trace is invalid.');end if;
  r:=elf_arcade_private.complete_ranked(r,elapsed,p_trace||jsonb_build_object('tiles_remaining',elf_arcade_private.mahjong_deadlock_remaining(r.challenge,p_trace->'pairs')),ts,false);
  return elf_arcade_private.finish_receipt(r);
 end if;
 if not elf_arcade_private.validate(r.validator,r.challenge,p_trace) then$n$),
 ('elf_arcade_private.arcade_game_stat(elf_arcade_private.attempts)',1,$o$select case$o$,$n$select case when r.mahjong_choice_v3 and r.trace->>'terminal'='deadlock' then jsonb_build_object('unit','ms','value',r.score,'terminal','deadlock','tiles_remaining',(r.trace->>'tiles_remaining')::int)$n$)
 ) as x(sig,n,old_text,new_text)
 loop
 target:=to_regprocedure(p.sig);if target is null then raise exception 'Mahjong terminal prerequisite missing %',p.sig;end if;
 src:=pg_get_functiondef(target);occ:=(length(src)-length(replace(src,p.old_text,'')))/length(p.old_text);
 if occ<>p.n then raise exception 'Mahjong terminal migration incompatible: % expected % got %',p.sig,p.n,occ;end if;
 execute replace(src,p.old_text,p.new_text);
 end loop;
end $patch$;
revoke all on function elf_arcade_private.pin_mahjong_choice_v3(),elf_arcade_private.mahjong_deadlock_remaining(jsonb,jsonb) from public,anon,authenticated,service_role;
commit;
