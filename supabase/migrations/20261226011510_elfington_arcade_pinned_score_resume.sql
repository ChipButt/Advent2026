-- Keep the attempt-pinned reward policy visible on resume, action ACK and pause view.
begin;
create or replace function elf_arcade_private.action_result(r elf_arcade_private.attempts,ack int default null) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare st elf_arcade_private.action_state;pub jsonb;begin
 select * into st from elf_arcade_private.action_state where attempt_id=r.id;
 if found then
  pub:=case r.validator when 'fleet-v1' then elf_arcade_private.fleet_public(st.secret) when 'word-tiles-v1' then elf_arcade_private.word_public(st.secret) when 'word-salad-v1' then elf_arcade_private.salad_public(st.secret) when 'fourfold-v1' then elf_arcade_private.fourfold_public(st.secret) when 'festive-blocks-v1' then st.secret when 'letter-sort-v1' then st.secret else null end;
 end if;
 return jsonb_build_object('attempt_id',r.id,'game_id',r.game_id,'status',r.status,'reward_policy',elf_arcade_private.reward_descriptor(r),'state',pub,'server_now',clock_timestamp(),'seq',coalesce(st.seq,0),'ack_seq',ack,
 'challenge',case when st.seq is null or st.seq=0 then r.challenge else null end,
 'result',case when r.status='finished' then elf_arcade_private.finish_receipt(r) else null end)
 ||elf_arcade_private.balance(r.player_id);
end $$;
revoke all on function elf_arcade_private.action_result(elf_arcade_private.attempts,int) from public,anon,authenticated,service_role;
commit;
