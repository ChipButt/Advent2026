-- New challenges are six-minute, 12-stage Block Breaker only. Existing challenges retain old verifier bounds.
begin;
do $patch$
declare src text; old text; replacement text;
begin
 src:=pg_get_functiondef('elf_arcade_private.challenge(text)'::regprocedure);
 old:='fixed_replay_challenge(''block-breaker-replay-v1'',9600,60)';
 replacement:='fixed_replay_challenge(''block-breaker-replay-v1'',21600,60)';
 if (length(src)-length(replace(src,old,'')))/length(old)<>1 then raise exception 'Unexpected Block Breaker challenge guard';end if;
 execute replace(src,old,replacement);
 src:=pg_get_functiondef('public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int)'::regprocedure);
 old:='when r.validator=''village-hunt-replay-v1'' then 6000 else 9600 end';
 replacement:='when r.validator=''village-hunt-replay-v1'' then 6000 when r.validator=''block-breaker-replay-v1'' and r.challenge->>''max_ticks''=''21600'' then 21600 else 9600 end';
 if (length(src)-length(replace(src,old,'')))/length(old)<>1 then raise exception 'Unexpected Block Breaker tick guard';end if;
 src:=replace(src,old,replacement);
 old:='octet_length(p_trace::text)>262144 or not elf_arcade_private.valid_int(p_trace->''ticks'',1,9600)';
 replacement:='octet_length(p_trace::text)>(case when r.validator=''block-breaker-replay-v1'' and r.challenge->>''max_ticks''=''21600'' then 524288 else 262144 end) or not (case when r.validator=''block-breaker-replay-v1'' and r.challenge->>''max_ticks''=''21600'' then jsonb_typeof(p_trace->''ticks'')=''number'' and (p_trace->>''ticks'')~''^[0-9]{1,5}$'' and p_trace->''ticks''=to_jsonb(p_ticks) else elf_arcade_private.valid_int(p_trace->''ticks'',1,9600) end)';
 if (length(src)-length(replace(src,old,'')))/length(old)<>1 then raise exception 'Unexpected Block Breaker trace guard';end if;
 execute replace(src,old,replacement);
 src:=pg_get_functiondef('public.elf_arcade_level_leaderboard(text,int,bigint)'::regprocedure);
 old:='where r.game_id=g.id and r.status=''finished'' and';
 replacement:=old||' (r.validator<>''block-breaker-replay-v1'' or r.challenge->>''max_ticks''=''21600'') and';
 if (length(src)-length(replace(src,old,'')))/length(old)<>1 then raise exception 'Unexpected Block Breaker board guard';end if;
 execute replace(src,old,replacement);
end $patch$;
-- Only the current/future shared challenge template is upgraded. Attempt challenges and receipts are immutable.
update elf_arcade_private.ranked_week_challenges
set challenge=jsonb_set(challenge,'{max_ticks}','21600'::jsonb)
where validator='block-breaker-replay-v1' and week_start>=elf_arcade_private.uk_week(now()) and challenge->>'max_ticks'='9600';
commit;
