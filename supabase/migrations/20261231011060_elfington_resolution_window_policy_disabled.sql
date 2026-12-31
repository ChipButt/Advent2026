-- Owner-approved boost ladder will be activated separately. Keep the feature
-- disabled and make the agreed duration selectable without changing receipts.
begin;
alter table elf_resolution_private.config add column window_seconds integer not null default 7200 check(window_seconds in (3600,7200));
alter table elf_resolution_private.completions drop constraint completions_check;
alter table elf_resolution_private.completions add constraint completions_window_valid check(expires_at in (completed_at+interval '1 hour',completed_at+interval '2 hours'));
do $patch$
declare f text;old text:='p_at+interval ''2 hours''';
begin
 f:=pg_get_functiondef('elf_resolution_private.record_at(uuid,text,text,text,uuid,timestamptz)'::regprocedure);
 if length(f)-length(replace(f,old,''))<>length(old) then raise exception 'Resolution duration anchor changed';end if;
 execute replace(f,old,'p_at+make_interval(secs=>cfg.window_seconds)');
 f:=pg_get_functiondef('elf_resolution_private.state_for(uuid,timestamptz)'::regprocedure);old:='''choose_exactly'',5,';
 if length(f)-length(replace(f,old,''))<>length(old) then raise exception 'Resolution state anchor changed';end if;
 execute replace(f,old,old||'''window_seconds'',cfg.window_seconds,');
end $patch$;
commit;
