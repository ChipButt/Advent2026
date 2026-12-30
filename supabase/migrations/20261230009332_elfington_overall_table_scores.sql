-- One high-score table for each current comparable table/word game.
-- Reads verified results only; preserves historical per-round RPCs and receipts.
begin;
create function public.elf_arcade_overall_high_scores(p_game_id text,p_limit int default 25) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare a uuid:=elf_arcade_private.actor();g elf_arcade_private.games;lim int:=greatest(1,least(coalesce(p_limit,25),50)); timed boolean;begin
 if not elf_arcade_private.is_open() then raise exception 'Arcade is not open' using errcode='42501';end if;
 select * into g from elf_arcade_private.games where id=p_game_id and active;
 if not found or not coalesce((g.id,g.validator) in (('fleet-battle','fleet-v1'),('shift-in-maze','shift-maze-v1'),('word-salad','word-salad-v1'),('jigsaw','jigsaw-v1'),('mahjong','mahjong-v1')),false) then raise exception 'Overall scores unavailable';end if;
 timed:=g.id in ('word-salad','mahjong');
 return (with best as(
 select distinct on (r.player_id) r.player_id,p.display_name name,elf_arcade_private.public_arcade_score(r) score,
 case when timed then elf_arcade_private.level_tie_ms(r) when g.id in ('fleet-battle','shift-in-maze') then r.score::bigint else 0::bigint end raw_tie,
 case when timed then elf_arcade_private.level_tie_ms(r) end tie_time_ms,
 elf_arcade_private.arcade_game_stat(r) game_stat,r.completed_at
 from elf_arcade_private.attempts r join public.profiles p on p.id=r.player_id
 join elf_arcade_private.fixed_level_results f on f.attempt_id=r.id
 where r.game_id=g.id and r.validator=g.validator and r.status='finished' and r.reward_policy='score-v4'
 and r.challenge->>'ranked_policy'='fixed-level-v1'
 and case g.id when 'jigsaw' then elf_arcade_private.jigsaw_is_table(r) and r.challenge->>'grid' in ('3','4','5','6','7','8')
 when 'mahjong' then r.mahjong_clear_v2 and r.challenge->>'ranked_level' in ('1','2','3')
 when 'word-salad' then r.challenge->>'scoring_version'='word-speed-v2' and r.challenge->>'board_version'='salad-year-round-v2'
 else r.challenge->>'ranked_level' in ('1','2','3') end
 and elf_admin_private.moderation_state(r.player_id)->>'status'='active'
 order by r.player_id,elf_arcade_private.public_arcade_score(r) desc,raw_tie nulls last,r.completed_at,r.id
 ), ranked as(select rank() over(order by score desc,raw_tie nulls last) rank,player_id,name,score,'points'::text score_unit,game_stat,tie_time_ms,completed_at from best),
 top_rows as(select * from ranked order by rank,completed_at,player_id limit lim)
 select jsonb_build_object('game_id',g.id,'ranked',elf_arcade_private.game_ranked(g),'ranking_policy','overall-scores-v1','score_unit','points','tie_break',case when timed then 'server_wall_time' end,'rows',coalesce((select jsonb_agg(to_jsonb(top_rows) order by rank,completed_at,player_id) from top_rows),'[]'::jsonb),'personal_best',(select score from ranked where player_id=a)));
end $$;
revoke all on function public.elf_arcade_overall_high_scores(text,int) from public,anon,service_role;
grant execute on function public.elf_arcade_overall_high_scores(text,int) to authenticated;
commit;
