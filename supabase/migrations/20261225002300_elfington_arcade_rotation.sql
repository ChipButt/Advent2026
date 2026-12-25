-- Date-driven weekly Arcade feature. No cron, no pre-seeded weekly rows, no billing.
-- Monday 28 Dec 2026 is week zero; production opening remains Jan 1 UK midnight.
begin;
update elf_arcade_private.games set label='Mahjong Solitaire' where id='mahjong';
create function elf_arcade_private.official_arcade_open_at(t timestamptz) returns boolean language sql immutable set search_path='' as $$
 select t>='2027-01-01 00:00:00+00'::timestamptz
$$;
create or replace function elf_arcade_private.is_open() returns boolean language sql stable security definer set search_path='' as $$
 select elf_arcade_private.official_arcade_open_at(now()) or (
 coalesce((select workshop_preview from elf_arcade_private.gate where singleton),false)
 and coalesce((select workshop_preview from elf_admin_private.elfington_currency_gate where singleton),false))
$$;
create function elf_arcade_private.rotation_games() returns text[] language sql immutable set search_path='' as $$
 select array['mahjong','christmas-dash','word-tiles','snowball-knockdown','star-battle','present-stack','fleet-battle','north-pole-pizzeria','ice-links','santa-invaders','fourfold','tiny-ski-run','christmas-potion-sort','santas-sorting-shift','jigsaw','chimney-drop-in','word-salad','block-breaker','shift-in-maze','snowy-crossing','festive-blocks','christmas-village-hunt','santa-letter-sort','workshop-watch','santas-arrow-escape','snow-shoveller','snowy-sweets','gift-bubble-shooter'];
$$;
create function elf_arcade_private.rotation_choice(t timestamptz,after_game text default null) returns text language plpgsql stable security definer set search_path='' as $$
declare ids text[]:=elf_arcade_private.rotation_games();n int:=cardinality(ids);slot int;found_index int;candidate_game text;i int;
begin
 -- Workshop pre-opening days preview the opening cabinet, not a negative modulo week.
 slot:=mod(greatest(0,(elf_arcade_private.uk_week(t)-date '2026-12-28')/7),n);
 if after_game is not null then
  found_index:=array_position(ids,after_game);
  if found_index is not null then slot:=mod(found_index,n);end if;
 end if;
 for i in 0..n-1 loop
  candidate_game:=ids[1+mod(slot+i,n)];
  if exists(select 1 from elf_arcade_private.games g where g.id=candidate_game and elf_arcade_private.game_ranked(g)) then return candidate_game;end if;
 end loop;
 return null;
end $$;
-- The first authenticated read/start resolves and records this week's cabinet under one global lock.
-- Keep it fixed until it becomes unavailable; then switch once to the next eligible cabinet.
-- Never write a historical/future week merely because a function was queried with its date.
create or replace function elf_arcade_private.weekly_game(t timestamptz) returns text language plpgsql volatile security definer set search_path='' as $$
declare w date:=elf_arcade_private.uk_week(t);current_week date:=elf_arcade_private.uk_week(now());chosen text;replacement text;
begin
 if not elf_arcade_private.is_open() then return null;end if;
 if w=current_week then perform pg_advisory_xact_lock(hashtextextended('elfington-arcade-week:'||w::text,715));end if;
 select game_id into chosen from elf_arcade_private.weekly where week_start=w;
 if chosen is not null and exists(select 1 from elf_arcade_private.games g where g.id=chosen and elf_arcade_private.game_ranked(g)) then return chosen;end if;
 replacement:=elf_arcade_private.rotation_choice(t,chosen);
 if replacement is not null and w=current_week then
  insert into elf_arcade_private.weekly(week_start,game_id) values(w,replacement)
  on conflict(week_start) do update set game_id=excluded.game_id;
 end if;
 return replacement;
end $$;
-- A run marked featured at start keeps that week's bonus eligibility even if the operator later
-- changes the featured cabinet. Cross-week finishes still earn ordinary Tickets only.
create or replace function elf_arcade_private.complete_ranked(r elf_arcade_private.attempts,p_score integer,p_trace jsonb,ts timestamptz,eligible boolean)
 returns elf_arcade_private.attempts language plpgsql security definer set search_path='' as $$
declare a uuid:=r.player_id;d date:=(ts at time zone 'Europe/London')::date;n int;b int:=0;pending int;weekly boolean:=r.reward_kind='snowball';
begin
 if r.status<>'active' then raise exception 'Attempt already completed';end if;
 -- Existing caller holds the same actor lock that serializes wallet/ammo changes.
 select greatest(0,least(r.reward_amount,10-coalesce(sum(amount),0)::int)) into n
 from elf_arcade_private.receipts where player_id=a and uk_day=d and kind='ticket';
 if not eligible then n:=0;end if;
 if weekly and eligible and elf_arcade_private.uk_week(r.started_at)=elf_arcade_private.uk_week(ts)
 then
  select greatest(0,least(r.reward_amount,10-coalesce(sum(amount),0)::int)) into b from (
    select amount from elf_arcade_private.receipts where player_id=a and uk_day=d and kind='snowball'
    union all select amount from elf_arcade_private.weekly_bonus_receipts where player_id=a and uk_day=d
  ) q;
  select count(*) into pending from elf_admin_private.winter_shots where sender=a and funding='ammo' and resolved_at is null;
  b:=greatest(0,least(b,1000000-elf_admin_private.ammo_balance(a)-pending));
 end if;
 insert into elf_arcade_private.receipts(attempt_id,player_id,awarded_at,uk_day,kind,amount)
 values(r.id,a,ts,d,'ticket',n);
 if weekly then insert into elf_arcade_private.weekly_bonus_receipts values(r.id,a,ts,d,b);end if;
 if n>0 then perform elf_admin_private.winter_credit(a,'arcade',r.id::text,n);end if;
 if b>0 then
  insert into elf_admin_private.snowball_ammo(player_id,balance) values(a,b)
  on conflict(player_id) do update set balance=elf_admin_private.snowball_ammo.balance+excluded.balance,updated_at=now();
 end if;
 update elf_arcade_private.attempts set status='finished',completed_at=ts,score=p_score,trace=p_trace where id=r.id returning * into r;
 return r;
