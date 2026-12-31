begin;
-- Display name only. The immutable game ID, validator, historical receipts,
-- matched-week challenges and exclusive reward policy remain unchanged.
update elf_arcade_private.games
set label='Meadow Hop'
where id='snowy-crossing' and validator='crossing-endurance-replay-v2';
commit;
