-- Disabled private deterministic Kitchen replay. Recipe and geometry inputs
-- are pinned to the reviewed December 30 integrated Wellness source.
begin;
create table elf_resolution_private.kitchen_catalog(
 base_id text not null, diet text not null check(diet in ('meat','vegetarian','vegan')),
 variant_id text not null, targets text[] not null check(cardinality(targets)=6),
 primary key(base_id,diet)
);
create table elf_resolution_private.kitchen_ingredients(
 ordinal int primary key, id text unique not null, family int not null
);
-- Exact recipe JS sha256 81e8dc37788898f0092da5eadcf44e52a4ae73c1568cb661a34462e3597e80c2
insert into elf_resolution_private.kitchen_catalog values
('chicken-leek-pie','meat','chicken-leek-pie',array['chicken','leek','potato','peas','carrot','milk']),
('chicken-leek-pie','vegetarian','chicken-leek-pie-vegetarian',array['mushroom','leek','potato','butterbeans','carrot','milk']),
('chicken-leek-pie','vegan','chicken-leek-pie-vegan',array['butterbeans','leek','potato','peas','carrot','plant-milk']),
('cottage-pie','meat','cottage-pie',array['beef','potato','lentils','carrot','onion','peas']),
('cottage-pie','vegetarian','cottage-pie-vegetarian',array['veg-mince','potato','lentils','carrot','onion','peas']),
('cottage-pie','vegan','cottage-pie-vegan',array['lentils','potato','mushroom','carrot','onion','peas']),
('tomato-lentil-bolognese','vegetarian','tomato-lentil-bolognese',array['lentils','spaghetti','carrot','onion','mushroom','tomato']),
('tomato-lentil-bolognese','vegan','tomato-lentil-bolognese',array['lentils','spaghetti','carrot','onion','mushroom','tomato']),
('chicken-fajitas','meat','chicken-fajitas',array['chicken','pepper','onion','wrap','yogurt','lettuce']),
('chicken-fajitas','vegetarian','chicken-fajitas-vegetarian',array['halloumi','pepper','onion','wrap','yogurt','beans']),
('chicken-fajitas','vegan','chicken-fajitas-vegan',array['beans','pepper','onion','wrap','plant-yogurt','lettuce']),
('baked-fish-chips','meat','baked-fish-chips',array['fish','potato','peas','bread','egg','lemon']),
('baked-fish-chips','vegetarian','baked-fish-chips-vegetarian',array['tofu','potato','peas','bread','egg','lemon']),
('baked-fish-chips','vegan','baked-fish-chips-vegan',array['tofu','potato','peas','bread','plant-milk','lemon']),
('veggie-chilli','vegetarian','veggie-chilli',array['beans','tomato','pepper','onion','rice','corn']),
('veggie-chilli','vegan','veggie-chilli',array['beans','tomato','pepper','onion','rice','corn']),
('turkey-meatballs','meat','turkey-meatballs',array['turkey','spaghetti','tomato','onion','carrot','oats']),
('turkey-meatballs','vegetarian','turkey-meatballs-vegetarian',array['veg-mince','mushroom','spaghetti','tomato','onion','egg']),
('turkey-meatballs','vegan','turkey-meatballs-vegan',array['lentils','spaghetti','tomato','onion','carrot','oats']),
('sausage-bean-casserole','meat','sausage-bean-casserole',array['sausage','butterbeans','carrot','onion','tomato','potato']),
('sausage-bean-casserole','vegetarian','sausage-bean-casserole-vegetarian',array['veg-sausage','butterbeans','carrot','onion','tomato','potato']),
('sausage-bean-casserole','vegan','sausage-bean-casserole-vegan',array['vegan-sausage','butterbeans','carrot','onion','tomato','potato']),
('tuna-pasta-bake','meat','tuna-pasta-bake',array['tuna','pasta','broccoli','corn','milk','cheese']),
('tuna-pasta-bake','vegetarian','tuna-pasta-bake-vegetarian',array['chickpeas','pasta','broccoli','corn','milk','cheese']),
('tuna-pasta-bake','vegan','tuna-pasta-bake-vegan',array['chickpeas','pasta','broccoli','corn','plant-milk','vegan-cheese']),
('veggie-cottage-pie','vegetarian','veggie-cottage-pie',array['lentils','mushroom','potato','onion','carrot','peas']),
('veggie-cottage-pie','vegan','veggie-cottage-pie-vegan',array['lentils','mushroom','potato','onion','carrot','peas']),
('chicken-tikka-tray','meat','chicken-tikka-tray',array['chicken','cauliflower','potato','yogurt','pepper','onion']),
('chicken-tikka-tray','vegetarian','chicken-tikka-tray-vegetarian',array['paneer','cauliflower','potato','yogurt','pepper','onion']),
('chicken-tikka-tray','vegan','chicken-tikka-tray-vegan',array['tofu','cauliflower','potato','plant-yogurt','pepper','onion']),
('vegetable-fried-rice','vegetarian','vegetable-fried-rice',array['rice','egg','carrot','peas','spring-onion','corn']),
('vegetable-fried-rice','vegan','vegetable-fried-rice-vegan',array['rice','tofu','carrot','peas','spring-onion','corn']),
('chickpea-spinach-curry','vegetarian','chickpea-spinach-curry',array['chickpeas','spinach','tomato','onion','rice','yogurt']),
('chickpea-spinach-curry','vegan','chickpea-spinach-curry-vegan',array['chickpeas','spinach','tomato','onion','rice','plant-yogurt']),
('salmon-potato-tray','meat','salmon-potato-tray',array['salmon','potato','broccoli','green-beans','lemon','onion']),
('salmon-potato-tray','vegetarian','salmon-potato-tray-vegetarian',array['halloumi','potato','broccoli','green-beans','lemon','onion']),
('salmon-potato-tray','vegan','salmon-potato-tray-vegan',array['tofu','potato','broccoli','green-beans','lemon','onion']),
('breakfast-frittata','vegetarian','breakfast-frittata',array['egg','potato','pepper','spinach','onion','cheese']),
('breakfast-frittata','vegan','breakfast-frittata-vegan',array['chickpea-flour','potato','pepper','spinach','onion','vegan-cheese']),
('chicken-noodle-stirfry','meat','chicken-noodle-stirfry',array['chicken','noodles','broccoli','carrot','pepper','spring-onion']),
('chicken-noodle-stirfry','vegetarian','chicken-noodle-stirfry-vegetarian',array['egg','noodles','broccoli','carrot','pepper','spring-onion']),
('chicken-noodle-stirfry','vegan','chicken-noodle-stirfry-vegan',array['tofu','noodles','broccoli','carrot','pepper','spring-onion']),
('bean-jacket-potatoes','vegetarian','bean-jacket-potatoes',array['potato','beans','tomato','onion','cheese','corn']),
('bean-jacket-potatoes','vegan','bean-jacket-potatoes-vegan',array['potato','beans','tomato','onion','vegan-cheese','corn']),
('wholemeal-pitta-pizzas','vegetarian','wholemeal-pitta-pizzas',array['pitta','passata','mozzarella','pepper','mushroom','corn']),
('wholemeal-pitta-pizzas','vegan','wholemeal-pitta-pizzas-vegan',array['pitta','passata','vegan-cheese','pepper','mushroom','corn']),
('beef-bean-tacos','meat','beef-bean-tacos',array['beef','beans','wrap','lettuce','tomato','yogurt']),
('beef-bean-tacos','vegetarian','beef-bean-tacos-vegetarian',array['veg-mince','beans','wrap','lettuce','tomato','yogurt']),
('beef-bean-tacos','vegan','beef-bean-tacos-vegan',array['lentils','beans','wrap','lettuce','tomato','plant-yogurt']),
('lemony-bean-couscous','vegetarian','lemony-bean-couscous',array['couscous','chickpeas','courgette','pepper','onion','lemon']),
('lemony-bean-couscous','vegan','lemony-bean-couscous',array['couscous','chickpeas','courgette','pepper','onion','lemon']),
('macaroni-cauliflower','vegetarian','macaroni-cauliflower',array['pasta','cauliflower','milk','cheese','peas','bread']),
('macaroni-cauliflower','vegan','macaroni-cauliflower-vegan',array['pasta','cauliflower','plant-milk','vegan-cheese','peas','bread']),
('minestrone-bread','vegetarian','minestrone-bread',array['beans','carrot','celery','tomato','pasta','courgette']),
('minestrone-bread','vegan','minestrone-bread',array['beans','carrot','celery','tomato','pasta','courgette']),
('pork-apple-mash','meat','pork-apple-mash',array['pork','apple','potato','carrot','green-beans','onion']),
('pork-apple-mash','vegetarian','pork-apple-mash-vegetarian',array['veg-sausage','apple','potato','carrot','green-beans','onion']),
('pork-apple-mash','vegan','pork-apple-mash-vegan',array['tofu','apple','potato','carrot','green-beans','onion']),
('sweet-potato-black-bean-burgers','vegetarian','sweet-potato-black-bean-burgers',array['sweet-potato','beans','oats','egg','bread','lettuce']),
('sweet-potato-black-bean-burgers','vegan','sweet-potato-black-bean-burgers-vegan',array['sweet-potato','beans','oats','flaxseed','bread','lettuce']),
('tomato-mozzarella-orzo','vegetarian','tomato-mozzarella-orzo',array['pasta','tomato','spinach','mozzarella','courgette','onion']),
('tomato-mozzarella-orzo','vegan','tomato-mozzarella-orzo-vegan',array['pasta','tomato','spinach','vegan-cheese','courgette','onion']),
('salmon-fishcakes','meat','salmon-fishcakes',array['salmon','potato','peas','egg','bread','lemon']),
('salmon-fishcakes','vegetarian','salmon-fishcakes-vegetarian',array['cheese','potato','peas','egg','bread','lemon']),
('salmon-fishcakes','vegan','salmon-fishcakes-vegan',array['chickpeas','potato','peas','flaxseed','bread','lemon']),
('chicken-veg-soup','meat','chicken-veg-soup',array['chicken','carrot','leek','celery','barley','peas']),
('chicken-veg-soup','vegetarian','chicken-veg-soup-vegetarian',array['butterbeans','carrot','leek','celery','barley','peas']),
('chicken-veg-soup','vegan','chicken-veg-soup-vegan',array['butterbeans','carrot','leek','celery','barley','peas']),
('veggie-shepherd-bake','vegetarian','veggie-shepherd-bake',array['chickpeas','squash','carrot','onion','tomato','oats']),
('veggie-shepherd-bake','vegan','veggie-shepherd-bake-vegan',array['chickpeas','squash','carrot','onion','tomato','oats']),
('banana-oat-pancakes','vegetarian','banana-oat-pancakes',array['banana','oats','egg','milk','yogurt','berries']),
('banana-oat-pancakes','vegan','banana-oat-pancakes-vegan',array['banana','oats','flour','plant-milk','plant-yogurt','berries']),
('apple-oat-crumble','vegetarian','apple-oat-crumble',array['apple','oats','flour','yogurt','lemon','berries']),
('apple-oat-crumble','vegan','apple-oat-crumble-vegan',array['apple','oats','flour','plant-yogurt','lemon','berries']),
('chicken-hummus-pittas','meat','chicken-hummus-pittas',array['chicken','pitta','chickpeas','cucumber','carrot','lettuce']),
('chicken-hummus-pittas','vegetarian','chicken-hummus-pittas-vegetarian',array['feta','pitta','chickpeas','cucumber','carrot','lettuce']),
('chicken-hummus-pittas','vegan','chicken-hummus-pittas-vegan',array['pepper','pitta','chickpeas','cucumber','carrot','lettuce']);
insert into elf_resolution_private.kitchen_ingredients values
(1,'chicken',3),
(2,'leek',7),
(3,'potato',8),
(4,'peas',5),
(5,'carrot',-1),
(6,'milk',0),
(7,'mushroom',-1),
(8,'butterbeans',5),
(9,'plant-milk',0),
(10,'beef',3),
(11,'lentils',5),
(12,'onion',7),
(13,'veg-mince',3),
(14,'spaghetti',12),
(15,'tomato',13),
(16,'pepper',13),
(17,'wrap',11),
(18,'yogurt',0),
(19,'lettuce',10),
(20,'halloumi',1),
(21,'beans',5),
(22,'plant-yogurt',0),
(23,'fish',4),
(24,'bread',11),
(25,'egg',-1),
(26,'lemon',14),
(27,'tofu',-1),
(28,'rice',6),
(29,'corn',5),
(30,'turkey',3),
(31,'oats',6),
(32,'sausage',2),
(33,'veg-sausage',2),
(34,'vegan-sausage',2),
(35,'tuna',4),
(36,'pasta',12),
(37,'broccoli',10),
(38,'cheese',1),
(39,'chickpeas',5),
(40,'vegan-cheese',1),
(41,'cauliflower',10),
(42,'paneer',1),
(43,'spring-onion',7),
(44,'spinach',10),
(45,'salmon',4),
(46,'green-beans',9),
(47,'chickpea-flour',6),
(48,'noodles',12),
(49,'pitta',11),
(50,'passata',13),
(51,'mozzarella',1),
(52,'couscous',6),
(53,'courgette',9),
(54,'celery',7),
(55,'pork',3),
(56,'apple',14),
(57,'sweet-potato',8),
(58,'flaxseed',6),
(59,'barley',6),
(60,'squash',8),
(61,'banana',14),
(62,'berries',14),
(63,'flour',6),
(64,'cucumber',9),
(65,'feta',1);
create table elf_resolution_private.kitchen_sessions(
 id uuid primary key default gen_random_uuid(),
 player_id uuid not null references public.profiles(id) on delete cascade,
 season text not null, uk_day date not null, started_at timestamptz not null, checked_at timestamptz not null,
 base_id text not null, diet text not null, variant_id text not null,
 geometry int[] not null, trace jsonb not null default '[]'::jsonb,
 last_seq int not null default 0, last_ms double precision not null default 0,
 status text not null default 'active' check(status in ('active','closed','complete')),
 foreign key(base_id,diet) references elf_resolution_private.kitchen_catalog(base_id,diet)
);
create unique index kitchen_one_active on elf_resolution_private.kitchen_sessions(player_id) where status='active';
create index kitchen_actor_day on elf_resolution_private.kitchen_sessions(player_id,uk_day);
create unique index kitchen_once_base on elf_resolution_private.kitchen_sessions(player_id,base_id) where status='complete';
alter table elf_resolution_private.kitchen_catalog enable row level security;
alter table elf_resolution_private.kitchen_ingredients enable row level security;
alter table elf_resolution_private.kitchen_sessions enable row level security;
revoke all on elf_resolution_private.kitchen_catalog,elf_resolution_private.kitchen_ingredients,elf_resolution_private.kitchen_sessions from public,anon,authenticated,service_role;
-- Preserve original private receiver; only terminal replay calls kitchen producer.
do $$
declare f text;
begin
 f:=pg_get_functiondef('elf_resolution_private.record_at(uuid,text,text,text,uuid,timestamptz)'::regprocedure);
 if strpos(f,'p_kind=''sauna'' and p_action=''relax'' and p_target is null)) then return;end if;')=0 then raise exception 'Wellness receiver changed';end if;
 execute replace(f,'p_kind=''sauna'' and p_action=''relax'' and p_target is null)) then return;end if;',
 'p_kind=''sauna'' and p_action=''relax'' and p_target is null) or (p_kind=''kitchen'' and p_action=''recipe'' and p_target is null)) then return;end if;');
 -- A new Gym/Sauna session closes Kitchen, under the same owner lock.
 f:=pg_get_functiondef('elf_resolution_private.wellness_start_at(uuid,text,timestamptz)'::regprocedure);
 if strpos(f,'update elf_resolution_private.wellness_sessions set status=''closed''')=0 then raise exception 'Wellness start changed';end if;
 execute replace(f,'update elf_resolution_private.wellness_sessions set status=''closed''','update elf_resolution_private.kitchen_sessions set status=''closed'',trace=''[]''::jsonb where player_id=p_actor and status=''active''; update elf_resolution_private.wellness_sessions set status=''closed''');
