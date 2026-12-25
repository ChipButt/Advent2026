-- Fixed, server-issued 36-piece medium picture challenge with actual snap trace.
begin;
update elf_arcade_private.games set validator='jigsaw-v1',ranked_enabled=false,score_unit='ms',ranking='asc',min_ms=25000,reason='Awaiting validated jigsaw integration.' where id='jigsaw';
create function elf_arcade_private.jigsaw_challenge() returns jsonb language sql volatile set search_path='' as $$
 select jsonb_build_object('version',1,'grid',6,'picture',(array['medium-market','medium-baking','medium-fireplace','medium-ballet-backstage','medium-boxing-day-walk','medium-carol-singers','medium-chestnut-cart','medium-choir-rehearsal','medium-christmas-greenhouse','medium-florists-bench','medium-harbour-lights','medium-ice-rink','medium-lighthouse-christmas','medium-orchard-wassail','medium-paper-chain-party','medium-parcel-bicycle','medium-pottery-studio','medium-snowy-bandstand','medium-stained-glass-window','medium-station-platform','medium-toyshop-window','medium-tree-farm','medium-winter-picnic','medium-wrapping-table'])[1+floor(random()*24)::int],'seed',gen_random_uuid()::text,'tokens',(select jsonb_agg(gen_random_uuid()::text) from generate_series(1,36)))
$$;
create function elf_arcade_private.jigsaw_validate(c jsonb,t jsonb) returns boolean language plpgsql immutable set search_path='' as $$
declare p jsonb;id int;rr int;cc int;x int;y int;used int[]:='{}';token text;
begin
 if jsonb_array_length(t)<>36 then return false;end if;
 for p in select value from jsonb_array_elements(t) loop
  if jsonb_typeof(p) is distinct from 'array' or jsonb_array_length(p)<>5 or jsonb_typeof(p->0) is distinct from 'string' then return false;end if;
  token:=p->>0;
  if length(token)<>36 or not elf_arcade_private.valid_int(p->1,0,5) or not elf_arcade_private.valid_int(p->2,0,5) then return false;end if;
  if jsonb_typeof(p->3) is distinct from 'number' or jsonb_typeof(p->4) is distinct from 'number' or (p->>3)!~'^-?[0-9]{1,3}$' or (p->>4)!~'^-?[0-9]{1,3}$' then return false;end if;
  rr:=(p->>1)::int;cc:=(p->>2)::int;x:=(p->>3)::int;y:=(p->>4)::int;id:=rr*6+cc;
  if id=any(used) or c->'tokens'->>id is distinct from token or x*x+y*y>241*241 then return false;end if;
  used:=array_append(used,id);
 end loop;
 return cardinality(used)=36;
end $$;
create or replace function elf_arcade_private.challenge(v text) returns jsonb language plpgsql volatile set search_path='' as $$
begin
 case v when 'mahjong-v1' then return elf_arcade_private.mahjong_challenge();
 when 'star-battle-v1' then return elf_arcade_private.star_challenge();
 when 'potion-sort-v1' then return elf_arcade_private.potion_challenge();
 when 'ice-links-v1' then return elf_arcade_private.ice_challenge();
 when 'arrow-escape-v1' then return elf_arcade_private.arrow_challenge();
 when 'shift-maze-v1' then return elf_arcade_private.maze_challenge();
 when 'jigsaw-v1' then return elf_arcade_private.jigsaw_challenge();
 else raise exception 'Ranked validation unavailable';end case;
end $$;
-- Bound every accepted value before parsing; malformed input cannot cause an unlimited replay loop.
create or replace function elf_arcade_private.validate(v text,c jsonb,t jsonb) returns boolean language plpgsql immutable set search_path='' as $$
declare b jsonb; pair jsonb;i int;j int; f int; g int; p jsonb; s jsonb; d jsonb; stars int[]:='{}'; old int; n int; x int; y int;
begin
 if t is null or octet_length(t::text)>8192 or jsonb_typeof(t) is distinct from 'array' then return false;end if;
 if v='jigsaw-v1' then return elf_arcade_private.jigsaw_validate(c,t);
 elsif v='shift-maze-v1' then return elf_arcade_private.maze_validate(c,t);
 elsif v='ice-links-v1' then return elf_arcade_private.ice_validate(c,t);
 elsif v='arrow-escape-v1' then return elf_arcade_private.arrow_validate(c,t);
 elsif v='mahjong-v1' then
  b:=c->'tiles';
  if jsonb_array_length(t)<>18 then return false;end if;
  for pair in select value from jsonb_array_elements(t) loop
   if jsonb_typeof(pair) is distinct from 'array' then return false;end if;
   if jsonb_array_length(pair)<>2 or not elf_arcade_private.valid_int(pair->0,0,35) or not elf_arcade_private.valid_int(pair->1,0,35) then return false;end if;
   i:=(pair->>0)::int;j:=(pair->>1)::int;
   if i=j or not elf_arcade_private.mahjong_free(b,i) or not elf_arcade_private.mahjong_free(b,j) then return false;end if;
   select (value->>'face')::int into f from jsonb_array_elements(b) where (value->>'id')::int=i;
   select (value->>'face')::int into g from jsonb_array_elements(b) where (value->>'id')::int=j;
   if f is distinct from g then return false;end if;
   select coalesce(jsonb_agg(value),'[]'::jsonb) into b from jsonb_array_elements(b) where (value->>'id')::int not in(i,j);
  end loop;
  return jsonb_array_length(b)=0;
 elsif v='star-battle-v1' then
  n:=(c->>'n')::int;b:=c->'a';
  if jsonb_array_length(t)<>n then return false;end if;
  for p in select value from jsonb_array_elements(t) loop
   if not elf_arcade_private.valid_int(p,0,n*n-1) then return false;end if;
   i:=p::text::int;
   foreach old in array stars loop
    if i/n=old/n or i%n=old%n or b->i=b->old or (abs(i/n-old/n)<=1 and abs(i%n-old%n)<=1) then return false;end if;
   end loop;
   stars:=array_append(stars,i);
  end loop;
  return true;
 elsif v='potion-sort-v1' then
  b:=c->'bottles';
  if jsonb_array_length(t) not between 1 and 100 then return false;end if;
  for pair in select value from jsonb_array_elements(t) loop
   if jsonb_typeof(pair) is distinct from 'array' then return false;end if;
   if jsonb_array_length(pair)<>2 or not elf_arcade_private.valid_int(pair->0,0,5) or not elf_arcade_private.valid_int(pair->1,0,5) then return false;end if;
   i:=(pair->>0)::int;j:=(pair->>1)::int;s:=b->i;d:=b->j;
   x:=jsonb_array_length(s);y:=jsonb_array_length(d);
   if i=j or x=0 or y>=4 then return false;end if;
   p:=s->(x-1);
   if y>0 and d->(y-1)<>p then return false;end if;
   -- Maximal pours, like the native engine.
   while x>0 and y<4 and s->(x-1)=p loop
    s:=s-(x-1);d:=d||p;x:=x-1;y:=y+1;
   end loop;
   b:=jsonb_set(jsonb_set(b,array[i::text],s),array[j::text],d);
  end loop;
  for p in select value from jsonb_array_elements(b) loop
   if jsonb_array_length(p)<>0 and (jsonb_array_length(p)<>4 or not (p->0=p->1 and p->0=p->2 and p->0=p->3)) then return false;end if;
  end loop;
  return true;
 end if;
 return false;
end $$;
revoke all on all functions in schema elf_arcade_private from public,anon,authenticated,service_role;
commit;