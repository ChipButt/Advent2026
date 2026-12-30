-- Word Tiles: one competitive high-score table across all three difficulties.
-- Existing historical attempts and receipts stay pinned to their original
-- score formula. Newly started matches receive a moderate difficulty bonus on
-- earned word points regardless of outcome; qualification and wins unchanged.
begin;
create function elf_arcade_private.word_ai_difficulty_bonus(s jsonb) returns int language sql immutable set search_path='' as $$
 select case when s->>'difficulty_score_policy'='word-difficulty-v1' then ((s->>'score')::int * (array[0,20,40])[(s->>'difficulty')::int])/100 else 0 end
$$;
create function elf_arcade_private.word_ai_win_bonus(s jsonb) returns int language sql immutable set search_path='' as $$
 select case when s->>'match_outcome'='win' then (array[15,30,45])[(s->>'difficulty')::int] else 0 end
$$;
create or replace function elf_arcade_private.word_ai_reward_raw(s jsonb) returns int language sql immutable set search_path='' as $$
 select (s->>'score')::int+elf_arcade_private.word_ai_difficulty_bonus(s)+elf_arcade_private.word_ai_win_bonus(s)
$$;
-- Pin the scoring policy exclusively on the new secret AND challenge. Do not
-- update old rows/receipts or change existing public board-point rules.
do $patch$
declare q record; src text; target regprocedure; occurrences int;
begin
 for q in select * from (values
 ('elf_arcade_private.fixed_level_challenge(uuid,text,text,timestamp with time zone,bigint)',1,$old$s:=elf_arcade_private.word_ai_new(idx::int);$old$,$new$s:=elf_arcade_private.word_ai_new(idx::int)||jsonb_build_object('difficulty_score_policy','word-difficulty-v1');$new$),
 ('elf_arcade_private.fixed_level_challenge(uuid,text,text,timestamp with time zone,bigint)',1,$old$'ranked_level',idx)||elf_arcade_private.word_ai_public(s),s;$old$,$new$'ranked_level',idx,'difficulty_score_policy','word-difficulty-v1')||elf_arcade_private.word_ai_public(s),s;$new$),
 ('public.elf_arcade_action(uuid,uuid,jsonb)',1,$old$'win_bonus',sc-(v_next->>'score')::int))$old$,$new$'win_bonus',elf_arcade_private.word_ai_win_bonus(v_next))||case when v_next->>'difficulty_score_policy'='word-difficulty-v1' then jsonb_build_object('difficulty_bonus',elf_arcade_private.word_ai_difficulty_bonus(v_next),'difficulty_score_policy','word-difficulty-v1') else '{}'::jsonb end)$new$)
 ) p(signature,n,old_text,new_text)
 loop target:=to_regprocedure(q.signature);if target is null then raise exception 'Word Tiles difficulty prerequisite % missing',q.signature;end if;
  src:=pg_get_functiondef(target);occurrences:=(length(src)-length(replace(src,q.old_text,'')))/length(q.old_text);
  if occurrences<>q.n then raise exception 'Word Tiles difficulty incompatible %, expected %, found %',q.signature,q.n,occurrences;end if;
  execute replace(src,q.old_text,q.new_text);
 end loop;
end $patch$;
revoke all on function elf_arcade_private.word_ai_difficulty_bonus(jsonb),elf_arcade_private.word_ai_win_bonus(jsonb),elf_arcade_private.word_ai_reward_raw(jsonb) from public,anon,authenticated,service_role;
create function public.elf_arcade_word_tiles_high_scores(p_limit int default 25) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare a uuid:=elf_arcade_private.actor();g elf_arcade_private.games;lim int:=greatest(1,least(coalesce(p_limit,25),50));begin
 if not elf_arcade_private.is_open() then raise exception 'Arcade is not open' using errcode='42501';end if;
 select * into g from elf_arcade_private.games where id='word-tiles' and active;
 if not found or g.validator<>'word-tiles-ai-v2' then raise exception 'Word Tiles unavailable';end if;
 return (with best as(
  select distinct on (r.player_id) r.player_id,p.display_name name,elf_arcade_private.public_arcade_score(r) score,r.score raw_score,
    (r.challenge->>'ranked_level')::int difficulty,r.completed_at
  from elf_arcade_private.attempts r join public.profiles p on p.id=r.player_id
  join elf_arcade_private.fixed_level_results f on f.attempt_id=r.id
  where r.game_id='word-tiles' and r.validator='word-tiles-ai-v2' and r.status='finished'
    and r.challenge->>'ranked_policy'='fixed-level-v1'
    and (r.challenge->>'ranked_level')::int between 1 and 3
    and elf_admin_private.moderation_state(r.player_id)->>'status'='active'
  order by r.player_id,elf_arcade_private.public_arcade_score(r) desc,r.score desc,r.completed_at,r.id
 ), ranked as(select rank() over(order by score desc,raw_score desc) rank,player_id,name,score,'points'::text score_unit,difficulty,completed_at from best),
 top_rows as(select * from ranked order by rank,completed_at,player_id limit lim)
 select jsonb_build_object('game_id','word-tiles','ranked',elf_arcade_private.game_ranked(g),'ranking_policy','word-tiles-overall-v1','score_unit','points','rows',coalesce((select jsonb_agg(to_jsonb(top_rows) order by rank,completed_at,player_id) from top_rows),'[]'::jsonb),'personal_best',(select score from ranked where player_id=a)));
end $$;
revoke all on function public.elf_arcade_word_tiles_high_scores(integer) from public,anon,authenticated,service_role;
grant execute on function public.elf_arcade_word_tiles_high_scores(integer) to authenticated;
commit;
