-- Additional January evidence capabilities. Remain entirely disabled until an
-- owner-approved activation migration sets threshold/eligibility and reward policy.
begin;
alter table elf_resolution_private.catalog drop constraint catalog_evidence_kind_check;
alter table elf_resolution_private.catalog add constraint catalog_evidence_kind_check check(evidence_kind in ('visit','own-care','gift','shot','guest-care','wellness','gym','sauna','kitchen','new-visit'));
update elf_resolution_private.catalog set title='Be kinder to animals',ready=true where key='guest-companion-care';
insert into elf_resolution_private.catalog(key,title,evidence_kind,metric,ready) values
 ('meet-new-people','Meet new people','new-visit','distinct-target',true);
create index if not exists resolution_visit_history_idx on elf_village_private.award_activity(player_id,target,created_at) where kind='visit';
create or replace function elf_resolution_private.record_at(p_actor uuid,p_kind text,p_id text,p_action text,p_target uuid,p_at timestamptz)
returns void language plpgsql security definer set search_path='' as $$
declare cfg elf_resolution_private.config; sel elf_resolution_private.selections; c elf_resolution_private.catalog; d date:=(p_at at time zone 'Europe/London')::date;
begin
 if p_actor is null or not elf_resolution_private.running(p_at) then return;end if;
 -- Only the existing validated visit, gift, owned companion, and spent-ammo hooks call this.
 if not ((p_kind='visit' and p_action='visit' and p_target is not null and p_actor<>p_target)
  or (p_kind='own-care' and p_action in ('pet','eat','play') and p_target is not null)
  or (p_kind='gift' and p_action='sent' and p_target is not null and p_actor<>p_target)
  or (p_kind='new-visit' and p_action='visit' and p_target is not null and p_actor<>p_target)
  or (p_kind='guest-care' and p_action in ('pet','eat','play') and p_target is not null and p_actor<>p_target)
  or (p_kind='shot' and p_action in ('hit','miss') and p_target is not null and p_actor<>p_target) or (p_kind='gym' and p_action in ('run','lift','jump') and p_target is null) or (p_kind='sauna' and p_action='relax' and p_target is null) or (p_kind='kitchen' and p_action='recipe' and p_target is null)) then return;end if;
 select * into cfg from elf_resolution_private.config where singleton;
 select * into sel from elf_resolution_private.selections where player_id=p_actor and season=cfg.season;
 if not found or p_at<sel.chosen_at then return;end if;
 if not exists(select 1 from elf_resolution_private.catalog where key=any(sel.keys) and eligible and ready and evidence_kind=p_kind) then return;end if;
 -- Existing producers already hold the same actor advisory lock. This also
 -- serializes concurrent trusted activity and ticket settlement.
 perform pg_advisory_xact_lock(hashtextextended(p_actor::text,715));
 insert into elf_resolution_private.evidence values(p_actor,cfg.season,p_kind,p_id,p_action,p_target,p_at,d) on conflict do nothing;
 if not found then return;end if;
 for c in select * from elf_resolution_private.catalog where key=any(sel.keys) and eligible and ready and evidence_kind=p_kind loop
  if elf_resolution_private.progress(p_actor,cfg.season,c.key,d,sel.chosen_at,p_at)>=c.threshold then
   insert into elf_resolution_private.completions values(p_actor,cfg.season,c.key,d,p_at,p_at+interval '2 hours') on conflict do nothing;
  end if;
 end loop;
end $$;

-- Query server-recorded visits, including those predating January. Eligibility
-- is at the moment of the first visit, not inferred from a client timer.
create or replace function elf_resolution_private.visit_evidence()
returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.kind='visit' then
  perform elf_resolution_private.record_at(new.player_id,'visit',new.activity_key,'visit',new.target,clock_timestamp());
  if not exists(select 1 from elf_village_private.award_activity v where v.player_id=new.player_id and v.kind='visit' and v.target=new.target and v.activity_key<>new.activity_key and v.created_at>=new.created_at-interval '7 days' and v.created_at<=new.created_at) then
   perform elf_resolution_private.record_at(new.player_id,'new-visit',new.activity_key,'visit',new.target,clock_timestamp());
  end if;
 end if;
 return new;
end $$;

-- Only a validated visit to an active player with a real companion permits
-- visitor care. No target owner data, wallet or companion state is changed.
create function elf_resolution_private.guest_care(p_actor uuid,p_action text,p_id uuid,p_target uuid)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 if p_actor is null or p_target is null or p_target=p_actor or p_id is null or p_action not in ('pet','eat','play') then return false;end if;
 if not exists(select 1 from public.profiles p join elf_village_private.companions c on c.player_id=p.id where p.id=p_target and c.resident_id is not null and elf_admin_private.moderation_state(p.id)->>'status'='active') then return false;end if;
 if not exists(select 1 from elf_village_private.award_activity v where v.player_id=p_actor and v.kind='visit' and v.target=p_target and v.created_at>=clock_timestamp()-interval '1 hour') then return false;end if;
 perform elf_resolution_private.record_at(p_actor,'guest-care',p_id::text,p_action,p_target,clock_timestamp());
 return true;
end $$;
do $patch$
declare f text; old text:='return true;end if;raise exception ''Invalid achievement action'';end';
begin
 f:=pg_get_functiondef('elf_village_private.award_action(text,text,uuid,uuid)'::regprocedure);
 if length(f)-length(replace(f,old,''))<>length(old) then raise exception 'Guest care evidence hook no longer matches';end if;
 execute replace(f,old,'return true;elsif p_kind=''guest-care'' then return elf_resolution_private.guest_care(a,p_action,p_id,p_target);end if;raise exception ''Invalid achievement action'';end');
end $patch$;

revoke all on function elf_resolution_private.guest_care(uuid,text,uuid,uuid) from public,anon,authenticated,service_role;
commit;
