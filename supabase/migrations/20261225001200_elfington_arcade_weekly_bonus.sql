-- Weekly featured cabinet awards normal Tickets plus a separate limited snowball bonus.
-- Additive change: preserve earlier receipt rows (if any) and never back-pay historical attempts.
begin;
create table elf_arcade_private.weekly_bonus_receipts (
 attempt_id uuid primary key references elf_arcade_private.attempts(id) on delete cascade,
 player_id uuid not null references public.profiles(id) on delete cascade,
 awarded_at timestamptz not null, uk_day date not null,
 amount integer not null check(amount between 0 and 10)
);
create index arcade_bonus_actor_day on elf_arcade_private.weekly_bonus_receipts(player_id,uk_day);
alter table elf_arcade_private.weekly_bonus_receipts enable row level security;
revoke all on elf_arcade_private.weekly_bonus_receipts from public,anon,authenticated,service_role;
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
 and elf_arcade_private.weekly_game(ts)=r.game_id then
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
create or replace function elf_arcade_private.finish_receipt(r elf_arcade_private.attempts) returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('attempt_id',r.id,'status',r.status,'score',r.score,'reward_kind',rec.kind,'weekly_bonus',br.attempt_id is not null,
 'tickets_awarded',case when rec.kind='ticket' then rec.amount else 0 end,
 'snowballs_awarded',case when rec.kind='snowball' then rec.amount else coalesce(br.amount,0) end,
 'personal_best',(select case when g.ranking='desc' then max(score) else min(score) end from elf_arcade_private.attempts where player_id=r.player_id and game_id=r.game_id and status='finished'))
 ||elf_arcade_private.balance(r.player_id)
 from elf_arcade_private.receipts rec join elf_arcade_private.games g on g.id=r.game_id
 left join elf_arcade_private.weekly_bonus_receipts br on br.attempt_id=rec.attempt_id
 where rec.attempt_id=r.id
$$;
create or replace function elf_arcade_private.attempt_state(r elf_arcade_private.attempts) returns jsonb language sql stable set search_path='' as $$
 select jsonb_build_object('attempt_id',r.id,'game_id',r.game_id,'status',r.status,'challenge',case when r.status='active' then r.challenge else null end,'expires_at',r.expires_at,'started_at',r.started_at,'mode','ranked','reward_kind',r.reward_kind,'weekly_bonus',r.reward_kind='snowball','ticket_reward',true)
$$;
create or replace function public.elf_arcade_catalog() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare a uuid:=elf_arcade_private.actor();w text:=elf_arcade_private.weekly_game(now());o boolean:=elf_arcade_private.is_open();begin
 return jsonb_build_object('open',o,'opens_at','2027-01-01T00:00:00Z','server_now',now(),'wallet',elf_arcade_private.balance(a),'daily_caps',jsonb_build_object('tickets',10,'snowballs',10),
 'weekly',case when o and w is not null then jsonb_build_object('game_id',w,'week_start',elf_arcade_private.uk_week(now()),'reward_kind','snowball','bonus',true,'daily_cap',10,'reward_per_clear',(select reward from elf_arcade_private.games where id=w)) else null end,
 'games',(select jsonb_agg(jsonb_build_object('id',id,'label',label,'ranked',elf_arcade_private.game_ranked(g),'reason',case when not elf_arcade_private.game_ranked(g) then reason else null end,'mode',case when elf_arcade_private.game_ranked(g) then 'ranked' else 'practice' end,'score_unit',case when elf_arcade_private.game_ranked(g) then score_unit else null end,'ranking',case when elf_arcade_private.game_ranked(g) then ranking else null end,'ticket_cap',10,'reward_per_clear',reward) order by label) from elf_arcade_private.games g where active));
end $$;
revoke all on all functions in schema elf_arcade_private from public,anon,authenticated,service_role;
commit;