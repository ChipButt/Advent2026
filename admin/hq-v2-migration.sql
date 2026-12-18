-- Admin HQ V2. Run only after the Village schema is installed.
-- No player data is migrated or copied. Each project owns its own records.
begin;
create table if not exists elf_admin_private.app_release_observations (
 player_id uuid not null references public.profiles(id) on delete cascade,
 session_id uuid not null,
 release text not null check (length(release) between 1 and 160),
 device_mode text not null check(device_mode in ('installed','browser')),
 seen_at timestamptz not null default now(),
 primary key(player_id,session_id)
);
alter table elf_admin_private.app_release_observations enable row level security;
revoke all on elf_admin_private.app_release_observations from public,anon,authenticated;
create index if not exists app_release_observations_seen on elf_admin_private.app_release_observations(player_id,seen_at desc);
create or replace function elf_admin_private.report_release(p_release text,p_mode text)
returns boolean language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid(); s uuid;
begin
 if a is null or auth.jwt()->>'session_id' is null then raise exception 'Sign in required' using errcode='42501'; end if;
 s:=(auth.jwt()->>'session_id')::uuid;
 if not exists(select 1 from auth.sessions x where x.id=s and x.user_id=a and (x.not_after is null or x.not_after>now())) or not exists(select 1 from public.profiles where id=a) then raise exception 'Session unavailable' using errcode='42501';end if;
 if p_release is null or length(p_release) not between 1 and 160 or p_release !~ '^[A-Za-z0-9._:+-]+$' or p_mode is null or p_mode not in ('installed','browser') then raise exception 'Invalid release'; end if;
 insert into elf_admin_private.app_release_observations(player_id,session_id,release,device_mode,seen_at) values(a,s,p_release,p_mode,now())
 on conflict(player_id,session_id) do update set release=excluded.release,device_mode=excluded.device_mode,seen_at=excluded.seen_at
 where app_release_observations.release is distinct from excluded.release or app_release_observations.device_mode is distinct from excluded.device_mode or app_release_observations.seen_at<now()-interval '4 minutes';
 return true;
end $$;
create or replace function public.elf_report_app_release(p_release text,p_mode text) returns boolean language sql security invoker set search_path='' as $$select elf_admin_private.report_release(p_release,p_mode)$$;
create or replace function elf_admin_private.hq_v2_profile(p_player uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
begin
 perform elf_admin_private.require_admin();
 if not exists(select 1 from public.profiles where id=p_player) then raise exception 'Competitor unavailable';end if;
 return jsonb_build_object(
 'avatar',(select avatar_config from public.profiles where id=p_player),
 'companion',(select jsonb_build_object('species',species,'appearance',appearance,'adopted_at',adopted_at) from elf_village_private.companions where player_id=p_player),
 'cottage',(select jsonb_build_object('design',design,'updated_at',updated_at) from elf_village_private.cottages where player_id=p_player),
 'inventory',coalesce((select jsonb_agg(jsonb_build_object('item',i.item,'quantity',i.quantity,'category',c.category) order by c.category,i.item) from elf_village_private.shop_inventory i join elf_village_private.shop_catalog c using(item) where i.player_id=p_player),'[]'::jsonb),
 'companion_wardrobe',coalesce((select jsonb_agg(jsonb_build_object('item',item,'purchased_at',purchased_at) order by item) from elf_village_private.wardrobe where player_id=p_player),'[]'::jsonb),
 'gifts',coalesce((select jsonb_agg(to_jsonb(g) order by g.created_at desc) from (select item,contents,cost,created_at,opened_at from elf_village_private.player_gifts where recipient=p_player order by created_at desc limit 50) g),'[]'::jsonb),
 'versions',coalesce((select jsonb_agg(to_jsonb(v) order by v.seen_at desc) from (select release,device_mode,seen_at from elf_admin_private.app_release_observations where player_id=p_player order by seen_at desc limit 30) v),'[]'::jsonb),
 'catalog',coalesce((select jsonb_agg(jsonb_build_object('item',item,'category',category,'reusable',reusable) order by category,item) from elf_village_private.shop_catalog where price>0 and (category<>'clothes' or split_part(item,':',4)<>'')),'[]'::jsonb)
 );
end $$;
create or replace function public.elf_admin_hq_v2_profile(p_player uuid) returns jsonb language sql security invoker set search_path='' as $$select elf_admin_private.hq_v2_profile(p_player)$$;
create or replace function elf_admin_private.hq_v2_versions()
returns jsonb language plpgsql security definer set search_path='' as $$
begin
 perform elf_admin_private.require_admin();
 return coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'name',p.display_name,'sessions',coalesce(v.sessions,'[]'::jsonb)) order by p.display_name) from public.profiles p left join lateral (select jsonb_agg(jsonb_build_object('release',x.release,'mode',x.device_mode,'seen_at',x.seen_at) order by x.seen_at desc) sessions from (select release,device_mode,seen_at from elf_admin_private.app_release_observations where player_id=p.id order by seen_at desc limit 30) x) v on true),'[]'::jsonb);
