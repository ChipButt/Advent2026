-- PROVISIONAL extension; only new attempts of these six additional games.
-- The first seven pilot policies remain identical, and old unpinned rows
-- keep the original score and descriptor. Never adjust wallets/receipts.
begin;
do $patch$
declare p record; f text; n int;
begin
 for p in select * from (values
 ('elf_arcade_private.economy_pilot_applies(text,text)',1,$o$('word-tiles','word-tiles-ai-v2'),('jigsaw','jigsaw-v1'))$o$,$n$('word-tiles','word-tiles-ai-v2'),('jigsaw','jigsaw-v1'),('festive-blocks','block-fit-endurance-v2'),('snow-shoveller','snow-campaign-replay-v2'),('santas-sorting-shift','sorting-shift-replay-v2'),('mahjong','mahjong-v1'),('christmas-potion-sort','potion-sort-endurance-v4'),('santa-invaders','invaders-replay-v4'))$n$),
 ('elf_arcade_private.economy_pilot_points(text,int,jsonb,int)',1,$o$when g='word-tiles' then p_raw/2$o$,$n$when g='word-tiles' then p_raw/2
 when g='festive-blocks' then (p_raw::bigint*10/700)::int
 when g='snow-shoveller' then (p_raw::bigint*10/1200)::int
 when g='santas-sorting-shift' then (p_raw::bigint*10/9000)::int
 when g='mahjong' then greatest(80,100-5*(greatest(0,p_raw)/30000))
 when g='christmas-potion-sort' then (p_raw::bigint*10/8)::int
 when g='santa-invaders' then case when p_raw<350 then p_original else 10+((p_raw::bigint-350)*10/450)::int end$n$),
 ('elf_arcade_private.economy_pilot_descriptor(text)',1,$o$when 'word-tiles' then jsonb_build_object('raw_score_step',20)$o$,$n$when 'word-tiles' then jsonb_build_object('raw_score_step',20)
 when 'festive-blocks' then jsonb_build_object('raw_score_step',700)
 when 'snow-shoveller' then jsonb_build_object('raw_score_step',1200)
 when 'santas-sorting-shift' then jsonb_build_object('raw_score_step',9000)
 when 'mahjong' then jsonb_build_object('completion_floor_points',80,'perfect_points',100,'speed_bonus_points',20,'speed_bonus_step_points',5,'speed_bonus_step_ms',30000,'points_description','Complete the board for at least 80 points. Faster clears earn more.')
 when 'christmas-potion-sort' then jsonb_build_object('raw_score_step',8)
 when 'santa-invaders' then jsonb_build_object('raw_score_step',450,'score_first_step',350)$n$)
 ) as x(sig,expected,old_text,new_text)
 loop f:=pg_get_functiondef(p.sig::regprocedure);n:=(length(f)-length(replace(f,p.old_text,'')))/length(p.old_text);
 if n<>p.expected then raise exception 'Economy extension prerequisite % expected % got %',p.sig,p.expected,n;end if;
 execute replace(f,p.old_text,p.new_text);
 end loop;
end $patch$;
commit;
