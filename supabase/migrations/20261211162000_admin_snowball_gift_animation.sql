-- Existing adjustments were already reflected in player balances. Do not replay historical gifts.
alter table elf_admin_private.snowball_adjustments add column gift_shown_at timestamptz;
update elf_admin_private.snowball_adjustments set gift_shown_at=now() where gift_shown_at is null;
CREATE OR REPLACE FUNCTION elf_admin_private.winter_sync()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$ declare a uuid; d date:=(now() at time zone 'Europe/London')::date; st integer; r record; awards jsonb; begin
 a:=elf_family_private.current_competitor();
 if not elf_admin_private.winter_enabled() then return jsonb_build_object('enabled',false); end if;
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 -- Exactly one starter grant per competitor; no preview or pre-release credit.
 perform elf_admin_private.winter_credit(a,'starter','initial',5);
 perform elf_admin_private.winter_refund_expired(a);
 st:=(elf_admin_private.winter_track_visit()->>'streak')::integer;
 if st>0 and d>=(select (enabled_at at time zone 'Europe/London')::date from elf_admin_private.winter_gate where singleton) and d>(select (created_at at time zone 'Europe/London')::date from elf_admin_private.winter_credits where player_id=a and kind='starter' and source='initial') then
 perform elf_admin_private.winter_credit(a,'visit',d::text,least(st,5));
 end if;
 for r in select id from public.race_attempts where player_id=a and status='finished' and result is not null and ended_at >= (select enabled_at from elf_admin_private.winter_gate where singleton) and not exists(select 1 from elf_admin_private.winter_credits where player_id=a and kind='official' and source=race_attempts.id::text) loop perform elf_admin_private.winter_credit(a,'official',r.id::text,5); end loop;
 awards:=elf_admin_private.winter_awards(a);
 insert into elf_admin_private.winter_collection_reveals(player_id,initial_awards,revealed_at)
 values(a,awards->'earned',case when jsonb_array_length(awards->'earned')=0 then now() else null end)
 on conflict(player_id) do nothing;
 return awards||jsonb_build_object('initial_collection',(select initial_awards from elf_admin_private.winter_collection_reveals where player_id=a and revealed_at is null),'enabled',true,'balance',coalesce((select balance from elf_admin_private.snowball_wallets where player_id=a),0),'streak',coalesce(st,0),'server_time',now(),'daily_gift',(select jsonb_build_object('kind',kind,'source',source,'amount',amount,'streak',coalesce(st,0)) from elf_admin_private.winter_credits where player_id=a and shown_at is null and ((kind='visit' and source=d::text) or (kind='starter' and (created_at at time zone 'Europe/London')::date=d)) order by case when kind='starter' then 0 else 1 end limit 1),
 'event_rewards',coalesce((select jsonb_agg(jsonb_build_object('kind',kind,'source',source,'amount',amount) order by created_at,kind,source) from (select kind,source,amount,created_at from elf_admin_private.winter_credits where player_id=a and kind in ('practice','official') and shown_at is null union all select 'admin'::text,request_id::text,delta,created_at from elf_admin_private.snowball_adjustments where player_id=a and delta>0 and gift_shown_at is null) rewards),'[]'::jsonb),
 'hits',coalesce((select jsonb_object_agg(target,splats) from (select target,jsonb_agg(hit order by created_at) splats from (select target,hit,created_at,row_number() over(partition by target order by created_at desc) n from elf_admin_private.winter_shots where hit is not null and wiped_at is null) h where n<=60 group by target) z),'{}'::jsonb),
 'incoming',coalesce((select jsonb_agg(jsonb_build_object('id',sender,'name',display_name,'count',n,'key',latest) order by latest desc) from (select s.sender,p.display_name,count(*) n,max(s.resolved_at) latest from elf_admin_private.winter_shots s join public.profiles p on p.id=s.sender where s.target=a and s.hit is not null and s.seen_at is null and s.wiped_at is null group by s.sender,p.display_name) i),'[]'::jsonb),
 'featured_all',coalesce((select jsonb_object_agg(player_id,jsonb_build_object('collection',collection,'milestone',milestone)) from elf_admin_private.winter_featured),'{}'::jsonb));
end $function$
;
CREATE OR REPLACE FUNCTION elf_admin_private.winter_ack_rewards(p_rewards jsonb)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a uuid:=elf_admin_private.winter_actor();
begin
 if jsonb_typeof(p_rewards) is distinct from 'array' then return false; end if;
 if jsonb_array_length(p_rewards)>500 then return false; end if;
 update elf_admin_private.winter_credits c set shown_at=coalesce(c.shown_at,now())
 where c.player_id=a and c.kind in ('practice','official') and exists (select 1 from jsonb_array_elements(p_rewards) q where q->>'kind'=c.kind and q->>'source'=c.source);
 update elf_admin_private.snowball_adjustments g set gift_shown_at=coalesce(g.gift_shown_at,now()) where g.player_id=a and g.delta>0 and exists (select 1 from jsonb_array_elements(p_rewards) q where q->>'kind'='admin' and q->>'source'=g.request_id::text);
 return true;
end $function$
;
