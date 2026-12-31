-- Kitchen v2: wrong catches cost one second of the existing 60s budget.
-- Preserve already-open v1 sessions and previously completed recipes unchanged.
alter table elf_resolution_private.kitchen_sessions add column wrong_penalty_ms int not null default 0 check(wrong_penalty_ms in (0,1000));
create function elf_resolution_private.kitchen_replay(p_targets text[],p_geo int[],p_trace jsonb,p_penalty_ms int)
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
  terminal:=(total=12 and t>=30000) or t+wrong*p_penalty_ms>=60000;
 end loop;
 return jsonb_build_object('valid',true,'complete',terminal and total=12,'terminal',terminal,'counts',counts,'total',total,'misses',misses,'wrong',wrong,'elapsed_ms',prev,'frames',frames,'spawned',sn);
exception when data_exception then return jsonb_build_object('valid',false,'reason','trace-value');
end $$;

revoke all on function elf_resolution_private.kitchen_replay(text[],int[],jsonb,int) from public,anon,authenticated,service_role;
-- Same endpoint plus an explicit version; older clients retain their existing contract.
create function public.elf_kitchen_start(p_base text,p_diet text,p_variant text,p_geometry int[],p_rules text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_arcade_private.actor();r jsonb;
begin
 if p_rules is distinct from 'kitchen-exact-v2' then return jsonb_build_object('accepted',false,'reason','unsupported-rules');end if;
 r:=elf_resolution_private.kitchen_start_at(a,p_base,p_diet,p_variant,p_geometry,clock_timestamp());
 if coalesce((r->>'accepted')::boolean,false) then
  update elf_resolution_private.kitchen_sessions set wrong_penalty_ms=1000 where id=(r->>'session_id')::uuid and player_id=a and status='active';
  r:=r||jsonb_build_object('rules','kitchen-exact-v2');
 end if;
 return r;
end $$;
revoke all on function public.elf_kitchen_start(text,text,text,int[],text) from public,anon,authenticated,service_role;
grant execute on function public.elf_kitchen_start(text,text,text,int[],text) to authenticated;
do $$
declare f text;
begin
 f:=pg_get_functiondef('elf_resolution_private.kitchen_step_at(uuid,uuid,int,jsonb,text,timestamptz)'::regprocedure);
 if strpos(f,'elf_resolution_private.kitchen_replay(targets,s.geometry,full_trace)')=0 then raise exception 'Kitchen replay call changed';end if;
 execute replace(f,'elf_resolution_private.kitchen_replay(targets,s.geometry,full_trace)','elf_resolution_private.kitchen_replay(targets,s.geometry,full_trace,s.wrong_penalty_ms)');
end $$;
