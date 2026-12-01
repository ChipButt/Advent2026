
create schema if not exists elf_team_private;
revoke all on schema elf_team_private from public, anon, authenticated;
grant usage on schema elf_team_private to authenticated;
create table elf_team_private.flags (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null unique references public.profiles(id) on delete cascade,
 name text not null,
 design jsonb not null,
 listed boolean not null default true,
 code text not null unique default upper(encode(extensions.gen_random_bytes(4),'hex')),
 updated_at timestamptz not null default now()
);
create table elf_team_private.members (
 player_id uuid primary key references public.profiles(id) on delete cascade,
 flag_id uuid not null references elf_team_private.flags(id) on delete cascade
);
create index on elf_team_private.members(flag_id);
create table elf_team_private.code_limits (
 player_id uuid primary key references public.profiles(id) on delete cascade,
 window_start timestamptz not null default now(),
 attempts integer not null default 0
);
alter table elf_team_private.flags enable row level security;
alter table elf_team_private.members enable row level security;
alter table elf_team_private.code_limits enable row level security;
revoke all on all tables in schema elf_team_private from public, anon, authenticated;
create function elf_team_private.flag_info(f elf_team_private.flags, viewer uuid) returns jsonb
language sql stable set search_path='' as $$
 select jsonb_build_object('id',f.id,'name',f.name,'design',f.design,'listed',f.listed,'owner',f.owner_id=viewer)
 || case when f.owner_id=viewer then jsonb_build_object('code',f.code) else '{}'::jsonb end
