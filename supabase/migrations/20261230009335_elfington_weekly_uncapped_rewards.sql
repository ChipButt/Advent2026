-- All new featured runs are exclusive snowballs with the full verified 10:1
-- conversion and no daily earning ceiling. Existing active/historical pins,
-- receipts and balances retain the exact cap or prior dual-currency behavior.
begin;
-- The old 10-per-receipt CHECK would reject a valid larger featured award.
-- Both currencies retain only the existing absolute wallet storage bound.
alter table elf_arcade_private.receipts drop constraint receipts_amount_check;
alter table elf_arcade_private.receipts add constraint receipts_amount_check check(amount between 0 and 1000000);
alter table elf_arcade_private.attempts add column weekly_uncapped boolean not null default false;
create function elf_arcade_private.pin_weekly_uncapped() returns trigger language plpgsql security definer set search_path='' as $$
begin
 new.weekly_uncapped:=new.reward_kind='snowball';
 return new;
end $$;
create trigger pin_weekly_uncapped before insert on elf_arcade_private.attempts for each row execute function elf_arcade_private.pin_weekly_uncapped();
do $patch$
declare p record;src text;target regprocedure;occ int;
begin
 for p in select * from (values
 ('elf_arcade_private.complete_ranked(elf_arcade_private.attempts,integer,jsonb,timestamp with time zone,boolean)',1,$o$select greatest(0,least(gross,10-coalesce(sum(amount),0)::int)) into b from (
    select amount from elf_arcade_private.receipts where player_id=a and uk_day=d and kind='snowball'
    union all select amount from elf_arcade_private.weekly_bonus_receipts where player_id=a and uk_day=d
  ) q;$o$,$n$if r.weekly_uncapped then b:=greatest(0,gross);else
  select greatest(0,least(gross,10-coalesce(sum(amount),0)::int)) into b from (
    select amount from elf_arcade_private.receipts where player_id=a and uk_day=d and kind='snowball'
    union all select amount from elf_arcade_private.weekly_bonus_receipts where player_id=a and uk_day=d
  ) q;
  end if;$n$),
 ('elf_arcade_private.reward_descriptor(elf_arcade_private.attempts)',1,$o$'summary','1 Snowball per 10 points.','daily_cap',10) else '{}'::jsonb end$o$,$n$'summary','1 Snowball per 10 points.','daily_cap',case when r.weekly_uncapped then null::integer else 10 end)||case when r.weekly_uncapped then jsonb_build_object('weekly_uncapped',true) else '{}'::jsonb end else '{}'::jsonb end$n$),
 ('public.elf_arcade_catalog()',1,$o$'daily_caps',jsonb_build_object('tickets',null::integer,'snowballs',10)$o$,$n$'daily_caps',jsonb_build_object('tickets',null::integer,'snowballs',null::integer)$n$),
 ('public.elf_arcade_catalog()',1,$o$'reward_kind','snowball','bonus',false,'exclusive',true,'daily_cap',10$o$,$n$'reward_kind','snowball','bonus',false,'exclusive',true,'uncapped',true,'daily_cap',null::integer$n$),
 ('public.elf_arcade_catalog()',1,$o$'summary','1 Snowball per 10 points.','daily_cap',10$o$,$n$'summary','1 Snowball per 10 points.','daily_cap',null::integer,'weekly_uncapped',true$n$),
 ('public.elf_arcade_catalog()',1,$o$'bonus_relation','exclusive_currency_up_to_daily_cap'$o$,$n$'bonus_relation','exclusive_currency'$n$)
 ) as x(sig,n,old_text,new_text)
 loop
 target:=to_regprocedure(p.sig);if target is null then raise exception 'Uncapped weekly prerequisite missing %',p.sig;end if;
 src:=pg_get_functiondef(target);occ:=(length(src)-length(replace(src,p.old_text,'')))/length(p.old_text);
 if occ<>p.n then raise exception 'Uncapped weekly migration incompatible: % expected % got %',p.sig,p.n,occ;end if;
 execute replace(src,p.old_text,p.new_text);
 end loop;
end $patch$;
revoke all on function elf_arcade_private.pin_weekly_uncapped() from public,anon,authenticated,service_role;
commit;
