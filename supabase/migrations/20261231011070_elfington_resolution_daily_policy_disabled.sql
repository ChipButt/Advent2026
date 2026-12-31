-- Keep disabled. If selected, a daily benefit expires at the next UK midnight
-- rather than a fixed-hour timestamp. Existing receipt expiries are immutable.
begin;
alter table elf_resolution_private.config add column window_mode text not null default 'fixed' check(window_mode in ('fixed','uk-midnight'));
alter table elf_resolution_private.completions drop constraint completions_window_valid;
alter table elf_resolution_private.completions add constraint completions_window_valid check(
 expires_at in (completed_at+interval '1 hour',completed_at+interval '2 hours')
 or (uk_day=(completed_at at time zone 'Europe/London')::date
  and expires_at=((uk_day+1)::timestamp at time zone 'Europe/London')
  and expires_at>completed_at)
);
do $patch$
declare f text;old text:='p_at+make_interval(secs=>cfg.window_seconds)';
begin
 f:=pg_get_functiondef('elf_resolution_private.record_at(uuid,text,text,text,uuid,timestamptz)'::regprocedure);
 if length(f)-length(replace(f,old,''))<>length(old) then raise exception 'Resolution expiry mode anchor changed';end if;
 execute replace(f,old,'case when cfg.window_mode=''uk-midnight'' then ((d+1)::timestamp at time zone ''Europe/London'') else '||old||' end');
 f:=pg_get_functiondef('elf_resolution_private.state_for(uuid,timestamptz)'::regprocedure);old:='''window_seconds'',cfg.window_seconds,';
 if length(f)-length(replace(f,old,''))<>length(old) then raise exception 'Resolution window state anchor changed';end if;
 execute replace(f,old,old||'''window_mode'',cfg.window_mode,');
end $patch$;
commit;