end $$;
create or replace function public.elf_admin_hq_v2_versions() returns jsonb language sql security invoker set search_path='' as $$select elf_admin_private.hq_v2_versions()$$;
create or replace function elf_admin_private.hq_v2_gift(p_player uuid,p_item text,p_qty integer,p_request uuid)
returns boolean language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_admin_private.require_admin(); q jsonb; g elf_village_private.player_gifts%rowtype;
begin
 if p_player is null or p_player=a or p_request is null or p_item is null or length(p_item)>150 or p_qty is null or p_qty not between 1 and 20 then raise exception 'Invalid gift';end if;
 if not exists(select 1 from public.profiles where id=a) then raise exception 'Organiser profile unavailable';end if;
 perform pg_advisory_xact_lock(hashtextextended(least(a,p_player)::text,715));
 perform pg_advisory_xact_lock(hashtextextended(greatest(a,p_player)::text,715));
 select * into g from elf_village_private.player_gifts where id=p_request;
 if found then
   if g.sender is distinct from a or g.recipient is distinct from p_player or g.item is distinct from p_item or g.contents is distinct from jsonb_build_object(p_item,p_qty) or g.cost<>0 then raise exception 'Request already used';end if;
   return true;
 end if;
 -- Single item gifts only; use the same validation as the player gift system.
 if p_item like 'bundle:%' then raise exception 'Select individual items';end if;
 q:=elf_village_private.gift_quote(p_player,p_item,p_qty);
 insert into elf_village_private.player_gifts(id,sender,recipient,item,contents,cost) values(p_request,a,p_player,p_item,q->'contents',0);
 return true;
end $$;
create or replace function public.elf_admin_hq_v2_gift(p_player uuid,p_item text,p_qty integer,p_request uuid) returns boolean language sql security invoker set search_path='' as $$select elf_admin_private.hq_v2_gift(p_player,p_item,p_qty,p_request)$$;
revoke all on function elf_admin_private.report_release(text,text),elf_admin_private.hq_v2_profile(uuid),elf_admin_private.hq_v2_versions(),elf_admin_private.hq_v2_gift(uuid,text,integer,uuid),public.elf_report_app_release(text,text),public.elf_admin_hq_v2_profile(uuid),public.elf_admin_hq_v2_versions(),public.elf_admin_hq_v2_gift(uuid,text,integer,uuid) from public,anon,authenticated;
grant execute on function elf_admin_private.report_release(text,text),elf_admin_private.hq_v2_profile(uuid),elf_admin_private.hq_v2_versions(),elf_admin_private.hq_v2_gift(uuid,text,integer,uuid),public.elf_report_app_release(text,text),public.elf_admin_hq_v2_profile(uuid),public.elf_admin_hq_v2_versions(),public.elf_admin_hq_v2_gift(uuid,text,integer,uuid) to authenticated;
commit;
