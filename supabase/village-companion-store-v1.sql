
create schema if not exists elf_village_private;
revoke all on schema elf_village_private from public,anon,authenticated;
create table elf_village_private.companions(
 player_id uuid not null references public.profiles(id) on delete cascade,
 species text not null check(species in ('husky','deer','penguin','fox','polar','owl','hare')),
 appearance jsonb not null default '{}' check(jsonb_typeof(appearance)='object' and octet_length(appearance::text)<=4000),
 adopted_at timestamptz not null default now(),primary key(player_id,species)
);
create table elf_village_private.wardrobe(
 player_id uuid not null references public.profiles(id) on delete cascade,
 item text not null, purchased_at timestamptz not null default now(),primary key(player_id,item)
);
create table elf_village_private.cottages(
 player_id uuid primary key references public.profiles(id) on delete cascade,
 design jsonb not null default '{}' check(jsonb_typeof(design)='object' and octet_length(design::text)<=2000),
 updated_at timestamptz not null default now()
);
alter table elf_village_private.companions enable row level security;
alter table elf_village_private.wardrobe enable row level security;
alter table elf_village_private.cottages enable row level security;
revoke all on all tables in schema elf_village_private from public,anon,authenticated;
create function elf_village_private.store_state(a uuid) returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('balance',coalesce((select balance from elf_admin_private.snowball_wallets where player_id=a),0),'adopted',coalesce((select jsonb_agg(species order by adopted_at) from elf_village_private.companions where player_id=a),'[]'::jsonb),'owned',coalesce((select jsonb_agg(item order by item) from elf_village_private.wardrobe where player_id=a),'[]'::jsonb),'looks',coalesce((select jsonb_object_agg(species,appearance) from elf_village_private.companions where player_id=a),'{}'::jsonb));
$$;
create function public.elf_village_store() returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_admin_private.winter_actor();begin return elf_village_private.store_state(a);end $$;
create function public.elf_village_purchase(p_kind text,p_item text) returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_admin_private.winter_actor(); cost integer; b integer;begin
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 if p_kind='adopt' then
  if p_item not in ('husky','deer','penguin','fox','polar','owl','hare') or p_item is null then raise exception 'Unknown companion';end if;
  if exists(select 1 from elf_village_private.companions where player_id=a and species=p_item) then return elf_village_private.store_state(a);end if;cost:=20;
 elsif p_kind='buy' then
  select v.cost into cost from (values ('neck:plain',4),('neck:bell',5),('neck:star',6),('neck:bow',5),('neck:scarf',7),('neck:tie',7),('dress:santa',8),('dress:beanie',7),('dress:bobble',8),('dress:headbow',5),('dress:holly',4),('dress:lights',10),('dress:baubles',8),('eyewear:round',6),('eyewear:square',6),('eyewear:sunglasses',8),('bodywear:jumper',10),('bodywear:coat',12)) v(item,cost) where v.item=p_item;
  if cost is null then raise exception 'Unknown accessory';end if;
  if exists(select 1 from elf_village_private.wardrobe where player_id=a and item=p_item) then return elf_village_private.store_state(a);end if;
 else raise exception 'Unknown purchase';end if;
 update elf_admin_private.snowball_wallets set balance=balance-cost,updated_at=now() where player_id=a and balance>=cost returning balance into b;
 if not found then raise exception 'Not enough snowballs';end if;
 if p_kind='adopt' then insert into elf_village_private.companions(player_id,species) values(a,p_item);else insert into elf_village_private.wardrobe(player_id,item) values(a,p_item);end if;
 return elf_village_private.store_state(a);
end $$;
create function public.elf_village_save_look(p_species text,p_appearance jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_admin_private.winter_actor();k text;v text;begin
 if p_appearance is null or jsonb_typeof(p_appearance)<>'object' or octet_length(p_appearance::text)>4000 then raise exception 'Invalid companion appearance';end if;
 if not exists(select 1 from elf_village_private.companions where player_id=a and species=p_species) then raise exception 'Companion not adopted';end if;
 for k,v in select key,value from jsonb_each_text(p_appearance) loop
  if k not in ('name','size','manual','eyeMode','eyeL','eyeR','lashes','ears','eyewear','glassesColor','coat','texture','neck','collar','dress','dressColor','bodywear','bodyColor') or char_length(coalesce(v,''))>80 then raise exception 'Invalid companion setting';end if;
  if k in ('neck','dress','eyewear','bodywear') and coalesce(v,'none')<>'none' and not exists(select 1 from elf_village_private.wardrobe where player_id=a and item=k||':'||v) then raise exception 'Accessory not owned';end if;
 end loop;
 update elf_village_private.companions set appearance=p_appearance where player_id=a and species=p_species;
 return elf_village_private.store_state(a);
end $$;
create function public.elf_village_directory() returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_admin_private.winter_actor();begin
 return jsonb_build_object('owner',a,'store',elf_village_private.store_state(a),'players',coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'name',p.display_name,'avatar',p.avatar_config,'cottage',coalesce(c.design,'{}'::jsonb)) order by p.display_name) from public.profiles p left join elf_village_private.cottages c on c.player_id=p.id where elf_admin_private.moderation_state(p.id)->>'status'='active'),'[]'::jsonb));
end $$;
create function public.elf_village_save_cottage(p_design jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_admin_private.winter_actor();k text;v text;begin
 if p_design is null or jsonb_typeof(p_design)<>'object' or octet_length(p_design::text)>2000 then raise exception 'Invalid cottage';end if;
 for k,v in select key,value from jsonb_each_text(p_design) loop
  if not ((k='roof' and v in ('0','1','2','3')) or (k='wall' and v in ('0','1','2','3','4')) or (k='door' and v in ('0','1','2')) or (k='wallStyle' and v in ('plain','panels','brick','stone','logs','planks','shingles'))) then raise exception 'Invalid cottage setting';end if;
 end loop;
 insert into elf_village_private.cottages(player_id,design) values(a,p_design) on conflict(player_id) do update set design=excluded.design,updated_at=now();
 return p_design;
end $$;
revoke all on function elf_village_private.store_state(uuid) from public,anon,authenticated;
revoke all on function public.elf_village_store(),public.elf_village_purchase(text,text),public.elf_village_save_look(text,jsonb),public.elf_village_directory(),public.elf_village_save_cottage(jsonb) from public,anon,authenticated;
grant execute on function public.elf_village_store(),public.elf_village_purchase(text,text),public.elf_village_save_look(text,jsonb),public.elf_village_directory(),public.elf_village_save_cottage(jsonb) to authenticated;
