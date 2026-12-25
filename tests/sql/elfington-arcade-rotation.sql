\set ON_ERROR_STOP on
do $$declare ids text[]:=elf_arcade_private.rotation_games();n int;begin
 assert cardinality(ids)=28;
 assert (select count(distinct id) from unnest(ids) q(id))=28;
 assert (select count(*) from elf_arcade_private.games g where elf_arcade_private.game_ranked(g))=28;
 assert (select count(*) from elf_arcade_private.games g where id=any(ids))=28;
 assert not elf_arcade_private.official_arcade_open_at('2026-12-31 23:59:59+00'::timestamptz);
 assert elf_arcade_private.official_arcade_open_at('2027-01-01 00:00:00+00'::timestamptz);
 assert elf_arcade_private.rotation_choice('2027-01-01 00:00:00+00')='mahjong';
 assert elf_arcade_private.rotation_choice('2027-01-03 23:59:59+00')='mahjong';
 assert elf_arcade_private.rotation_choice('2027-01-04 00:00:00+00')='christmas-dash';
 assert (select count(distinct elf_arcade_private.rotation_choice('2026-12-28 12:00:00+00'::timestamptz + i*interval '7 days')) from generate_series(0,27) i)=28;
 assert elf_arcade_private.rotation_choice('2026-12-28 12:00:00+00'::timestamptz+28*interval '7 days')='mahjong';
 -- British Summer Time: local Monday starts 23:00 UTC during DST; November starts 00:00 UTC.
 assert elf_arcade_private.uk_week('2027-03-28 22:59:59+00')=date '2027-03-22';
 assert elf_arcade_private.uk_week('2027-03-28 23:00:00+00')=date '2027-03-29';
 assert elf_arcade_private.uk_week('2027-10-31 23:59:59+00')=date '2027-10-25';
 assert elf_arcade_private.uk_week('2027-11-01 00:00:00+00')=date '2027-11-01';
 assert (select label from elf_arcade_private.games where id='mahjong')='Mahjong Solitaire';
end $$;
-- Disposable synthetic week: prior tests left a manual featured row. Test automatic selection without one.
delete from elf_arcade_private.weekly where week_start=elf_arcade_private.uk_week(now());
do $$declare w date:=elf_arcade_private.uk_week(now());first_game text;next_game text;n int;begin
 first_game:=elf_arcade_private.rotation_choice(now());
 assert first_game is not null;
 assert elf_arcade_private.weekly_game(now())=first_game;
 assert (select game_id from elf_arcade_private.weekly where week_start=w)=first_game;
 update elf_arcade_private.games set ranked_enabled=false where id=first_game;
 next_game:=elf_arcade_private.weekly_game(now());
 assert next_game is distinct from first_game and next_game is not null;
 assert (select game_id from elf_arcade_private.weekly where week_start=w)=next_game;
 update elf_arcade_private.games set ranked_enabled=true where id=first_game;
 assert elf_arcade_private.weekly_game(now())=next_game,'Reenabled cabinet must not change the chosen feature';
 select count(*) into n from elf_arcade_private.weekly;
 perform elf_arcade_private.weekly_game(now()+interval '60 days');
 perform elf_arcade_private.weekly_game(now()-interval '10 weeks');
 assert (select count(*) from elf_arcade_private.weekly)=n,'Do not write future/past feature rows';
 update elf_arcade_private.games set ranked_enabled=false;
 assert elf_arcade_private.weekly_game(now()) is null,'No disabled cabinet can be featured';
 update elf_arcade_private.games set ranked_enabled=true;
 assert elf_arcade_private.weekly_game(now())=next_game;
end $$;
insert into auth.users(id) values('00000000-0000-0000-0000-000000000014');
insert into auth.sessions values('10000000-0000-0000-0000-000000000014','00000000-0000-0000-0000-000000000014',now()+interval '1 day');
insert into public.profiles values('00000000-0000-0000-0000-000000000014','Test N');
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000014',false),set_config('request.jwt.claim.session_id','10000000-0000-0000-0000-000000000014',false);
do $$declare w date:=elf_arcade_private.uk_week(now());s jsonb;t jsonb;r jsonb;aid uuid;begin
 update elf_arcade_private.weekly set game_id='mahjong' where week_start=w;
 s:=public.elf_arcade_start('mahjong',gen_random_uuid());aid:=(s->>'attempt_id')::uuid;assert s->>'weekly_bonus'='true';
 t:=public.test_arcade_mahjong(s->'challenge');
 -- Change feature after the run began. Original weekly mark still qualifies in the same week.
 update elf_arcade_private.weekly set game_id='star-battle' where week_start=w;
 update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '30 seconds' where id=aid;
 r:=public.elf_arcade_finish(aid,t);assert r->>'tickets_awarded'='2' and r->>'snowballs_awarded'='2',r::text;
 -- Nonfeatured when started, then made featured afterwards: ordinary Ticket only.
 s:=public.elf_arcade_start('mahjong',gen_random_uuid());aid:=(s->>'attempt_id')::uuid;assert s->>'weekly_bonus'='false';
 t:=public.test_arcade_mahjong(s->'challenge');
 update elf_arcade_private.weekly set game_id='mahjong' where week_start=w;
 update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '30 seconds' where id=aid;
 r:=public.elf_arcade_finish(aid,t);assert r->>'tickets_awarded'='2' and r->>'snowballs_awarded'='0',r::text;
 -- Started as featured in a previous week: no retroactive snowball reward, normal Tickets valid.
 s:=public.elf_arcade_start('mahjong',gen_random_uuid());aid:=(s->>'attempt_id')::uuid;assert s->>'weekly_bonus'='true';
 t:=public.test_arcade_mahjong(s->'challenge');
 update elf_arcade_private.attempts set started_at=(w::timestamp at time zone 'Europe/London')-interval '30 seconds' where id=aid;
 r:=public.elf_arcade_finish(aid,t);assert r->>'tickets_awarded'='2' and r->>'snowballs_awarded'='0',r::text;
 assert public.elf_arcade_finish(aid,t)=r;
end $$;
delete from elf_arcade_private.weekly where week_start=elf_arcade_private.uk_week(now());
