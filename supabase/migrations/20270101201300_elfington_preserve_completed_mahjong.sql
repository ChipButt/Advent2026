-- Guard a completed board saved before a lost finish response. A player
-- requesting a new game through an older client must not discard a valid
-- terminal proof. Reuse the existing owner-checked, locked, idempotent finish
-- RPC. No existing attempt or balance is touched by installation.
begin;
do $patch$
declare f text;needle text:=$old$ if r.status='active' then update elf_arcade_private.attempts set status='abandoned' where id=r.id returning * into r;end if;$old$;replacement text:=$new$ if r.status='active' and r.game_id='mahjong' and r.validator='mahjong-v1' then
  declare saved_trace jsonb;
  begin
   select s.checkpoint->'trace' into saved_trace from elf_arcade_private.run_saves s where s.attempt_id=r.id;
   if jsonb_typeof(saved_trace)='array' then
    if jsonb_array_length(saved_trace)=18 and elf_arcade_private.validate(r.validator,r.challenge,saved_trace) then
     return public.elf_arcade_finish(r.id,saved_trace);
    end if;
   end if;
  end;
 end if;
 if r.status='active' then update elf_arcade_private.attempts set status='abandoned' where id=r.id returning * into r;end if;$new$;
begin
 f:=pg_get_functiondef('public.elf_arcade_abandon(uuid)'::regprocedure);
 if (length(f)-length(replace(f,needle,'')))/length(needle)<>1 then raise exception 'Unexpected arcade abandon definition';end if;
 execute replace(f,needle,replacement);
end $patch$;
commit;
