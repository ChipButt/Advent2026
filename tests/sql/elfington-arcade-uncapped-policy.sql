\set ON_ERROR_STOP on
-- Disposable fixture only. Confirm no persistent backend state is affected.
create function public.test_arcade_mahjong(c jsonb) returns jsonb language plpgsql as $$
declare b jsonb:=c->'tiles';t jsonb:='[]';ids int[];f int;begin
 while jsonb_array_length(b)>0 loop
  select array_agg(id order by id) into ids from (
   select (value->>'id')::int id,(value->>'face')::int face from jsonb_array_elements(b)
   where elf_arcade_private.mahjong_free(b,(value->>'id')::int)
  ) q group by face having count(*)=2 limit 1;
  if ids is null then raise exception 'Generated board unsolvable';end if;
  t:=t||jsonb_build_array(to_jsonb(ids));
  select coalesce(jsonb_agg(value),'[]'::jsonb) into b from jsonb_array_elements(b) where not ((value->>'id')::int=any(ids));
 end loop;return t;
end $$;

update elf_admin_private.elfington_currency_gate set workshop_preview=true where singleton;
update elf_arcade_private.gate set workshop_preview=true where singleton;
update elf_arcade_private.games set ranked_enabled=true;
insert into auth.users(id) values('00000000-0000-0000-0000-000000000015');
insert into auth.sessions values('10000000-0000-0000-0000-000000000015','00000000-0000-0000-0000-000000000015',now()+interval '1 day');
insert into public.profiles values('00000000-0000-0000-0000-000000000015','Disposable unlimited-ticket fixture');
insert into elf_arcade_private.weekly(week_start,game_id) values(elf_arcade_private.uk_week(now()),'mahjong') on conflict(week_start) do update set game_id=excluded.game_id;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000015',false),set_config('request.jwt.claim.session_id','10000000-0000-0000-0000-000000000015',false);
-- Prior legitimate abandoned attempts must not block future play.
insert into elf_arcade_private.attempts(player_id,request_id,game_id,validator,challenge,started_at,expires_at,uk_day,reward_kind,reward_amount,status)
select '00000000-0000-0000-0000-000000000015',gen_random_uuid(),'mahjong','mahjong-v1','{}',clock_timestamp()-interval '1 hour',clock_timestamp()+interval '1 hour',(clock_timestamp() at time zone 'Europe/London')::date,'ticket',2,'abandoned' from generate_series(1,60);
create table public.test_arcade_uncapped( attempt_id uuid not null, trace jsonb not null );
grant select on public.test_arcade_uncapped to authenticated;
do $$declare actor uuid:='00000000-0000-0000-0000-000000000015';v jsonb;s jsonb;t jsonb;r jsonb;aid uuid;req uuid;i int;begin
 v:=public.elf_arcade_catalog();
 assert v->>'open'='true',v::text;
 assert v->'daily_caps'='{"tickets":null,"snowballs":10}'::jsonb,v::text;
 assert (select count(*) from jsonb_array_elements(v->'games') g where g->>'ranked'='true' and g->'ticket_cap'='null'::jsonb and g->>'reward_per_clear'='2')=28;
 for i in 1..12 loop
  req:=gen_random_uuid();s:=public.elf_arcade_start('mahjong',req);aid:=(s->>'attempt_id')::uuid;
  assert public.elf_arcade_start('mahjong',req)=s,'idempotent start';
  begin perform public.elf_arcade_start('mahjong',gen_random_uuid());raise exception 'unexpected active start';exception when others then assert sqlerrm='A ranked game is already in progress',sqlerrm;end;
  t:=public.test_arcade_mahjong(s->'challenge');
  update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '30 seconds' where id=aid;
  if i=1 then
   r:=public.elf_arcade_finish(aid,jsonb_set(t,'{1}',t->0));
   assert r->>'status'='invalid_trace',r::text;
   assert not exists(select 1 from elf_arcade_private.receipts where attempt_id=aid),'invalid proof cannot credit';
  end if;
  r:=public.elf_arcade_finish(aid,t);
  assert r->>'status'='finished' and r->>'tickets_awarded'='2',r::text;
  assert (r->>'snowballs_awarded')::int=case when i<=5 then 2 else 0 end,r::text;
  assert public.elf_arcade_finish(aid,t)=r,'retries never credit twice';
 end loop;
 assert (select balance from elf_admin_private.snowball_wallets where player_id=actor)=24;
 assert elf_admin_private.ammo_balance(actor)=10;
 assert (select count(*) from elf_arcade_private.attempts where player_id=actor)=72;
 assert (select count(*) from elf_arcade_private.receipts where player_id=actor)=12;
 assert (select sum(amount) from elf_arcade_private.receipts where player_id=actor and kind='ticket')=24;
 assert (select count(*) from elf_admin_private.winter_credits where kind='arcade' and player_id=actor)=12;
 -- A recent abandoned start still enforces the anti-spam cooldown, not a daily lock.
 s:=public.elf_arcade_start('mahjong',gen_random_uuid());aid:=(s->>'attempt_id')::uuid;
 perform public.elf_arcade_abandon(aid);
 begin perform public.elf_arcade_start('mahjong',gen_random_uuid());raise exception 'unexpected rapid start';exception when others then assert sqlerrm='Please wait before starting another ranked game',sqlerrm;end;
 update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '30 seconds' where id=aid;
 s:=public.elf_arcade_start('mahjong',gen_random_uuid());aid:=(s->>'attempt_id')::uuid;t:=public.test_arcade_mahjong(s->'challenge');
 update elf_arcade_private.attempts set started_at=clock_timestamp()-interval '30 seconds' where id=aid;
 insert into public.test_arcade_uncapped values(aid,t);
end $$;
-- Access remains constrained; direct wallet, private schema and replay commit are not authenticated client APIs.
do $$begin
 assert not has_schema_privilege('authenticated','elf_arcade_private','USAGE');
 assert not has_table_privilege('authenticated','elf_arcade_private.attempts','INSERT');
 assert not has_function_privilege('anon','public.elf_arcade_finish(uuid,jsonb)','EXECUTE');
 assert not has_function_privilege('authenticated','public.elf_arcade_commit_replay(uuid,uuid,uuid,jsonb,integer,integer)','EXECUTE');
end $$;
