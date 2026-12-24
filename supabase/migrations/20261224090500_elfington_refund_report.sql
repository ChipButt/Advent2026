-- Track actual expiry refunds for admin reporting without changing wallet/ammo accounting.
-- Existing historical wallet refunds still use their original ledger evidence. Never infer
-- a historical ammo refund from a resolved, hit-less shot (it may have been a real miss).
begin;
alter table elf_admin_private.winter_shots
 add column if not exists refunded_at timestamptz;

create or replace function elf_admin_private.winter_refund_expired(a uuid)
returns void language plpgsql security definer set search_path to '' as $$
declare r record; begin
 for r in update elf_admin_private.winter_shots
 set resolved_at=now(), refunded_at=now()
 where sender=a and resolved_at is null and created_at<now()-interval '2 minutes'
 returning id,funding loop
  if r.funding='wallet' then
   perform elf_admin_private.winter_credit(a,'refund',r.id::text,1);
  else
   insert into elf_admin_private.snowball_ammo(player_id,balance) values(a,1)
   on conflict(player_id) do update set balance=elf_admin_private.snowball_ammo.balance+1,updated_at=now();
  end if;
 end loop;
end $$;

-- In-place replacement retains the private view's owner, existing grants and exact columns.
create or replace view elf_admin_private.snowball_shot_report as
 select s.id,s.sender,s.target,s.created_at,s.resolved_at,s.wiped_at,s.seen_at,s.hit,
 case when s.hit is not null then 'hit'::text
      when c.player_id is not null or (s.funding='ammo' and s.refunded_at is not null) then 'refunded'::text
      when s.resolved_at is not null then 'miss'::text
      else 'pending'::text end as outcome
 from elf_admin_private.winter_shots s
 left join elf_admin_private.winter_credits c
   on c.player_id=s.sender and c.kind='refund'::text and c.source=s.id::text;
commit;