$$;
revoke all on function elf_team_private.flag_info(elf_team_private.flags,uuid) from public, anon, authenticated;
create function elf_team_private.manage(p_action text,p_payload jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); f elf_team_private.flags; own elf_team_private.flags; current_flag jsonb; own_flag jsonb; results jsonb; nm text; chk text; joined text; d jsonb; k text; code_input text; n integer; q text; target uuid; 
begin
 if u is null or not exists(select 1 from public.profiles where id=u) then raise exception 'Sign in as a competitor.' using errcode='42501'; end if;
 if p_action not in ('current','browse','create','update','fly','join','leave') then raise exception 'Unknown flag action.' using errcode='22023'; end if;
 if p_action in ('create','update','fly','join','leave') then perform pg_advisory_xact_lock(hashtextextended(u::text,71)); end if;
 if p_action in ('create','update') then
  nm:=btrim(normalize(coalesce(p_payload->>'name',''), NFKC));
  if char_length(nm) not between 3 and 28 or nm !~ '^[[:alnum:]][[:alnum:] ._''’-]*[[:alnum:]]$' then raise exception 'Choose a team name of 3–28 characters.' using errcode='22023'; end if;
  chk:=regexp_replace(translate(lower(nm),'013457@$','oieastas'),'[^[:alnum:]]+',' ','g');
  joined:=regexp_replace(chk,'[^[:alnum:]]','','g');
  if chk ~ '(^| )(fuck[[:alpha:]]*|shit[[:alpha:]]*|bitch[[:alpha:]]*|cunt[[:alpha:]]*|asshole[[:alpha:]]*|wanker[[:alpha:]]*|twat[[:alpha:]]*|dick|dickhead|cock|piss[[:alpha:]]*|bastard[[:alpha:]]*|slut[[:alpha:]]*|whore[[:alpha:]]*|nigg[[:alpha:]]*|fagg[[:alpha:]]*|retard[[:alpha:]]*|nazi[[:alpha:]]*|pedo[[:alpha:]]*|paedo[[:alpha:]]*)( |$)' or joined ~ '(fuck|motherf[[:alpha:]]*cker|shit|bitch|asshole|dickhead|wanker|nigger|nigga|faggot|paedophile|pedophile)' or joined ~ '^(cunt|twat|slut|whore|cock|dick|piss|nazi)[0-9]*$' then raise exception 'Choose a different team name.' using errcode='22023'; end if;
  d:=p_payload->'design';
  if jsonb_typeof(d) is distinct from 'object' then raise exception 'Invalid flag design.' using errcode='22023'; end if;
  if (select count(*) from jsonb_object_keys(d))<>6 or coalesce(d->>'shape','') not in ('rectangle','swallowtail','pennant','shield') or coalesce(d->>'pattern','') not in ('solid','horizontal','vertical','diagonal','checks','cross','chevron','border') or coalesce(d->>'symbol','') not in ('none','star','snowflake','tree','gift','crown','bell','heart','candy','mountain','moon') then raise exception 'Invalid flag design.' using errcode='22023'; end if;
  foreach k in array array['primary','secondary','emblem'] loop
   if coalesce(d->>k,'') !~ '^#[0-9a-fA-F]{6}$' then raise exception 'Invalid flag colour.' using errcode='22023'; end if;
  end loop;
  if jsonb_typeof(p_payload->'listed') is distinct from 'boolean' then raise exception 'Choose a sharing setting.' using errcode='22023'; end if;
  if p_action='create' then
   if exists(select 1 from elf_team_private.flags where owner_id=u) then raise exception 'Edit your existing team flag instead.' using errcode='22023'; end if;
   insert into elf_team_private.flags(owner_id,name,design,listed) values(u,nm,d,(p_payload->>'listed')::boolean) returning * into f;
   insert into elf_team_private.members(player_id,flag_id) values(u,f.id) on conflict(player_id) do update set flag_id=excluded.flag_id;
  else
   update elf_team_private.flags set name=nm,design=d,listed=(p_payload->>'listed')::boolean,updated_at=now() where owner_id=u returning * into f;
   if not found then raise exception 'Only the flag creator can edit it.' using errcode='42501'; end if;
  end if;
 elsif p_action='fly' then
  target:=(p_payload->>'id')::uuid;
  select * into f from elf_team_private.flags where id=target and (listed or owner_id=u or exists(select 1 from elf_team_private.members where player_id=u and flag_id=target));
  if not found then raise exception 'This flag is private or unavailable.' using errcode='42501'; end if;
  insert into elf_team_private.members(player_id,flag_id) values(u,f.id) on conflict(player_id) do update set flag_id=excluded.flag_id;
 elsif p_action='join' then
  code_input:=upper(regexp_replace(coalesce(p_payload->>'code',''),'[^a-fA-F0-9]','','g'));
  if length(code_input)<>8 then return jsonb_build_object('error','Enter the eight-character team code.'); end if;
  insert into elf_team_private.code_limits(player_id,attempts) values(u,1)
   on conflict(player_id) do update set attempts=case when elf_team_private.code_limits.window_start<now()-interval '1 minute' then 1 else elf_team_private.code_limits.attempts+1 end,window_start=case when elf_team_private.code_limits.window_start<now()-interval '1 minute' then now() else elf_team_private.code_limits.window_start end returning attempts into n;
  if n>10 then return jsonb_build_object('error','Too many attempts. Try again in a minute.'); end if;
  select * into f from elf_team_private.flags where code=code_input;
  if not found then return jsonb_build_object('error','Team code not recognised.'); end if;
  insert into elf_team_private.members(player_id,flag_id) values(u,f.id) on conflict(player_id) do update set flag_id=excluded.flag_id;
 elsif p_action='leave' then
  delete from elf_team_private.members where player_id=u;
 end if;
 select elf_team_private.flag_info(t,u) into current_flag from elf_team_private.members m join elf_team_private.flags t on t.id=m.flag_id where m.player_id=u;
 select elf_team_private.flag_info(t,u) into own_flag from elf_team_private.flags t where owner_id=u;
 if p_action='browse' then
  q:=left(btrim(coalesce(p_payload->>'search','')),60);
  select coalesce(jsonb_agg(x.info),'[]'::jsonb) into results from (select elf_team_private.flag_info(t,u) info from elf_team_private.flags t where t.listed and (q='' or strpos(lower(t.name),lower(q))>0) order by lower(t.name),t.id limit 100) x;
 end if;
 return jsonb_build_object('current',current_flag,'owned',own_flag,'flags',coalesce(results,'[]'::jsonb));
end
$$;
revoke all on function elf_team_private.manage(text,jsonb) from public,anon,authenticated;
grant execute on function elf_team_private.manage(text,jsonb) to authenticated;
create function public.elf_team_flags(p_action text,p_payload jsonb default '{}'::jsonb) returns jsonb
language sql security invoker set search_path='' as $$select elf_team_private.manage(p_action,p_payload)$$;
revoke all on function public.elf_team_flags(text,jsonb) from public,anon,authenticated;
grant execute on function public.elf_team_flags(text,jsonb) to authenticated;
-- Preserve all original ranking logic and columns. Only append safe display artwork.
do $$
declare v text; def text;
begin
 foreach v in array array['event_standings','overall_standings'] loop
  select pg_get_viewdef(('public.'||v)::regclass,true) into def;
  def:=regexp_replace(def,';\s*$','');
  execute format('create or replace view public.%I as select original.*, (select jsonb_build_object(''id'',f.id,''name'',f.name,''design'',f.design) from elf_team_private.members m join elf_team_private.flags f on f.id=m.flag_id where m.player_id=original.player_id) as team_flag from (%s) original',v,def);
 end loop;
end $$;
notify pgrst,'reload schema';
