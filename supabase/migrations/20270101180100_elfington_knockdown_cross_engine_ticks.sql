-- Repair verified terminal replay parity across JS engines. Both elapsed time
-- checks, original proof hash/idempotency, service-role-only grant, legal
-- trace shape, terminal and independently computed score/ticks stay enforced.
-- No player state, receipt, past score, or challenge is modified.
begin;
do $patch$
declare sig text; src text; needle text; replacement text;
begin
 sig:='public.elf_arcade_commit_knockdown_round(uuid,uuid,uuid,jsonb,int,int,int)';
 src:=pg_get_functiondef(to_regprocedure(sig));
 needle:=' or abs(p_ticks-(p_trace->>''ticks'')::int)>30';
 replacement:='';
 if src is null or length(src)-length(replace(src,needle,''))<>length(needle) then raise exception 'Unexpected Knockdown round verifier prerequisite';end if;
 execute replace(src,needle,replacement);
 -- Cash-out may independently reach the terminal before the browser tick.
 -- Require the exact original saved tick+shot prefix, and allow only an
 -- authoritative tick count no greater than that raw saved prefix.
 sig:='public.elf_arcade_commit_cashout(uuid,uuid,uuid,jsonb,int,int,boolean)';
 src:=pg_get_functiondef(to_regprocedure(sig));
 needle:='cp->''round'' is distinct from p_trace->''round'' or cp->''shots'' is distinct from p_trace->''shots'' or cp->''ticks'' is distinct from to_jsonb(p_ticks)';
 replacement:='cp->''round'' is distinct from p_trace->''round'' or cp->''shots'' is distinct from p_trace->''shots'' or cp->''ticks'' is distinct from p_trace->''ticks'' or not elf_arcade_private.valid_int(p_trace->''ticks'',0,3600) or p_ticks>(p_trace->>''ticks'')::int';
 if src is null or length(src)-length(replace(src,needle,''))<>length(needle) then raise exception 'Unexpected Knockdown cash-out verifier prerequisite';end if;
 execute replace(src,needle,replacement);
end $patch$;
commit;
