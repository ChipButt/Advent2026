-- Score-v3: new ranked runs earn one Ticket per game-specific verified points.
-- No added elapsed-time reward gate or ordinary daily/per-run payout cap.
-- Existing flat-v1 and performance-v2 attempts/receipts remain pinned and immutable.
begin;
alter table elf_arcade_private.attempts drop constraint attempts_reward_policy_check;
alter table elf_arcade_private.attempts add constraint attempts_reward_policy_check check(reward_policy in ('flat-v1','performance-v2','score-v3'));
alter table elf_arcade_private.attempts add column reward_points integer check(reward_points between 0 and 1000000);
-- Real replay/score bounds and the existing absolute wallet bound remain; do not add a smaller arbitrary payout clipping.
alter table elf_arcade_private.receipts drop constraint receipts_amount_check;
alter table elf_arcade_private.receipts add constraint receipts_amount_check check((kind='ticket' and amount between 0 and 1000000) or (kind='snowball' and amount between 0 and 10));

create function elf_arcade_private.score_policy(p_game text,p_validator text) returns jsonb language sql immutable set search_path='' as $$
 select jsonb_build_object('version','score-v3','mode','score','score_step',score_step,'points_basis',basis,
 'benchmark',nullif(benchmark,0),'points_scale',nullif(scale,0),
 'summary','1 Ticket per '||score_step||' points.',
 'points_description',case basis when 'verified_ms' then 'Reward points depend on verified completion time; faster clears earn more.' when 'verified_turns' then 'Reward points depend on verified turns; fewer turns earn more.' when 'verified_shots' then 'Reward points depend on verified shots; fewer shots earn more.' else null end)
 from (values
 ('christmas-dash','christmas-dash-replay-v1','native',2500,0,0),
 ('chimney-drop-in','chimney-replay-v1','native',3000,0,0),
 ('present-stack','stack-replay-v1','native',2500,0,0),
 ('santa-invaders','invaders-replay-v1','native',350,0,0),
 ('block-breaker','block-breaker-replay-v1','native',600,0,0),
 ('snowy-crossing','crossing-replay-v1','native',80,0,0),
 ('tiny-ski-run','ski-replay-v1','native',250,0,0),
 ('gift-bubble-shooter','bubble-replay-v1','native',10000,0,0),
 ('santas-sorting-shift','sorting-shift-replay-v1','native',12000,0,0),
 ('snow-shoveller','snow-shoveller-replay-v1','native',1500,0,0),
 ('christmas-village-hunt','village-hunt-replay-v1','native',500,0,0),
 ('workshop-watch','workshop-watch-replay-v1','native',200,0,0),
 ('north-pole-pizzeria','cookie-co-replay-v1','native',200,0,0),
 ('snowball-knockdown','knockdown-replay-v1','native',3000,0,0),
 ('snowy-sweets','sweets-replay-v1','native',9000,0,0),
 ('word-tiles','word-tiles-v1','native',80,0,0),
 ('santa-letter-sort','letter-sort-v1','native',3500,0,0),
 ('festive-blocks','festive-blocks-v1','native',2500,0,0),
 ('mahjong','mahjong-v1','verified_ms',100,180000,200),
 ('star-battle','star-battle-v1','verified_ms',100,180000,200),
 ('christmas-potion-sort','potion-sort-v1','verified_ms',100,180000,200),
 ('ice-links','ice-links-v1','verified_ms',100,300000,300),
 ('santas-arrow-escape','arrow-escape-v1','verified_ms',100,180000,200),
 ('shift-in-maze','shift-maze-v1','verified_turns',100,24,200),
 ('jigsaw','jigsaw-v1','verified_ms',100,180000,300),
 ('word-salad','word-salad-v1','verified_ms',100,180000,200),
 ('fourfold','fourfold-v1','native',25000,0,0),
 ('fleet-battle','fleet-v1','verified_shots',100,75,200)
 ) as p(game_id,validator,basis,score_step,benchmark,scale) where p.game_id=p_game and p.validator=p_validator