end $$;
create or replace function public.elf_arcade_catalog() returns jsonb language plpgsql volatile security definer set search_path='' as $$
declare a uuid:=elf_arcade_private.actor();w text:=elf_arcade_private.weekly_game(now());o boolean:=elf_arcade_private.is_open();begin
 return jsonb_build_object('open',o,'opens_at','2027-01-01T00:00:00Z','server_now',now(),'wallet',elf_arcade_private.balance(a),'daily_caps',jsonb_build_object('tickets',10,'snowballs',10),
 'weekly',case when o and w is not null then jsonb_build_object('game_id',w,'week_start',elf_arcade_private.uk_week(now()),'reward_kind','snowball','bonus',true,'daily_cap',10,'reward_per_clear',(select reward from elf_arcade_private.games where id=w)) else null end,
 'games',(select jsonb_agg(jsonb_build_object('id',id,'label',label,'ranked',elf_arcade_private.game_ranked(g),'reason',case when not elf_arcade_private.game_ranked(g) then 'Opening soon' else null end,'mode',case when elf_arcade_private.game_ranked(g) then 'ranked' else 'unavailable' end,'score_unit',case when elf_arcade_private.game_ranked(g) then score_unit else null end,'ranking',case when elf_arcade_private.game_ranked(g) then ranking else null end,'ticket_cap',10,'reward_per_clear',reward) order by label) from elf_arcade_private.games g where active));
end $$;
create or replace function public.elf_arcade_start(p_game_id text,p_request_id uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_arcade_private.actor();r elf_arcade_private.attempts;g elf_arcade_private.games;ts timestamptz:=clock_timestamp();d date:=(ts at time zone 'Europe/London')::date;w text;secret jsonb;challenge jsonb;
begin
 if not elf_arcade_private.is_open() then raise exception 'Arcade is not open' using errcode='42501';end if;
 if p_request_id is null or p_game_id is null or length(p_game_id)>80 then raise exception 'Invalid request';end if;
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 ts:=clock_timestamp();d:=(ts at time zone 'Europe/London')::date;
 update elf_arcade_private.attempts set status='expired' where player_id=a and status='active' and expires_at<=ts;
 select * into r from elf_arcade_private.attempts where player_id=a and request_id=p_request_id;
 if found then
  if r.game_id<>p_game_id then raise exception 'Request already used for another game';end if;
  return elf_arcade_private.attempt_state(r);
 end if;
 select * into g from elf_arcade_private.games where id=p_game_id and elf_arcade_private.game_ranked(games);
 if not found then raise exception 'This cabinet is not yet available';end if;
 if exists(select 1 from elf_arcade_private.attempts where player_id=a and status='active') then raise exception 'A ranked game is already in progress';end if;
 if exists(select 1 from elf_arcade_private.attempts where player_id=a and started_at>ts-interval '10 seconds') then raise exception 'Please wait before starting another ranked game';end if;
 if (select count(*) from elf_arcade_private.attempts where player_id=a and uk_day=d)>=60 then raise exception 'Daily Arcade attempt limit reached';end if;
 w:=elf_arcade_private.weekly_game(ts);
 if g.validator='fleet-v1' then secret:=elf_arcade_private.fleet_new();challenge:=jsonb_build_object('version',1,'size',10,'ship_sizes',jsonb_build_array(5,4,3,3,2))||elf_arcade_private.fleet_public(secret);
 elsif g.validator='word-tiles-v1' then secret:=elf_arcade_private.word_new();challenge:=jsonb_build_object('version',1,'size',15,'turns',10)||elf_arcade_private.word_public(secret);
 elsif g.validator='word-salad-v1' then secret:=elf_arcade_private.salad_new();challenge:=jsonb_build_object('version',1)||elf_arcade_private.salad_public(secret);
 elsif g.validator='fourfold-v1' then secret:=elf_arcade_private.fourfold_new();challenge:=jsonb_build_object('version',1)||elf_arcade_private.fourfold_public(secret);
 elsif g.validator='letter-sort-v1' then secret:=elf_arcade_private.letter_new();challenge:=jsonb_build_object('version',1)||secret;
 elsif g.validator='festive-blocks-v1' then secret:=elf_arcade_private.blocks_new();challenge:=jsonb_build_object('version',1)||secret;
 else challenge:=elf_arcade_private.challenge(g.validator);end if;
 insert into elf_arcade_private.attempts(player_id,request_id,game_id,validator,challenge,started_at,expires_at,uk_day,reward_kind,reward_amount)
 values(a,p_request_id,g.id,g.validator,challenge,ts,ts+interval '2 hours',d,
 case when w=g.id then 'snowball' else 'ticket' end,g.reward)
 returning * into r;
 if secret is not null then insert into elf_arcade_private.action_state(attempt_id,secret) values(r.id,secret);end if;
 return elf_arcade_private.attempt_state(r);
end $$;
revoke all on all functions in schema elf_arcade_private from public,anon,authenticated,service_role;
commit;