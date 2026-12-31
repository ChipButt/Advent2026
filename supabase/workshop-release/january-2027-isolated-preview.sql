-- Workshop-only manual override, after the approved activation migration.
-- NEVER run against production, shared player data, or real-wallet resources.
-- Operator must confirm the target is the verified isolated Workshop database
-- and supply the guard in the same transaction using:
-- SET LOCAL elfington.workshop_preview = 'isolated-no-real-wallets';
-- This script is intentionally not in migrations and never runs automatically.
do $preview$
begin
 if current_setting('elfington.workshop_preview',true) is distinct from 'isolated-no-real-wallets' then
  raise exception 'Explicit isolated Workshop preview guard required; no changes made';
 end if;
 if not exists(select 1 from elf_resolution_private.config where singleton and enabled and season='2027-01' and window_mode='uk-midnight'
  and tier_bps=array[10000,20000,30000,40000,50000,100000] and streak_step_bps=0) then
  raise exception 'Approved January policy must already be applied';
 end if;
 update elf_resolution_private.config set starts_at=least(starts_at,clock_timestamp()) where singleton;
end $preview$;
