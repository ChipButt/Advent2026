-- New featured starts receive only snowballs; old active and completed rows
-- retain their exact prior policy/receipts. The per-day snowball rate and cap
-- are unchanged. New runs retain their start-pinned currency across rollover.
begin;
alter table elf_arcade_private.attempts add column weekly_exclusive boolean not null default false;
create function elf_arcade_private.pin_weekly_exclusive() returns trigger language plpgsql security definer set search_path='' as $$
begin
 new.weekly_exclusive:=new.reward_kind='snowball';
 return new;
end $$;
create trigger pin_weekly_exclusive before insert on elf_arcade_private.attempts for each row execute function elf_arcade_private.pin_weekly_exclusive();
-- Patch exact existing implementation, preserving all validators, eligibility,
-- indexed/fixed-level progression, raw scoring and wallet safety guards.
do $patch$
declare p record;src text;target regprocedure;occ int;
begin
 for p in select * from (values
 ('elf_arcade_private.complete_ranked(elf_arcade_private.attempts,integer,jsonb,timestamp with time zone,boolean)',1,$o$if weekly and gross>0 and elf_arcade_private.uk_week(r.started_at)=elf_arcade_private.uk_week(ts)$o$,$n$if weekly and gross>0 and (r.weekly_exclusive or elf_arcade_private.uk_week(r.started_at)=elf_arcade_private.uk_week(ts))$n$),
 ('elf_arcade_private.complete_ranked(elf_arcade_private.attempts,integer,jsonb,timestamp with time zone,boolean)',1,$o$values(r.id,a,ts,d,'ticket',n);
 if weekly then insert into elf_arcade_private.weekly_bonus_receipts values(r.id,a,ts,d,b);end if;
 if n>0 then perform elf_admin_private.winter_credit(a,'arcade',r.id::text,n);end if;$o$,$n$values(r.id,a,ts,d,case when r.weekly_exclusive then 'snowball' else 'ticket' end,case when r.weekly_exclusive then b else n end);
 if weekly and not r.weekly_exclusive then insert into elf_arcade_private.weekly_bonus_receipts values(r.id,a,ts,d,b);end if;
 if not r.weekly_exclusive and n>0 then perform elf_admin_private.winter_credit(a,'arcade',r.id::text,n);end if;$n$),
 ('elf_arcade_private.reward_descriptor(elf_arcade_private.attempts)',1,$o$' Tickets for a qualifying completed run.') end$o$,$n$' Tickets for a qualifying completed run.') end||case when r.weekly_exclusive then jsonb_build_object('reward_currency','snowball','weekly_exclusive',true,'summary','1 Snowball per 10 points.','daily_cap',10) else '{}'::jsonb end$n$),
 ('elf_arcade_private.attempt_state(elf_arcade_private.attempts)',1,$o$'weekly_bonus',r.reward_kind='snowball','ticket_reward',true$o$,$n$'weekly_bonus',r.reward_kind='snowball' and not r.weekly_exclusive,'ticket_reward',not r.weekly_exclusive$n$),
 ('public.elf_arcade_catalog()',1,$o$(select elf_arcade_private.current_arcade_catalog_policy(id,validator) from elf_arcade_private.games where id=w)$o$,$n$(select elf_arcade_private.current_arcade_catalog_policy(id,validator)||jsonb_build_object('reward_currency','snowball','weekly_exclusive',true,'summary','1 Snowball per 10 points.','daily_cap',10) from elf_arcade_private.games where id=w)$n$),
 ('public.elf_arcade_catalog()',1,$o$'reward_kind','snowball','bonus',true,'daily_cap',10$o$,$n$'reward_kind','snowball','bonus',false,'exclusive',true,'daily_cap',10$n$),
 ('public.elf_arcade_catalog()',1,$o$'bonus_relation','matches_earned_tickets_up_to_daily_cap'$o$,$n$'bonus_relation','exclusive_currency_up_to_daily_cap'$n$)
 ) as x(sig,n,old_text,new_text)
 loop
 target:=to_regprocedure(p.sig);if target is null then raise exception 'Weekly reward prerequisite missing %',p.sig;end if;
 src:=pg_get_functiondef(target);occ:=(length(src)-length(replace(src,p.old_text,'')))/length(p.old_text);
 if occ<>p.n then raise exception 'Weekly reward migration incompatible: % expected % got %',p.sig,p.n,occ;end if;
 execute replace(src,p.old_text,p.new_text);
 end loop;
end $patch$;
revoke all on function elf_arcade_private.pin_weekly_exclusive() from public,anon,authenticated,service_role;
commit;
