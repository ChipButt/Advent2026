-- Distinguish a valid but too-early completion from an invalid trace while retaining
-- the authoritative minimum, existing validation, scores and wall-time tie policy.
begin;
do $patch$
declare src text; old text; replacement text;
begin
 src:=pg_get_functiondef('public.elf_arcade_finish(uuid,jsonb)'::regprocedure);
 old:='if elapsed<g.min_ms or not elf_arcade_private.validate(r.validator,r.challenge,p_trace) then';
 replacement:='if not elf_arcade_private.validate(r.validator,r.challenge,p_trace) then';
 if (length(src)-length(replace(src,old,'')))/length(old)<>1 then raise exception 'Unexpected finish trace guard';end if;
 src:=replace(src,old,replacement);
 old:='r:=elf_arcade_private.complete_ranked(r,case when r.validator=''shift-maze-v1''';
 replacement:='if elapsed<g.min_ms then return jsonb_build_object(''attempt_id'',r.id,''status'',''too_early'',''retryable'',true,''retry_after_ms'',g.min_ms-elapsed);end if; '||old;
 if (length(src)-length(replace(src,old,'')))/length(old)<>1 then raise exception 'Unexpected completion guard';end if;
 execute replace(src,old,replacement);
 src:=pg_get_functiondef('public.elf_arcade_action(uuid,uuid,jsonb)'::regprocedure);
 old:='update elf_arcade_private.action_state set secret=v_next,seq=seq+1,last_action_at=ts,';
 replacement:='if r.validator=''fourfold-v1'' and v_next->>''phase''=''done'' and jsonb_array_length(v_next->''solved'')=4 and elf_arcade_private.active_ms_between(r.id,r.started_at,ts)<g.min_ms then raise exception ''Wait a few seconds, then retry your final group to confirm the score.'';end if; '||old;
 if (length(src)-length(replace(src,old,'')))/length(old)<>1 then raise exception 'Unexpected Fourfold action guard';end if;
 execute replace(src,old,replacement);
end $patch$;
commit;
