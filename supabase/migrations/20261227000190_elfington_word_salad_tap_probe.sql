-- Word Salad only: a tap path at an outstanding target length can be checked
-- without adding a wrong-word penalty. Correct targets award normally.
begin;
alter table elf_arcade_private.action_state drop constraint action_state_seq_check;
alter table elf_arcade_private.action_state add constraint action_state_seq_check
 check(seq>=0 and (seq<=110 or coalesce(secret->>'rules'='letter-endurance-v2',false)
 or (secret ? 'salad_probe_count' and seq<=230)));
alter table elf_arcade_private.action_receipts drop constraint action_receipts_seq_check;
alter table elf_arcade_private.action_receipts add constraint action_receipts_seq_check check(seq between 1 and 230);
create function elf_arcade_private.salad_probe(s jsonb,a jsonb) returns jsonb
language plpgsql immutable set search_path='' as $$
declare n jsonb;cnt int:=coalesce((s->>'salad_probe_count')::int,0);len int;
begin
 if a->'probe' is distinct from 'true'::jsonb or jsonb_typeof(a->'path') is distinct from 'array' then raise exception 'Invalid tap path';end if;
 len:=jsonb_array_length(a->'path');
 if not exists(select 1 from jsonb_array_elements(s->'answers') with ordinality q(v,ord) where length(v->>'w')=len and not s->'found' @> jsonb_build_array((ord-1)::int)) then raise exception 'Tap path length is not an outstanding word';end if;
 if cnt>=120 then raise exception 'Tap check limit reached; drag a word to submit';end if;
 n:=elf_arcade_private.salad_step(s,a-'probe');
 if jsonb_array_length(n->'found')=jsonb_array_length(s->'found') then n:=s;end if;
 return n||jsonb_build_object('salad_probe_count',cnt+1);
end $$;
do $patch$
declare p record;src text;occ int;target regprocedure;
begin
 for p in select * from (values
 ('public.elf_arcade_action(uuid,uuid,jsonb)',1,$o$if st.seq>=110 and not elf_arcade_private.letter_is_endurance(r) then$o$,$n$if r.validator='word-salad-v1' then
  if st.seq>=230 or (p_action->'probe' is distinct from 'true'::jsonb and st.seq-coalesce((st.secret->>'salad_probe_count')::int,0)>=110) then raise exception 'Game action limit reached';end if;
 elsif st.seq>=110 and not elf_arcade_private.letter_is_endurance(r) then$n$),
 ('public.elf_arcade_action(uuid,uuid,jsonb)',1,$o$if k is distinct from 'word' or (select count(*) from jsonb_object_keys(p_action))<>2 or not p_action ? 'path' then raise exception 'Invalid word path action';end if;
  v_next:=elf_arcade_private.salad_step(st.secret,p_action);$o$,$n$if k is distinct from 'word' or not p_action ? 'path' or
    ((select count(*) from jsonb_object_keys(p_action))<>2 and ((select count(*) from jsonb_object_keys(p_action))<>3 or p_action->'probe' is distinct from 'true'::jsonb)) then raise exception 'Invalid word path action';end if;
  if p_action ? 'probe' then v_next:=elf_arcade_private.salad_probe(st.secret,p_action);else v_next:=elf_arcade_private.salad_step(st.secret,p_action);end if;$n$)
 ) as x(sig,n,old_text,new_text)
 loop
 target:=to_regprocedure(p.sig);if target is null then raise exception 'Salad tap prerequisite missing: %',p.sig;end if;
 src:=pg_get_functiondef(target);occ:=(length(src)-length(replace(src,p.old_text,'')))/length(p.old_text);
 if occ<>p.n then raise exception 'Salad tap migration incompatible % expected % found %',p.sig,p.n,occ;end if;
 execute replace(src,p.old_text,p.new_text);
 end loop;
end $patch$;
revoke all on function elf_arcade_private.salad_probe(jsonb,jsonb) from public,anon,authenticated,service_role;
commit;
