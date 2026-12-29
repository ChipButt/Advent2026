-- Paid Undo for Syrup only. Pinned old no-undo ledgers remain authoritative,
-- their historical receipts and seeds unchanged.
begin;
do $patch$
declare p record;src text;occ int;target regprocedure;
begin
 for p in select * from (values
 ('elf_arcade_private.indexed_game(text)',1,$o$and v<>'potion-sort-endurance-v2'$o$,$n$and v not in ('potion-sort-endurance-v2','potion-sort-endurance-v3')$n$),
 ('elf_arcade_private.score_policy(text,text)',1,$o$('christmas-potion-sort','potion-sort-endurance-v2','native',10,0,0),$o$,$n$('christmas-potion-sort','potion-sort-endurance-v2','native',10,0,0),('christmas-potion-sort','potion-sort-endurance-v3','native',10,0,0),$n$),
 ('elf_arcade_private.challenge(text)',1,$o$when 'potion-sort-endurance-v2' then$o$,$n$when 'potion-sort-endurance-v3' then return jsonb_build_object('version','potion-sort-endurance-v3','rules','board-ledger-undo-v3','seed',floor(random()*4294967296)::bigint,'max_pours',50);when 'potion-sort-endurance-v2' then$n$),
 ('elf_arcade_private.current_arcade_catalog_policy(text,text)',1,$o$when p_validator='potion-sort-endurance-v2'$o$,$n$when p_validator='potion-sort-endurance-v3' and p_game='christmas-potion-sort' then jsonb_build_object('rules','board-ledger-undo-v3') when p_validator='potion-sort-endurance-v2'$n$),
 ('elf_arcade_private.reward_descriptor(elf_arcade_private.attempts)',1,$o$when r.validator='potion-sort-endurance-v2'$o$,$n$when r.validator in ('potion-sort-endurance-v2','potion-sort-endurance-v3')$n$),
 ('elf_arcade_private.fair_puzzle_points(elf_arcade_private.attempts,jsonb,integer,boolean)',1,$o$if r.validator='potion-sort-endurance-v2'$o$,$n$if r.validator in ('potion-sort-endurance-v2','potion-sort-endurance-v3')$n$),
 ('elf_arcade_private.syrup_settle(elf_arcade_private.attempts,timestamptz,boolean)',1,$o$r.validator<>'potion-sort-endurance-v2' or r.challenge->>'rules' is distinct from 'board-ledger-v2'$o$,$n$not coalesce((r.validator='potion-sort-endurance-v2' and r.challenge->>'rules'='board-ledger-v2') or (r.validator='potion-sort-endurance-v3' and r.challenge->>'rules'='board-ledger-undo-v3'),false)$n$),
 ('elf_arcade_private.syrup_settle(elf_arcade_private.attempts,timestamptz,boolean)',1,$o$'rules','board-ledger-v2'$o$,$n$'rules',r.challenge->>'rules'$n$),
 ('elf_arcade_private.syrup_prepare(elf_arcade_private.attempts,uuid,timestamptz)',1,$o$g.validator=r.validator and elf_arcade_private.game_ranked(g)$o$,$n$(g.validator=r.validator or (g.validator='potion-sort-endurance-v3' and r.validator='potion-sort-endurance-v2')) and elf_arcade_private.game_ranked(g)$n$),
 ('public.elf_arcade_commit_syrup_board(uuid,uuid,uuid,jsonb,int,int,text)',1,$o$r.validator<>'potion-sort-endurance-v2' or r.challenge->>'rules' is distinct from 'board-ledger-v2'$o$,$n$not coalesce((r.validator='potion-sort-endurance-v2' and r.challenge->>'rules'='board-ledger-v2') or (r.validator='potion-sort-endurance-v3' and r.challenge->>'rules'='board-ledger-undo-v3'),false)$n$),
 ('public.elf_arcade_commit_syrup_board(uuid,uuid,uuid,jsonb,int,int,text)',1,$o$idx:=(p_trace->>'board')::int;$o$,$n$if exists(select 1 from jsonb_array_elements(p_trace->'pours') a where not coalesce((r.validator='potion-sort-endurance-v3' and a='["undo"]'::jsonb) or (jsonb_typeof(a)='array' and jsonb_array_length(a)=2 and elf_arcade_private.extended_int(a->0,0,11) and elf_arcade_private.extended_int(a->1,0,11)),false)) then raise exception 'Invalid Syrup action';end if;
 idx:=(p_trace->>'board')::int;$n$),
 ('elf_arcade_private.finish_receipt(elf_arcade_private.attempts)',1,$o$when r.validator='potion-sort-endurance-v2'$o$,$n$when r.validator in ('potion-sort-endurance-v2','potion-sort-endurance-v3')$n$),
 ('public.elf_arcade_prepare_replay(uuid)',1,$o$'potion-sort-endurance-v2','bubble-replay-v1'$o$,$n$'potion-sort-endurance-v2','potion-sort-endurance-v3','bubble-replay-v1'$n$),
 ('public.elf_arcade_prepare_replay(uuid)',1,$o$if r.validator='potion-sort-endurance-v2' then return elf_arcade_private.syrup_prepare$o$,$n$if r.validator in ('potion-sort-endurance-v2','potion-sort-endurance-v3') then return elf_arcade_private.syrup_prepare$n$),
 ('public.elf_arcade_finish(uuid,jsonb)',1,$o$'potion-sort-endurance-v2','bubble-replay-v1'$o$,$n$'potion-sort-endurance-v2','potion-sort-endurance-v3','bubble-replay-v1'$n$),
 ('public.elf_arcade_finish(uuid,jsonb)',1,$o$validator='potion-sort-endurance-v2' and r.validator='potion-sort-v1'$o$,$n$validator in ('potion-sort-endurance-v2','potion-sort-endurance-v3') and r.validator='potion-sort-v1'$n$),
 ('public.elf_arcade_resume(uuid)',1,$o$r.status='active' and r.validator='potion-sort-endurance-v2'$o$,$n$r.status='active' and r.validator in ('potion-sort-endurance-v2','potion-sort-endurance-v3')$n$),
 ('public.elf_arcade_abandon(uuid)',1,$o$r.status='active' and r.validator='potion-sort-endurance-v2'$o$,$n$r.status='active' and r.validator in ('potion-sort-endurance-v2','potion-sort-endurance-v3')$n$),
 ('public.elf_arcade_start_level(text,uuid,bigint)',1,$o$status='active' and validator='potion-sort-endurance-v2'$o$,$n$status='active' and validator in ('potion-sort-endurance-v2','potion-sort-endurance-v3')$n$)
 ) as x(sig,n,old_text,new_text)
 loop target:=to_regprocedure(p.sig);if target is null then raise exception 'Syrup Undo prerequisite missing: %',p.sig;end if;src:=pg_get_functiondef(target);occ:=(length(src)-length(replace(src,p.old_text,'')))/length(p.old_text);if occ<>p.n then raise exception 'Syrup Undo migration incompatible % expected % found %',p.sig,p.n,occ;end if;execute replace(src,p.old_text,p.new_text);end loop;
end $patch$;
insert into elf_arcade_private.ranked_week_challenges(game_id,validator,week_start,challenge,initial_secret)
select game_id,'potion-sort-endurance-v3',week_start,challenge||jsonb_build_object('version','potion-sort-endurance-v3','rules','board-ledger-undo-v3'),initial_secret
from elf_arcade_private.ranked_week_challenges where game_id='christmas-potion-sort' and validator='potion-sort-endurance-v2' and week_start>=elf_arcade_private.uk_week(now())
on conflict(game_id,validator,week_start) do nothing;
update elf_arcade_private.games set validator='potion-sort-endurance-v3' where id='christmas-potion-sort' and validator='potion-sort-endurance-v2';
commit;
