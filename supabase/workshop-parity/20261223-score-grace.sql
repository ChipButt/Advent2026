-- Workshop only. Mirror the live Christmas Eve completion grace period without changing any attempts.
DO $workshop_grace$
BEGIN
 IF pg_get_functiondef('public.complete_elf_race(uuid,numeric)'::regprocedure) IS DISTINCT FROM $before$CREATE OR REPLACE FUNCTION public.complete_elf_race(p_attempt_id uuid, p_score numeric)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
 v_user uuid := elf_family_private.current_competitor();
 v_row public.race_attempts%rowtype;
 v_today date := (now() at time zone 'Europe/London')::date;
begin
 if v_user is null then raise exception 'Sign in to submit an official result'; end if;
 if p_score is null or p_score='NaN'::numeric or p_score<0 or p_score>1000000000
 then raise exception 'Invalid result';end if;
 select * into v_row from public.race_attempts
 where id=p_attempt_id and player_id=v_user for update;
 if not found then raise exception 'This is not your race attempt';end if;
 if v_row.status<>'started' then raise exception 'This race has already been submitted';end if;
 if v_today>date '2026-12-24' then raise exception 'The Elflympics is now closed';end if;
 if now()-v_row.begun_at>interval '4 hours'
 then raise exception 'The race session has expired';end if;
 update public.race_attempts set status='finished',result=p_score,ended_at=now() where id=v_row.id;
 return jsonb_build_object('saved',true,'result',p_score,'event_day',v_row.event_day);
end;
$function$
$before$ THEN RAISE EXCEPTION 'Workshop scoring function changed since comparison'; END IF;
 EXECUTE $after$CREATE OR REPLACE FUNCTION public.complete_elf_race(p_attempt_id uuid, p_score numeric)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
 v_user uuid := elf_family_private.current_competitor();
 v_row public.race_attempts%rowtype;
 v_today date := (now() at time zone 'Europe/London')::date;
begin
 if v_user is null then raise exception 'Sign in to submit an official result'; end if;
 if p_score is null or p_score='NaN'::numeric or p_score<0 or p_score>1000000000
 then raise exception 'Invalid result';end if;
 select * into v_row from public.race_attempts
 where id=p_attempt_id and player_id=v_user for update;
 if not found then raise exception 'This is not your race attempt';end if;
 if v_row.status<>'started' then raise exception 'This race has already been submitted';end if;
 if v_today>date '2026-12-24' and not coalesce((
  v_row.race_day=date '2026-12-24'
  and v_row.begun_at < (timestamp '2026-12-25 00:00:00' at time zone 'Europe/London')
  and now() < (timestamp '2026-12-25 00:30:00' at time zone 'Europe/London')
 ),false) then raise exception 'The Elflympics is now closed';end if;
 if now()-v_row.begun_at>interval '4 hours'
 then raise exception 'The race session has expired';end if;
 update public.race_attempts set status='finished',result=p_score,ended_at=now() where id=v_row.id;
 return jsonb_build_object('saved',true,'result',p_score,'event_day',v_row.event_day);
end;
$function$
$after$;
 IF pg_get_functiondef('public.complete_elf_race(uuid,numeric)'::regprocedure) IS DISTINCT FROM $after$CREATE OR REPLACE FUNCTION public.complete_elf_race(p_attempt_id uuid, p_score numeric)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
 v_user uuid := elf_family_private.current_competitor();
 v_row public.race_attempts%rowtype;
 v_today date := (now() at time zone 'Europe/London')::date;
begin
 if v_user is null then raise exception 'Sign in to submit an official result'; end if;
 if p_score is null or p_score='NaN'::numeric or p_score<0 or p_score>1000000000
 then raise exception 'Invalid result';end if;
 select * into v_row from public.race_attempts
 where id=p_attempt_id and player_id=v_user for update;
 if not found then raise exception 'This is not your race attempt';end if;
 if v_row.status<>'started' then raise exception 'This race has already been submitted';end if;
 if v_today>date '2026-12-24' and not coalesce((
  v_row.race_day=date '2026-12-24'
  and v_row.begun_at < (timestamp '2026-12-25 00:00:00' at time zone 'Europe/London')
  and now() < (timestamp '2026-12-25 00:30:00' at time zone 'Europe/London')
 ),false) then raise exception 'The Elflympics is now closed';end if;
 if now()-v_row.begun_at>interval '4 hours'
 then raise exception 'The race session has expired';end if;
 update public.race_attempts set status='finished',result=p_score,ended_at=now() where id=v_row.id;
 return jsonb_build_object('saved',true,'result',p_score,'event_day',v_row.event_day);
end;
$function$
$after$ THEN RAISE EXCEPTION 'Workshop completion function does not match live'; END IF;
END $workshop_grace$;