$$;
-- A completed accepted lower-is-better game receives a transparent normalized
-- reward score, separate from its unchanged leaderboard milliseconds/shots/turns.
-- Native higher-is-better games use engine score exactly; no client-submitted score.
create function elf_arcade_private.score_reward_points(p jsonb,p_score int,eligible boolean) returns int language plpgsql immutable set search_path='' as $$
declare basis text:=p->>'points_basis';b int:=coalesce((p->>'benchmark')::int,0);s int:=coalesce((p->>'points_scale')::int,0);
begin
 if eligible is not true or p is null or p_score is null or p_score<0 or p_score>7200000 then return 0;end if;
 if basis='native' then return case when p_score<=1000000 then p_score else 0 end;end if;
 if basis not in ('verified_ms','verified_turns','verified_shots') or b<=0 or s<=0 or p_score=0 then return 0;end if;
 return floor(s::numeric*b/(b::numeric+p_score))::int;
end $$;

create or replace function elf_arcade_private.reward_descriptor(r elf_arcade_private.attempts) returns jsonb language sql immutable set search_path='' as $$
 select case when r.reward_policy='score-v3' then elf_arcade_private.score_policy(r.game_id,r.validator) when r.reward_policy='performance-v2' then elf_arcade_private.performance_policy(r.game_id,r.validator)
 else jsonb_build_object('version','flat-v1','mode','clear','max_tickets',r.reward_amount,'summary',r.reward_amount||' Tickets for a qualifying completed run.') end
$$;
create or replace function elf_arcade_private.complete_ranked(r elf_arcade_private.attempts,p_score integer,p_trace jsonb,ts timestamptz,eligible boolean)
 returns elf_arcade_private.attempts language plpgsql security definer set search_path='' as $$