end $$;
-- Geometry [viewport width, viewport height, board width, board height, pot
-- width, pot height, item width, pot bottom]. Fixed CSS paint dimensions rather
-- than arbitrary client mouth/collision radius. Browser geometry is still not
-- hardware-attested; accept only bounded responsive layouts.
create function elf_resolution_private.kitchen_geometry(p int[])
returns boolean language sql immutable set search_path='' as $$
 select coalesce(array_ndims(p)=1 and array_lower(p,1)=1 and cardinality(p)=8 and array_position(p,null) is null
 and p[1] between 280 and 1200 and p[2] between 350 and 1600
 and p[3] between greatest(220,least(p[1]-80,320)) and least(p[1],700)
 and p[4] between 130 and p[2]
 and p[5]=case when p[1]<=340 then 94 else 112 end
 and p[6]=case when p[1]<=340 then 69 else 82 end
 and p[7]=round(greatest(46,least(60,p[1]*.15)))::int
 and p[8]=case when p[1]<=340 then 6 else 7 end,false)
$$;
create function elf_resolution_private.kitchen_start_at(p_actor uuid,p_base text,p_diet text,p_variant text,p_geo int[],p_at timestamptz)
returns jsonb language plpgsql security definer set search_path='' as $$
declare id uuid;
begin
 if p_actor is null or not elf_resolution_private.kitchen_geometry(p_geo) then return jsonb_build_object('accepted',false,'reason','geometry');end if;
 perform pg_advisory_xact_lock(hashtextextended(p_actor::text,715));
 if not elf_resolution_private.wellness_available(p_actor,'kitchen',p_at) then return jsonb_build_object('accepted',false,'reason','unavailable');end if;
 if not exists(select 1 from elf_resolution_private.kitchen_catalog where base_id=p_base and diet=p_diet and variant_id=p_variant) then return jsonb_build_object('accepted',false,'reason','recipe');end if;
 if exists(select 1 from elf_resolution_private.kitchen_sessions where player_id=p_actor and base_id=p_base and status='complete') then return jsonb_build_object('accepted',false,'reason','recipe-already-earned');end if;
 if (select count(*) from elf_resolution_private.kitchen_sessions where player_id=p_actor and uk_day=(p_at at time zone 'Europe/London')::date)>=120 then return jsonb_build_object('accepted',false,'reason','session-limit');end if;
 update elf_resolution_private.wellness_sessions set status='closed' where player_id=p_actor and status='active';
 update elf_resolution_private.kitchen_sessions set status='closed',trace='[]' where player_id=p_actor and status='active';
 insert into elf_resolution_private.kitchen_sessions(player_id,season,uk_day,started_at,checked_at,base_id,diet,variant_id,geometry)
 select p_actor,season,(p_at at time zone 'Europe/London')::date,p_at,p_at,p_base,p_diet,p_variant,p_geo from elf_resolution_private.config where singleton returning kitchen_sessions.id into id;
 -- Original generator is fixed-seed .137. UUID is a fresh server challenge;
 -- do not randomize the reviewed deterministic ingredient pattern.
 return jsonb_build_object('accepted',true,'session_id',id,'seed',137,'rules','kitchen-exact-v1');
