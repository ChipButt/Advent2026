-- Mahjong is a single same-difficulty game. The three verified layouts are
-- rotated internally; old selectable round APIs and pinned starts remain valid.
begin;
do $patch$
declare src text;target regprocedure;old_text text:='idx:=coalesce(p_level,elf_arcade_private.fixed_level_next(a,p_game,p_validator,version_key),1);';new_text text:=$code$if p_game='mahjong' and p_validator='mahjong-v1' and p_level is null then
  idx:=1+mod(coalesce((select (r.challenge->>'ranked_level')::bigint from elf_arcade_private.attempts r where r.player_id=a and r.game_id=p_game and r.validator=p_validator and r.challenge->>'ranked_policy'='fixed-level-v1' and r.challenge->>'ranked_level' in ('1','2','3') order by r.started_at desc,r.id desc limit 1),0),3);
 else idx:=coalesce(p_level,elf_arcade_private.fixed_level_next(a,p_game,p_validator,version_key),1);end if;$code$;
begin
 target:=to_regprocedure('elf_arcade_private.fixed_level_challenge(uuid,text,text,timestamp with time zone,bigint)');
 if target is null then raise exception 'Mahjong fixed layout prerequisite missing';end if;
 src:=pg_get_functiondef(target);
 if (length(src)-length(replace(src,old_text,'')))/length(old_text)<>1 then raise exception 'Mahjong automatic layout migration incompatible';end if;
 execute replace(src,old_text,new_text);
end $patch$;
commit;
