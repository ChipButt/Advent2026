-- Letter Sort: continuous, server-authoritative matched mailroom.
-- Legacy capped attempts keep their original challenge, state, score and payout.
begin;
-- A separate private receipt table avoids altering the original receipt
-- constraints or any other game's 110-action contract. Game state permits
-- higher sequence numbers ONLY when the new Letter Sort rule is pinned.
create table elf_arcade_private.letter_endurance_receipts(
 attempt_id uuid not null references elf_arcade_private.attempts(id) on delete cascade,
 request_id uuid not null,seq integer not null check(seq>=1),
 action_hash bytea not null check(octet_length(action_hash)=32),
 primary key(attempt_id,request_id),unique(attempt_id,seq)
);
alter table elf_arcade_private.letter_endurance_receipts enable row level security;
revoke all on elf_arcade_private.letter_endurance_receipts from public,anon,authenticated,service_role;
alter table elf_arcade_private.action_state drop constraint action_state_seq_check;
alter table elf_arcade_private.action_state add constraint action_state_seq_check
 check(seq>=0 and (seq<=110 or coalesce(secret->>'rules'='letter-endurance-v2',false)));
create function elf_arcade_private.letter_new_endurance() returns jsonb language sql immutable set search_path='' as $$
 select (elf_arcade_private.letter_new()-'max_letters')||jsonb_build_object('rules','letter-endurance-v2')
$$;
create function elf_arcade_private.letter_is_endurance(r elf_arcade_private.attempts) returns boolean language sql immutable set search_path='' as $$
 select coalesce(r.validator='letter-sort-v1' and r.challenge->>'rules'='letter-endurance-v2',false)
$$;
-- All state and award computation remains authoritative. Extend the inactivity
-- lease after an accepted action; this is not a game duration or payout trigger.
do $patch$
declare p record;src text;target regprocedure;occ int;
begin
 for p in select * from (values
 ('elf_arcade_private.indexed_game(text)',1,
  $o$and v<>'ski-endurance-replay-v2'$o$,
  $n$and v<>'ski-endurance-replay-v2' and v<>'letter-sort-v1'$n$),
 ('elf_arcade_private.fixed_level_complete(elf_arcade_private.attempts,boolean,integer)',1,
  $o$idx>elf_arcade_private.fixed_level_count(r.validator)$o$,
  $n$idx>(case when r.validator='letter-sort-v1' and not elf_arcade_private.letter_is_endurance(r) then 3 else elf_arcade_private.fixed_level_count(r.validator) end)$n$),
 ('elf_arcade_private.ranked_week_challenge(text,text,timestamptz)',1,
  $o$elsif p_validator='letter-sort-v1' then secret:=elf_arcade_private.letter_new();$o$,
  $n$elsif p_validator='letter-sort-v1' then secret:=elf_arcade_private.letter_new_endurance();$n$),
 ('elf_arcade_private.letter_step(jsonb,jsonb,timestamptz)',1,
  $o$if stamps<=0 or ok>=30 then$o$,
  $n$if stamps<=0 or (s->>'rules' is distinct from 'letter-endurance-v2' and ok>=30) then$n$),
 ('elf_arcade_private.letter_issue(jsonb,timestamptz)',1,
  $o$greatest(1400,5200-(lvl-1)*320)$o$,
  $n$(case when s->>'rules'='letter-endurance-v2' then greatest(1400,5200-(least(lvl,30)-1)*240) else greatest(1400,5200-(lvl-1)*320) end)$n$),
 ('public.elf_arcade_action(uuid,uuid,jsonb)',1,
  $o$if st.seq>=110 then$o$,
  $n$if st.seq>=110 and not elf_arcade_private.letter_is_endurance(r) then$n$),
 ('public.elf_arcade_action(uuid,uuid,jsonb)',1,
  $o$select * into prev from elf_arcade_private.action_receipts where attempt_id=r.id and request_id=p_request_id;$o$,
  $n$if elf_arcade_private.letter_is_endurance(r) then
   select * into prev from elf_arcade_private.letter_endurance_receipts where attempt_id=r.id and request_id=p_request_id;
  else
   select * into prev from elf_arcade_private.action_receipts where attempt_id=r.id and request_id=p_request_id;
  end if;$n$),
 ('public.elf_arcade_action(uuid,uuid,jsonb)',1,
  $o$insert into elf_arcade_private.action_receipts values(r.id,p_request_id,st.seq,h);$o$,
  $n$if elf_arcade_private.letter_is_endurance(r) then
   insert into elf_arcade_private.letter_endurance_receipts values(r.id,p_request_id,st.seq,h);
   update elf_arcade_private.attempts set expires_at=greatest(expires_at,ts+interval '2 hours') where id=r.id returning * into r;
  else
   insert into elf_arcade_private.action_receipts values(r.id,p_request_id,st.seq,h);
  end if;$n$),
 ('elf_arcade_private.fair_puzzle_points(elf_arcade_private.attempts,jsonb,integer,boolean)',1,
  $o$begin
 if$o$,
  $n$begin
 if elf_arcade_private.letter_is_endurance(r) and r.reward_policy='score-v4' then
  return case when eligible is true and p_score>=0 then p_score/350 else 0 end;
 end if;
 if$n$),
 ('public.elf_arcade_level_leaderboard(text,int,bigint)',1,
  $o$where r.game_id=g.id and r.status='finished' and$o$,
  $n$where r.game_id=g.id and r.status='finished' and (g.id<>'santa-letter-sort' or elf_arcade_private.letter_is_endurance(r)) and$n$),
 ('elf_arcade_private.finish_receipt(elf_arcade_private.attempts)',2,
  $o$and (r.game_id<>'tiny-ski-run' or t.validator=r.validator)$o$,
  $n$and (r.validator<>'letter-sort-v1' or elf_arcade_private.letter_is_endurance(r)=elf_arcade_private.letter_is_endurance(t)) and (r.game_id<>'tiny-ski-run' or t.validator=r.validator)$n$)
 ) as x(sig,n,o,nw)
 loop
  target:=to_regprocedure(p.sig);if target is null then raise exception 'Letter endurance prerequisite missing: %',p.sig;end if;
  src:=pg_get_functiondef(target);occ:=(length(src)-length(replace(src,p.o,'')))/length(p.o);
  if occ<>p.n then raise exception 'Letter endurance migration incompatible % expected % found %',p.sig,p.n,occ;end if;
  execute replace(src,p.o,p.nw);
 end loop;
end $patch$;
-- Preserve each existing private weekly seed; upgrade only future/current
-- challenge templates. Previously issued attempts are untouched.
update elf_arcade_private.ranked_week_challenges
set challenge=(challenge-'max_letters')||jsonb_build_object('rules','letter-endurance-v2'),
 initial_secret=(initial_secret-'max_letters')||jsonb_build_object('rules','letter-endurance-v2')
where game_id='santa-letter-sort' and validator='letter-sort-v1'
 and week_start>=elf_arcade_private.uk_week(now()) and challenge->>'rules' is distinct from 'letter-endurance-v2';
revoke all on function elf_arcade_private.letter_new_endurance(),elf_arcade_private.letter_is_endurance(elf_arcade_private.attempts) from public,anon,authenticated,service_role;
commit;