end $$;
-- Recreate original target/decoy schedule, active-list coverage, serial x,
-- collision/culling and 30/60 second terminal rules. No claimed hits accepted.
create function elf_resolution_private.kitchen_replay(p_targets text[],p_geo int[],p_trace jsonb)
returns jsonb language plpgsql stable set search_path='' as $$
declare
 goals int[]:=array[1,2,1,3,2,3]; counts int[]:=array[0,0,0,0,0,0];
 ids text[]:='{}'; spawn_ms int[]:='{}'; xs double precision[]:='{}'; alive bool[]:='{}'; tested bool[]:='{}';
 outside_ids text[]; similar_ids text[]; option_ids text[]; done_ids text[]; pending int[];
 sweet text[]:=array['decoy-cake','decoy-chocolate','decoy-sweets'];
 sn int:=0; ti int:=0; di int:=0; nt int:=0; nd int:=270; idx int; j int; k int; candidate int; best int; best_need int; best_tie int; need int; tie int;
 t double precision; prev double precision:=0; px double precision; cx double precision; cy double precision; frac double precision;
 r double precision:=p_geo[7]::double precision/2; py double precision:=p_geo[4]-p_geo[8]-p_geo[6]*.61::double precision;
 frame jsonb; frames int:=0; total int:=0; misses int:=0; wrong int:=0; terminal bool:=false; selected text;