declare a uuid:=r.player_id;d date:=(ts at time zone 'Europe/London')::date;n int;gross int;points int;policy jsonb;b int:=0;pending int;weekly boolean:=r.reward_kind='snowball';
begin
 if r.status<>'active' then raise exception 'Attempt already completed';end if;
 -- Existing caller holds the same actor lock that serializes wallet/ammo changes.
 if r.reward_policy='score-v3' then
  policy:=elf_arcade_private.score_policy(r.game_id,r.validator);
  if policy is null then raise exception 'Score policy unavailable';end if;
  -- No-input replay is not play. Existing pinned engine eligibility guards still
  -- reject missing progress, incomplete states and invalid submissions. Unlike
  -- performance-v2, nonzero activity is NOT converted into a payout allowance.
  if r.validator like '%-replay-v1' and coalesce((p_trace->>'reward_ticks')::int,0)<=0 then eligible:=false;end if;
  points:=elf_arcade_private.score_reward_points(policy,p_score,eligible);
  gross:=points/(policy->>'score_step')::int;
 else gross:=elf_arcade_private.earned_performance(r,p_score,p_trace,eligible);end if;
 n:=greatest(0,least(gross,1000000-coalesce((select balance from elf_admin_private.snowball_wallets where player_id=a),0))); -- only existing absolute wallet storage bound, not a daily cap
 if weekly and gross>0 and elf_arcade_private.uk_week(r.started_at)=elf_arcade_private.uk_week(ts)
 then
  select greatest(0,least(gross,10-coalesce(sum(amount),0)::int)) into b from (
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
 update elf_arcade_private.attempts set status='finished',completed_at=ts,score=p_score,trace=p_trace,reward_points=case when r.reward_policy='score-v3' then points else null end where id=r.id returning * into r;
 return r;
end $$;
create or replace function elf_arcade_private.finish_receipt(r elf_arcade_private.attempts) returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('attempt_id',r.id,'status',r.status,'score',r.score,'reward_kind',rec.kind,'weekly_bonus',br.attempt_id is not null,
 'tickets_awarded',case when rec.kind='ticket' then rec.amount else 0 end,
 'snowballs_awarded',case when rec.kind='snowball' then rec.amount else coalesce(br.amount,0) end,
 'reward_policy',elf_arcade_private.reward_descriptor(r),'reward_points',r.reward_points,'personal_best',(select case when g.ranking='desc' then max(score) else min(score) end from elf_arcade_private.attempts where player_id=r.player_id and game_id=r.game_id and status='finished'))
 ||elf_arcade_private.balance(r.player_id)
 from elf_arcade_private.receipts rec join elf_arcade_private.games g on g.id=r.game_id
 left join elf_arcade_private.weekly_bonus_receipts br on br.attempt_id=rec.attempt_id
 where rec.attempt_id=r.id
$$;
create or replace function public.elf_arcade_catalog() returns jsonb language plpgsql volatile security definer set search_path='' as $$
declare a uuid:=elf_arcade_private.actor();w text:=elf_arcade_private.weekly_game(now());o boolean:=elf_arcade_private.is_open();begin
 return jsonb_build_object('open',o,'opens_at','2027-01-01T00:00:00Z','server_now',now(),'wallet',elf_arcade_private.balance(a),'daily_caps',jsonb_build_object('tickets',null::integer,'snowballs',10),
 'weekly',case when o and w is not null then jsonb_build_object('game_id',w,'week_start',elf_arcade_private.uk_week(now()),'reward_kind','snowball','bonus',true,'daily_cap',10,'reward_per_clear',null,'reward_policy',(select elf_arcade_private.score_policy(id,validator) from elf_arcade_private.games where id=w),'bonus_relation','matches_earned_tickets_up_to_daily_cap') else null end,
 'games',(select jsonb_agg(jsonb_build_object('id',id,'label',label,'ranked',elf_arcade_private.game_ranked(g),'reason',case when not elf_arcade_private.game_ranked(g) then 'Opening soon' else null end,'mode',case when elf_arcade_private.game_ranked(g) then 'ranked' else 'unavailable' end,'score_unit',case when elf_arcade_private.game_ranked(g) then score_unit else null end,'ranking',case when elf_arcade_private.game_ranked(g) then ranking else null end,'ticket_cap',null::integer,'reward_per_clear',null::integer,'reward_policy',elf_arcade_private.score_policy(id,validator)) order by label) from elf_arcade_private.games g where active));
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
 if not found or elf_arcade_private.score_policy(g.id,g.validator) is null then raise exception 'This cabinet is not yet available';end if;
 if exists(select 1 from elf_arcade_private.attempts where player_id=a and status='active') then raise exception 'A ranked game is already in progress';end if;
 if exists(select 1 from elf_arcade_private.attempts where player_id=a and started_at>ts-interval '10 seconds') then raise exception 'Please wait before starting another ranked game';end if;
 w:=elf_arcade_private.weekly_game(ts);
 if g.validator='fleet-v1' then secret:=elf_arcade_private.fleet_new();challenge:=jsonb_build_object('version',1,'size',10,'ship_sizes',jsonb_build_array(5,4,3,3,2))||elf_arcade_private.fleet_public(secret);
 elsif g.validator='word-tiles-v1' then secret:=elf_arcade_private.word_new();challenge:=jsonb_build_object('version',1,'size',15,'turns',10)||elf_arcade_private.word_public(secret);
 elsif g.validator='word-salad-v1' then secret:=elf_arcade_private.salad_new();challenge:=jsonb_build_object('version',1)||elf_arcade_private.salad_public(secret);
 elsif g.validator='fourfold-v1' then secret:=elf_arcade_private.fourfold_new();challenge:=jsonb_build_object('version',1)||elf_arcade_private.fourfold_public(secret);
 elsif g.validator='letter-sort-v1' then secret:=elf_arcade_private.letter_new();challenge:=jsonb_build_object('version',1)||secret;
 elsif g.validator='festive-blocks-v1' then secret:=elf_arcade_private.blocks_new();challenge:=jsonb_build_object('version',1)||secret;
 else challenge:=elf_arcade_private.challenge(g.validator);end if;
 insert into elf_arcade_private.attempts(player_id,request_id,game_id,validator,challenge,started_at,expires_at,uk_day,reward_kind,reward_amount,reward_policy)
 values(a,p_request_id,g.id,g.validator,challenge,ts,ts+interval '2 hours',d,
 case when w=g.id then 'snowball' else 'ticket' end,g.reward,'score-v3')
 returning * into r;
 if secret is not null then insert into elf_arcade_private.action_state(attempt_id,secret) values(r.id,secret);end if;
 return elf_arcade_private.attempt_state(r);
end $$;
create or replace function public.elf_arcade_commit_replay(p_attempt_id uuid,p_actor uuid,p_session uuid,p_trace jsonb,p_score int,p_ticks int)
 returns jsonb language plpgsql security definer set search_path='' as $$
declare r elf_arcade_private.attempts;g elf_arcade_private.games;ts timestamptz;elapsed int;
begin
 if p_actor is null or p_session is null or not exists(select 1 from auth.sessions where id=p_session and user_id=p_actor and (not_after is null or not_after>now()))
 or exists(select 1 from auth.users where id=p_actor and raw_app_meta_data->>'elf_force_password_change'='true')
 or elf_admin_private.moderation_state(p_actor)->>'status'<>'active' then raise exception 'Competitor session unavailable' using errcode='42501';end if;
 if exists(select 1 from public.elf_family_pins where player_id=p_actor) or exists(select 1 from public.elf_family_members where parent_id=p_actor or child_id=p_actor) then
  if not exists(select 1 from public.elf_family_play_sessions p join public.elf_family_devices d on d.token_hash=p.device_hash where p.session_id=p_session and p.player_id=p_actor and d.expires_at>now()) then raise exception 'Unlock your competitor profile first' using errcode='42501';end if;
 end if;
 perform pg_advisory_xact_lock(hashtextextended(p_actor::text,715));
 select * into r from elf_arcade_private.attempts where id=p_attempt_id and player_id=p_actor for update;
 if not found or r.validator not in ('christmas-dash-replay-v1','cookie-co-replay-v1','chimney-replay-v1','stack-replay-v1','sorting-shift-replay-v1','knockdown-replay-v1','bubble-replay-v1','block-breaker-replay-v1','invaders-replay-v1','snow-shoveller-replay-v1','crossing-replay-v1','ski-replay-v1','village-hunt-replay-v1','sweets-replay-v1','workshop-watch-replay-v1') then raise exception 'Attempt unavailable' using errcode='42501';end if;
 if r.status='finished' then return elf_arcade_private.finish_receipt(r);end if;
 if r.status<>'active' then return jsonb_build_object('attempt_id',r.id,'status',r.status);end if;
 ts:=clock_timestamp();elapsed:=floor(extract(epoch from(ts-r.started_at))*1000)::int;
 if ts>=r.expires_at or not elf_arcade_private.is_open() then update elf_arcade_private.attempts set status='expired' where id=r.id;return jsonb_build_object('status','expired');end if;
 select * into g from elf_arcade_private.games where id=r.game_id and validator=r.validator and elf_arcade_private.game_ranked(games);
 if not found or r.last_verify_at is null or r.last_verify_at<ts-interval '2 minutes' then raise exception 'Verification unavailable';end if;
 if p_score is null or p_ticks is null or p_trace is null or jsonb_typeof(p_trace) is distinct from 'object' then raise exception 'Invalid verified replay';end if;
 -- V2 explicitly disallows client-selected early completion for these three engines.
 -- Terminal metadata is computed by the pinned Edge engine, not a client field.
 if r.reward_policy in ('performance-v2','score-v3') and (jsonb_typeof(p_trace->'reward_ticks') is distinct from 'number' or (p_trace->>'reward_ticks')!~'^[0-9]{1,6}$') then raise exception 'Missing verified replay activity';end if;
 if r.reward_policy in ('performance-v2','score-v3') and ((p_trace->>'reward_ticks')::int not between 0 and p_ticks) then raise exception 'Invalid verified replay activity';end if;
 if r.reward_policy in ('performance-v2','score-v3') and r.validator in ('snow-shoveller-replay-v1','village-hunt-replay-v1','workshop-watch-replay-v1') then
  if p_trace->>'terminal'='finished' then
   update elf_arcade_private.attempts set status='abandoned' where id=r.id;
   return jsonb_build_object('attempt_id',r.id,'status','abandoned','tickets_awarded',0,'snowballs_awarded',0,'reason','Run ended early; no Tickets earned.')||elf_arcade_private.balance(r.player_id);
  end if;
  if not coalesce(case r.validator
   when 'snow-shoveller-replay-v1' then p_trace->>'terminal'='district_clear' or (p_trace->>'terminal'='time_limit' and p_ticks=3600)
   when 'village-hunt-replay-v1' then p_trace->>'terminal' in ('delivered','caught','time')
   when 'workshop-watch-replay-v1' then p_trace->>'terminal' in ('victory','lost') or (p_trace->>'terminal'='time_limit' and p_ticks=18000)
   else false end,false) then raise exception 'Missing or invalid verified terminal state';end if;
 end if;
 if r.validator='christmas-dash-replay-v1' then
  if p_score not between 0 and 100000 or p_ticks not between 1 and 7200 or p_ticks*1000.0/60>elapsed+250 or octet_length(p_trace::text)>65536
  or not elf_arcade_private.valid_int(p_trace->'ticks',1,7200) or (p_trace->>'ticks')::int<>p_ticks or jsonb_typeof(p_trace->'actions') is distinct from 'array' then raise exception 'Invalid verified replay';end if;
  if jsonb_array_length(p_trace->'actions')>900 then raise exception 'Replay exceeds the action limit';end if;
  r:=elf_arcade_private.complete_ranked(r,p_score,jsonb_build_object('verifier',r.validator,'ticks',p_ticks,'reward_ticks',p_trace->'reward_ticks','trace',p_trace,'digest',encode(sha256(convert_to(p_trace::text,'UTF8')),'hex')),ts,p_score>=500 and p_ticks>=600 and elapsed>=g.min_ms);
 elsif r.validator='cookie-co-replay-v1' then
  if p_score not between 0 and 4500 or p_ticks<>180000 or elapsed+250<180000 or octet_length(p_trace::text)>262144 or p_trace->>'ticks' is distinct from '180000' or jsonb_typeof(p_trace->'orders') is distinct from 'array' then raise exception 'Invalid verified cookie replay';end if;
  if jsonb_array_length(p_trace->'orders')>45 then raise exception 'Replay exceeds order limit';end if;
  -- Keep a compact verified receipt/digest; avoid huge repeated brush payloads filling free-tier storage.
  r:=elf_arcade_private.complete_ranked(r,p_score,jsonb_build_object('verifier',r.validator,'ticks',p_ticks,'reward_ticks',p_trace->'reward_ticks','orders',jsonb_array_length(p_trace->'orders'),'digest',encode(sha256(convert_to(p_trace::text,'UTF8')),'hex')),ts,p_score>=140 and jsonb_array_length(p_trace->'orders')>=2);
 elsif r.validator='knockdown-replay-v1' then
  if p_score not between 0 and 1000000 or p_ticks not between 1 and 1500 or p_ticks*1000.0/60>elapsed+250 or octet_length(p_trace::text)>8192 or not elf_arcade_private.valid_int(p_trace->'ticks',1,1500) or (p_trace->>'ticks')::int<>p_ticks or jsonb_typeof(p_trace->'rounds') is distinct from 'array' or not elf_arcade_private.valid_int(p_trace->'objective',0,1000) then raise exception 'Invalid verified knockdown replay';end if;
  if jsonb_array_length(p_trace->'rounds') not between 1 and 3 then raise exception 'Replay exceeds round limit';end if;
  r:=elf_arcade_private.complete_ranked(r,p_score,jsonb_build_object('verifier',r.validator,'ticks',p_ticks,'reward_ticks',p_trace->'reward_ticks','rounds',jsonb_array_length(p_trace->'rounds'),'objective',p_trace->'objective','terminal',p_trace->'terminal','digest',encode(sha256(convert_to(p_trace::text,'UTF8')),'hex')),ts,p_score>=300 and (p_trace->>'objective')::int>=3);
 elsif r.validator='bubble-replay-v1' then
  if p_score not between 0 and 1000000 or p_ticks not between 1 and 9600 or p_ticks*1000.0/60>elapsed+250 or octet_length(p_trace::text)>32768 or not elf_arcade_private.valid_int(p_trace->'ticks',1,9600) or (p_trace->>'ticks')::int<>p_ticks or jsonb_typeof(p_trace->'actions') is distinct from 'array' or not elf_arcade_private.valid_int(p_trace->'objective',0,1000) then raise exception 'Invalid verified bubble replay';end if;
  if jsonb_array_length(p_trace->'actions')>400 then raise exception 'Replay exceeds cannon input limit';end if;
  r:=elf_arcade_private.complete_ranked(r,p_score,jsonb_build_object('verifier',r.validator,'ticks',p_ticks,'reward_ticks',p_trace->'reward_ticks','actions',jsonb_array_length(p_trace->'actions'),'objective',p_trace->'objective','terminal',p_trace->'terminal','digest',encode(sha256(convert_to(p_trace::text,'UTF8')),'hex')),ts,p_score>=300 and p_ticks>=120 and (p_trace->>'objective')::int>=1);
 elsif r.validator='workshop-watch-replay-v1' then
  if p_score not between 0 and 1000000 or p_ticks not between 1 and 18000 or p_ticks*1000.0/20>elapsed+500 or octet_length(p_trace::text)>65536
  or jsonb_typeof(p_trace->'ticks') is distinct from 'number' or (p_trace->>'ticks')!~'^[0-9]{1,5}$' or (p_trace->>'ticks')::int<>p_ticks
  or jsonb_typeof(p_trace->'actions') is distinct from 'array' or jsonb_typeof(p_trace->'objective') is distinct from 'number' or (p_trace->>'objective')!~'^[0-9]{1,6}$' then raise exception 'Invalid verified workshop replay';end if;
  if jsonb_array_length(p_trace->'actions')>512 then raise exception 'Replay exceeds tower input limit';end if;
  r:=elf_arcade_private.complete_ranked(r,p_score,jsonb_build_object('verifier',r.validator,'ticks',p_ticks,'reward_ticks',p_trace->'reward_ticks','actions',jsonb_array_length(p_trace->'actions'),'objective',p_trace->'objective','terminal',p_trace->'terminal','digest',encode(sha256(convert_to(p_trace::text,'UTF8')),'hex')),ts,p_ticks>=20 and (p_trace->>'objective')::int>=3);
 elsif r.validator='sweets-replay-v1' then
  if p_score not between 0 and 1000000 or p_ticks<>24 or elapsed<6000 or octet_length(p_trace::text)>4096 or jsonb_typeof(p_trace->'moves') is distinct from 'array' or p_trace->>'objective' is distinct from '24' then raise exception 'Invalid verified match-three replay';end if;
  if jsonb_array_length(p_trace->'moves')<>24 then raise exception 'Incomplete match-three replay';end if;
  r:=elf_arcade_private.complete_ranked(r,p_score,jsonb_build_object('verifier',r.validator,'ticks',p_ticks,'reward_ticks',p_trace->'reward_ticks','moves',24,'objective',24,'digest',encode(sha256(convert_to(p_trace::text,'UTF8')),'hex')),ts,true);
 elsif r.validator in ('block-breaker-replay-v1','invaders-replay-v1','snow-shoveller-replay-v1','crossing-replay-v1','ski-replay-v1','village-hunt-replay-v1') then
  if p_score not between 0 and (case when r.validator='snow-shoveller-replay-v1' then 11000 else 1000000 end)
  or p_ticks not between 1 and (case when r.validator='snow-shoveller-replay-v1' then 3600 when r.validator='village-hunt-replay-v1' then 6000 else 9600 end)
  or p_ticks*1000.0/(case when r.validator='snow-shoveller-replay-v1' then 20 when r.validator='village-hunt-replay-v1' then 25 else 60 end)>elapsed+250
  or octet_length(p_trace::text)>262144 or not elf_arcade_private.valid_int(p_trace->'ticks',1,9600) or (p_trace->>'ticks')::int<>p_ticks
  or jsonb_typeof(p_trace->'actions') is distinct from 'array'
  or jsonb_typeof(p_trace->'objective') is distinct from 'number' or (p_trace->>'objective')!~'^[0-9]{1,6}$' then raise exception 'Invalid verified arcade replay';end if;
  if jsonb_array_length(p_trace->'actions')>(case when r.validator='snow-shoveller-replay-v1' then p_ticks*2 when r.validator='village-hunt-replay-v1' then 7200 else p_ticks end) then raise exception 'Replay exceeds input limit';end if;
  r:=elf_arcade_private.complete_ranked(r,p_score,jsonb_build_object('verifier',r.validator,'ticks',p_ticks,'reward_ticks',p_trace->'reward_ticks','actions',jsonb_array_length(p_trace->'actions'),'objective',p_trace->'objective','terminal',p_trace->'terminal','digest',encode(sha256(convert_to(p_trace::text,'UTF8')),'hex')),ts,
  (case r.validator when 'block-breaker-replay-v1' then p_ticks>=120 and (p_trace->>'objective')::int>=5 and p_score>=500
  when 'invaders-replay-v1' then (p_trace->>'objective')::int>=5 and p_score>=100
  when 'snow-shoveller-replay-v1' then p_ticks>=40 and (p_trace->>'objective')::int>=1
  when 'crossing-replay-v1' then (p_trace->>'objective')::int>=8 and p_score>=10
  when 'ski-replay-v1' then (p_trace->>'objective')::int>=2 and p_score>=75 when 'village-hunt-replay-v1' then p_ticks>=25 and (p_trace->>'objective')::int>=1 else false end));
 else
  if p_score not between 0 and 1000000 or p_ticks not between 1 and 7200 or p_ticks*1000.0/60>elapsed+250 or octet_length(p_trace::text)>262144 or not elf_arcade_private.valid_int(p_trace->'ticks',1,7200) or (p_trace->>'ticks')::int<>p_ticks or jsonb_typeof(p_trace->'actions') is distinct from 'array' or not elf_arcade_private.valid_int(p_trace->'objective',0,1000) then raise exception 'Invalid verified physics replay';end if;
  if jsonb_array_length(p_trace->'actions')>(case when r.validator='sorting-shift-replay-v1' then 800 else p_ticks end) then raise exception 'Replay exceeds input limit';end if;
  -- The service-only verifier adds objective count calculated by the pinned engine, never supplied by the browser.
  r:=elf_arcade_private.complete_ranked(r,p_score,jsonb_build_object('verifier',r.validator,'ticks',p_ticks,'reward_ticks',p_trace->'reward_ticks','objective',p_trace->'objective','actions',jsonb_array_length(p_trace->'actions'),'digest',encode(sha256(convert_to(p_trace::text,'UTF8')),'hex')),ts,p_ticks>=600 and jsonb_array_length(p_trace->'actions')>=4 and (case when r.validator='chimney-replay-v1' then (p_trace->>'objective')::int>=2 and p_score>=500 when r.validator='sorting-shift-replay-v1' then (p_trace->>'objective')::int>=6 and p_score>=600 else (p_trace->>'objective')::int>=1 and p_score>=1500 end));
 end if;
 return elf_arcade_private.finish_receipt(r);
end $$;
revoke all on all functions in schema elf_arcade_private from public,anon,authenticated,service_role;
revoke all on function public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int) from public,anon,authenticated,service_role;
grant execute on function public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,int,int) to service_role;
commit;
