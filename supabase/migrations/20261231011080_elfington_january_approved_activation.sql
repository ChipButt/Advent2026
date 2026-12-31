-- Owner-approved January 2027 resolution catalogue and ticket policy.
-- Applying this before January does not expose the feature: running() requires
-- the exact UK calendar opening window. This migration does not alter wallets,
-- scores, selections, evidence, completion windows or historic reward receipts.
begin;
do $activate$
declare n int;
begin
 if not exists(select 1 from elf_resolution_private.config where singleton and season='2027-01') then
  raise exception 'Expected January 2027 resolution configuration; refusing activation';
 end if;
 -- The current roster is exactly twelve. The internal separate aim capability
 -- and generic Wellness prototype are deliberately excluded.
 update elf_resolution_private.catalog set eligible=false
 where key not in ('visit-players','meet-new-people','own-companion-care','guest-companion-care','give-gift','snowball-throw','gym-workout','gym-stamina','gym-strength','sauna-relax','kitchen-recipe','hydration-water');
 update elf_resolution_private.catalog c set title=a.title,threshold=a.threshold,ready=true,eligible=true
 from (values
  ('visit-players','Stay in touch',3),
  ('meet-new-people','Meet new people',1),
  ('own-companion-care','Be a better companion owner',3),
  ('guest-companion-care','Be kinder to animals',2),
  ('give-gift','Be more generous',1),
  ('snowball-throw','Have more fun with friends',1),
  ('gym-workout','Get a little fitter',1),
  ('gym-stamina','Improve my stamina',1),
  ('gym-strength','Improve my strength',1),
  ('sauna-relax','Make some time for myself',1),
  ('kitchen-recipe','Eat healthier',1),
  ('hydration-water','Drink more water',1)
 ) a(key,title,threshold) where c.key=a.key;
 get diagnostics n=row_count;
 if n<>12 or (select count(*) from elf_resolution_private.catalog where eligible and ready)<>12 then raise exception 'The twelve approved resolution capabilities must exist before activation';end if;
 update elf_resolution_private.config set
  enabled=true,
  starts_at='2027-01-01 00:00:00 Europe/London'::timestamptz,
  ends_at='2027-02-01 00:00:00 Europe/London'::timestamptz,
  tier_bps=array[10000,20000,30000,40000,50000,100000],
  streak_step_bps=0,streak_cap_bps=100000,
  window_mode='uk-midnight'
 where singleton and season='2027-01';
end $activate$;
commit;