begin
 if not elf_resolution_private.kitchen_geometry(p_geo) or cardinality(p_targets)<>6 or jsonb_typeof(p_trace)<>'array' or jsonb_array_length(p_trace)<1 or jsonb_array_length(p_trace)>15000 then return jsonb_build_object('valid',false,'reason','shape');end if;
 select array_agg(id order by ordinal) into outside_ids from elf_resolution_private.kitchen_ingredients where not(id=any(p_targets));
 select array_agg(id order by ordinal) into similar_ids from elf_resolution_private.kitchen_ingredients where not(id=any(p_targets)) and family in(select family from elf_resolution_private.kitchen_ingredients where id=any(p_targets));
 for frame in select value from jsonb_array_elements(p_trace) loop
  frames:=frames+1;
  if terminal or jsonb_typeof(frame)<>'array' or jsonb_array_length(frame)<>2 or jsonb_typeof(frame->0)<>'number' or jsonb_typeof(frame->1)<>'number' then return jsonb_build_object('valid',false,'reason','frame');end if;
  t:=(frame->>0)::double precision;px:=(frame->>1)::double precision;
  if t<0 or t>60250 or t<prev or (frames>1 and t=prev) or t-prev>250.000001 or px<0 or px>1 then return jsonb_build_object('valid',false,'reason','time-input');end if;
  prev:=t;
  px:=greatest(p_geo[5]/2.0,least(p_geo[3]-p_geo[5]/2.0,px*p_geo[3]));
  -- Target spawns are processed first at a frame, then all due decoys, then
  -- collision/cull in original insertion order.
  while nt<=t loop
   pending:='{}';
   for j in 1..6 loop if counts[j]<goals[j] then pending:=array_append(pending,j);end if;end loop;
   if cardinality(pending)>0 then
    best:=0;best_need:=-10000;best_tie:=10000;
    for idx in 1..cardinality(pending) loop
     j:=pending[idx];need:=goals[j]-counts[j];
     if sn>0 then for k in 1..sn loop if alive[k] and ids[k]=p_targets[j] then need:=need-1;end if;end loop;end if;
     tie:=(idx-1-(ti%cardinality(pending))+cardinality(pending))%cardinality(pending);
     if need>best_need or (need=best_need and tie<best_tie) then best:=j;best_need:=need;best_tie:=tie;end if;
    end loop;
    ti:=ti+1;sn:=sn+1;ids:=array_append(ids,p_targets[best]);spawn_ms:=array_append(spawn_ms,nt);
    frac:=sn::double precision*.61803398875::double precision+.137::double precision;xs:=array_append(xs,.105::double precision+.79::double precision*(frac-floor(frac)));alive:=array_append(alive,true);tested:=array_append(tested,false);
   end if;
   nt:=nt+2320;
  end loop;
  while nd<=t loop
   done_ids:='{}';for j in 1..6 loop if counts[j]>=goals[j] then done_ids:=array_append(done_ids,p_targets[j]);end if;end loop;
   option_ids:=case when di%5=0 then sweet when di%4=1 and cardinality(done_ids)>0 then done_ids when di%3=0 and coalesce(cardinality(similar_ids),0)>0 then similar_ids else outside_ids end;
   selected:=option_ids[(di*7+3)%cardinality(option_ids)+1];di:=di+1;
   sn:=sn+1;ids:=array_append(ids,selected);spawn_ms:=array_append(spawn_ms,nd);
   frac:=sn::double precision*.61803398875::double precision+.137::double precision;xs:=array_append(xs,.105::double precision+.79::double precision*(frac-floor(frac)));alive:=array_append(alive,true);tested:=array_append(tested,false);nd:=nd+810;
  end loop;
  if sn>0 then for k in 1..sn loop
   if not alive[k] then continue;end if;
   cx:=r+(p_geo[3]-2*r)*xs[k];cy:=-r+(py+r)*((t-spawn_ms[k])/5100);
   if t-spawn_ms[k]>=5100 and not tested[k] then
    tested[k]:=true;j:=coalesce(array_position(p_targets,ids[k]),0);
    if abs(cx-px)<=p_geo[5]*.35::double precision+r*.18::double precision then
     if j=0 or counts[j]>=goals[j] then wrong:=wrong+1;
     else counts[j]:=counts[j]+1;total:=total+1;end if;
     alive[k]:=false;
    elsif j>0 and counts[j]<goals[j] then misses:=misses+1;end if;
   end if;
   if cy-r>p_geo[4] then alive[k]:=false;end if;
  end loop;end if;
  terminal:=(total=12 and t>=30000) or t>=60000;
 end loop;
 return jsonb_build_object('valid',true,'complete',terminal and total=12,'terminal',terminal,'counts',counts,'total',total,'misses',misses,'wrong',wrong,'elapsed_ms',prev,'frames',frames,'spawned',sn);
