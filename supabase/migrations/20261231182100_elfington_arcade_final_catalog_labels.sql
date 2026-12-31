-- Keep the database ranking/catalog labels identical to the approved player-facing Arcade registry.
UPDATE elf_arcade_private.games g SET label=v.label
FROM (VALUES
 ('tiny-ski-run','Frostpeak Downhill'),
 ('santa-invaders','Garden Guard'),
 ('workshop-watch','Gnome Guard'),
 ('snowball-knockdown','Knockdown'),
 ('fourfold','FourFold'),
 ('snow-shoveller','Beach Cleaners'),
 ('shift-in-maze','Shifting Maze'),
 ('fleet-battle','Fleet Battle')
) AS v(id,label)
WHERE g.id=v.id AND g.label IS DISTINCT FROM v.label;
