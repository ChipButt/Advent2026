begin;
-- Display name only: preserve ID, validator, attempt history and ticket policy.
update elf_arcade_private.games set label='Parcel Line'
where id='present-stack' and validator='stack-replay-v1';
commit;
