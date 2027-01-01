-- New Easy opponents only. Existing attempts lack ai_rules and continue the
-- exact original policy; Normal/Hard and every existing receipt are unchanged.
begin;
create function elf_arcade_private.c4_beginner(h bigint,a bigint,b jsonb) returns int language plpgsql immutable set search_path='' as $$
declare hash bigint:=17;c int;r int;v bigint;occupied bigint:=h|a;cols int[]:='{}';threats int[]:='{}';alternatives int[]:='{}';options int[];
begin
 for r in 0..5 loop for c in 0..6 loop hash:=(hash*31+(b->r->>c)::int+1)%2147483647;end loop;end loop;
 foreach c in array array[3,2,4,1,5,0,6] loop
  v:=elf_arcade_private.c4_bit(occupied,c);if v=0 then continue;end if;
  if elf_arcade_private.c4_won(a|v) then return c;end if;
  cols:=array_append(cols,c);
  if elf_arcade_private.c4_won(h|v) then threats:=array_append(threats,c);else alternatives:=array_append(alternatives,c);end if;
 end loop;
 if cardinality(threats)>0 and hash%100<35 then return threats[1];end if;
 options:=case when cardinality(threats)>0 and cardinality(alternatives)>0 then alternatives else cols end;
 return options[(hash/100%cardinality(options))::int+1];
end $$;
do $patch$
declare x record;d text;n int;
begin
 for x in select * from (values
 ('elf_arcade_private.c4_new(integer)', $o$'last_moves','[]'::jsonb)$o$,$n$'last_moves','[]'::jsonb)||case when level=1 then jsonb_build_object('ai_rules','forgiving-easy-v2') else '{}'::jsonb end$n$),
 ('elf_arcade_private.c4_step(jsonb,jsonb)', $o$c:=elf_arcade_private.c4_ai(h,a,level);$o$,$n$c:=case when level=1 and s->>'ai_rules'='forgiving-easy-v2' then elf_arcade_private.c4_beginner(h,a,b) else elf_arcade_private.c4_ai(h,a,level) end;$n$)
 ) p(sig,anchor,replacement) loop
 d:=pg_get_functiondef(x.sig::regprocedure);n:=(length(d)-length(replace(d,x.anchor,'')))/length(x.anchor);
 if n<>1 then raise exception 'Connect Four Easy policy prerequisite % differs (% anchors)',x.sig,n;end if;
 execute replace(d,x.anchor,x.replacement);
 end loop;
end $patch$;
revoke all on function elf_arcade_private.c4_beginner(bigint,bigint,jsonb) from public,anon,authenticated,service_role;
commit;