exception when data_exception then return jsonb_build_object('valid',false,'reason','trace-value');
end $$;
alter table elf_resolution_private.kitchen_sessions add column proof_summary jsonb;
create function elf_resolution_private.kitchen_step_at(p_actor uuid,p_id uuid,p_seq int,p_frames jsonb,p_op text,p_at timestamptz)
returns jsonb language plpgsql security definer set search_path='' as $$
declare s elf_resolution_private.kitchen_sessions; frame jsonb; t double precision; x double precision; last_t double precision; wall double precision; gap double precision; n int; replay jsonb; targets text[]; full_trace jsonb;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_actor::text,715));
 select * into s from elf_resolution_private.kitchen_sessions where id=p_id and player_id=p_actor;
 if not found then return jsonb_build_object('accepted',false,'reason','unknown');end if;
 if s.status='complete' then return jsonb_build_object('accepted',true,'complete',true,'proof',s.proof_summary);end if;
 if s.status<>'active' then return jsonb_build_object('accepted',false,'reason','closed');end if;
 if p_op='cancel' then update elf_resolution_private.kitchen_sessions set status='closed',trace='[]'::jsonb where id=p_id;return jsonb_build_object('accepted',true,'complete',false);end if;
 if p_seq=s.last_seq then return jsonb_build_object('accepted',true,'complete',false,'elapsed_ms',s.last_ms);end if;
 wall:=extract(epoch from (p_at-s.started_at))*1000;gap:=extract(epoch from (p_at-s.checked_at))*1000;
 if not elf_resolution_private.wellness_available(p_actor,'kitchen',p_at) or s.season<>(select season from elf_resolution_private.config where singleton)
 or s.uk_day<>(p_at at time zone 'Europe/London')::date or wall<0 or wall>90000 or gap<100 or gap>6500
 or p_seq is distinct from s.last_seq+1 or p_op is null or p_op not in ('tick','finish')
 or p_frames is null or jsonb_typeof(p_frames)<>'array' or octet_length(p_frames::text)>80000 then
  update elf_resolution_private.kitchen_sessions set status='closed',trace='[]'::jsonb where id=p_id;return jsonb_build_object('accepted',false,'reason','invalid-checkpoint');
 end if;
 n:=jsonb_array_length(p_frames);
 if n>1500 or (n=0 and p_op='tick') or n+jsonb_array_length(s.trace)>15000 then update elf_resolution_private.kitchen_sessions set status='closed',trace='[]'::jsonb where id=p_id;return jsonb_build_object('accepted',false,'reason','trace-size');end if;
 last_t:=s.last_ms;
 for frame in select value from jsonb_array_elements(p_frames) loop
  if jsonb_typeof(frame)<>'array' or jsonb_array_length(frame)<>2 or jsonb_typeof(frame->0)<>'number' or jsonb_typeof(frame->1)<>'number' then
   update elf_resolution_private.kitchen_sessions set status='closed',trace='[]'::jsonb where id=p_id;return jsonb_build_object('accepted',false,'reason','frame');
  end if;
  t:=(frame->>0)::double precision;x:=(frame->>1)::double precision;
  if t<0 or t>60250 or t>wall or t<last_t or (t=last_t and t<>0) or t-last_t>250.000001 or x<0 or x>1 then
   update elf_resolution_private.kitchen_sessions set status='closed',trace='[]'::jsonb where id=p_id;return jsonb_build_object('accepted',false,'reason','time-input');
  end if;
  last_t:=t;
 end loop;
 if wall-last_t>12000 then update elf_resolution_private.kitchen_sessions set status='closed',trace='[]'::jsonb where id=p_id;return jsonb_build_object('accepted',false,'reason','clock-drift');end if;
 full_trace:=s.trace||p_frames;
 if p_op='finish' then
  select c.targets into targets from elf_resolution_private.kitchen_catalog c where c.base_id=s.base_id and c.diet=s.diet and c.variant_id=s.variant_id;
  replay:=elf_resolution_private.kitchen_replay(targets,s.geometry,full_trace);
  if coalesce((replay->>'complete')::boolean,false) then
   update elf_resolution_private.kitchen_sessions set status='complete',trace='[]'::jsonb,proof_summary=replay,checked_at=p_at,last_ms=last_t,last_seq=p_seq where id=p_id;
   perform elf_resolution_private.record_at(p_actor,'kitchen',p_id::text,'recipe',null,p_at);
   return jsonb_build_object('accepted',true,'complete',true,'proof',replay);
  end if;
  update elf_resolution_private.kitchen_sessions set status='closed',trace='[]'::jsonb,proof_summary=replay where id=p_id;
  return jsonb_build_object('accepted',false,'reason','replay-incomplete','proof',replay);
 end if;
 update elf_resolution_private.kitchen_sessions set trace=full_trace,last_ms=last_t,last_seq=p_seq,checked_at=p_at where id=p_id;
 return jsonb_build_object('accepted',true,'complete',false,'elapsed_ms',last_t);
