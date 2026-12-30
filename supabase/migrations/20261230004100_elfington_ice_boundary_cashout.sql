-- Cash-out is only available at a completed Ice Links board. The Edge
-- verifier reconstructs the board and enforces zero moves on the next board.
-- Database additionally pins the exact saved boundary proof to the attempt.
begin;
do $patch$
declare src text;needle text;
begin
 src:=pg_get_functiondef('public.elf_arcade_prepare_cashout(uuid)'::regprocedure);
 needle:='if r.status<>''active'' then raise exception ''Cash-out unavailable'';end if;';
 if position(needle in src)=0 then raise exception 'Ice cash-out prepare prerequisite missing';end if;
 execute replace(src,needle,needle||' if r.validator=''ice-endurance-replay-v2'' and (s.checkpoint->>''boundary'' is distinct from ''true'' or s.checkpoint->>''cashoutPending'' is distinct from ''true'') then raise exception ''Cash out after a completed puzzle'';end if;');
 src:=pg_get_functiondef('public.elf_arcade_commit_cashout(uuid,uuid,uuid,jsonb,int,int,boolean)'::regprocedure);
 needle:='cp:=s.checkpoint;';
 if position(needle in src)=0 then raise exception 'Ice cash-out commit prerequisite missing';end if;
 execute replace(src,needle,needle||' if r.validator=''ice-endurance-replay-v2'' and (cp->>''boundary'' is distinct from ''true'' or cp->>''cashoutPending'' is distinct from ''true'' or coalesce((p_trace->>''objective'')::int,0)<1 or not p_eligible or p_score<10) then raise exception ''Cash out after a completed puzzle'';end if;');
end $patch$;
commit;