exception when data_exception then
 update elf_resolution_private.kitchen_sessions set status='closed',trace='[]'::jsonb where id=p_id and player_id=p_actor;
 return jsonb_build_object('accepted',false,'reason','trace-value');
end $$;
create function public.elf_kitchen_start(p_base text,p_diet text,p_variant text,p_geometry int[]) returns jsonb language sql security definer set search_path='' as $$
 select elf_resolution_private.kitchen_start_at(elf_arcade_private.actor(),p_base,p_diet,p_variant,p_geometry,clock_timestamp())
$$;
create function public.elf_kitchen_step(p_session_id uuid,p_seq int,p_frames jsonb,p_op text) returns jsonb language sql security definer set search_path='' as $$
 select elf_resolution_private.kitchen_step_at(elf_arcade_private.actor(),p_session_id,p_seq,p_frames,p_op,clock_timestamp())
$$;
revoke all on function elf_resolution_private.kitchen_geometry(int[]),elf_resolution_private.kitchen_start_at(uuid,text,text,text,int[],timestamptz),elf_resolution_private.kitchen_step_at(uuid,uuid,int,jsonb,text,timestamptz),elf_resolution_private.kitchen_replay(text[],int[],jsonb),public.elf_kitchen_start(text,text,text,int[]),public.elf_kitchen_step(uuid,int,jsonb,text) from public,anon,authenticated,service_role;
grant execute on function public.elf_kitchen_start(text,text,text,int[]),public.elf_kitchen_step(uuid,int,jsonb,text) to authenticated;
commit;
