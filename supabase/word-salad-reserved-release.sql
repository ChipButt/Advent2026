-- Word Salad release prerequisite. Run only in the dedicated Elflympics database, after schema.sql.
-- Contains reserved competition answers; exclude this file from public web deployment.
begin;
create schema if not exists elf_word_salad_private;
revoke all on schema elf_word_salad_private from public, anon, authenticated;
create table if not exists elf_word_salad_private.puzzles (
 difficulty text not null check(difficulty in ('easy','medium','hard')),
 slot integer not null check(slot between 1 and 24),
 puzzle jsonb not null,
 primary key(difficulty,slot)
);
create table if not exists elf_word_salad_private.allocations (
 attempt_id uuid primary key references public.race_attempts(id) on delete cascade,
 player_id uuid not null references public.profiles(id) on delete cascade,
 race_day date not null,
 difficulty text not null,
 slot integer not null,
 foreign key(difficulty,slot) references elf_word_salad_private.puzzles(difficulty,slot),
 unique(player_id,difficulty,slot)
);
create index if not exists word_salad_day_slot on elf_word_salad_private.allocations(race_day,difficulty,slot);
-- A stable lane guarantees distinct daily boards for the first 24 players per difficulty.
create table if not exists elf_word_salad_private.lanes (
 player_id uuid not null references public.profiles(id) on delete cascade,
 difficulty text not null check(difficulty in ('easy','medium','hard')),
 lane integer not null check(lane between 0 and 23),
 primary key(player_id,difficulty),
 unique(difficulty,lane)
);
alter table elf_word_salad_private.lanes enable row level security;
alter table elf_word_salad_private.puzzles enable row level security;
alter table elf_word_salad_private.allocations enable row level security;
revoke all on all tables in schema elf_word_salad_private from public, anon, authenticated;
insert into elf_word_salad_private.puzzles(difficulty,slot,puzzle) values
('easy',1,$puzzle${"theme":"Christmas tree","difficulty":"Easy","grid":"LYOMSLIHEVRSBETA","answers":[{"w":"BELLS","paths":[[12,8,5,0,4]]},{"w":"HOLLY","paths":[[7,2,5,0,1]]},{"w":"SILVER","paths":[[11,6,5,9,13,10]]},{"w":"STAR","paths":[[11,14,15,10]]},{"w":"TREE","paths":[[14,10,13,8]]},{"w":"TRIM","paths":[[14,10,6,3]]}]}$puzzle$::jsonb),
('easy',2,$puzzle${"theme":"Christmas tree","difficulty":"Easy","grid":"DEGALOSNETIMARHW","answers":[{"w":"ANGEL","paths":[[3,7,2,1,4]]},{"w":"GOLD","paths":[[2,5,4,0]]},{"w":"STAR","paths":[[6,9,12,13]]},{"w":"TINSEL","paths":[[9,10,7,6,1,4]]},{"w":"TRIM","paths":[[9,13,10,11]]},{"w":"WHITE","paths":[[15,14,10,9,8]]}]}$puzzle$::jsonb),
('easy',3,$puzzle${"theme":"Santa's visit","difficulty":"Easy","grid":"KCILASYOLLTPEBOO","answers":[{"w":"BELLS","paths":[[13,12,8,9,5],[13,12,9,8,5]]},{"w":"BOOTS","paths":[[13,14,15,10,5]]},{"w":"LIST","paths":[[3,2,5,10]]},{"w":"POLE","paths":[[11,14,9,12]]},{"w":"SACK","paths":[[5,4,1,0]]},{"w":"TOYS","paths":[[10,7,6,5]]}]}$puzzle$::jsonb),
('easy',4,$puzzle${"theme":"Santa's visit","difficulty":"Easy","grid":"KCOAAYTPISVOELEL","answers":[{"w":"COAT","paths":[[1,2,3,6]]},{"w":"ELVES","paths":[[12,13,10,14,9]]},{"w":"LIST","paths":[[13,8,9,6]]},{"w":"POLE","paths":[[7,11,15,14]]},{"w":"SACK","paths":[[9,4,1,0]]},{"w":"TOYS","paths":[[6,2,5,9]]}]}$puzzle$::jsonb),
('easy',5,$puzzle${"theme":"Playing in the snow","difficulty":"Easy","grid":"SCANKIRMSTWFNORY","answers":[{"w":"FROST","paths":[[11,14,13,8,9]]},{"w":"SCARF","paths":[[0,1,2,6,11]]},{"w":"SKIS","paths":[[0,4,5,8],[8,4,5,0]]},{"w":"SNOW","paths":[[8,12,13,10]]},{"w":"SNOWMAN","paths":[[8,12,13,10,7,2,3]]},{"w":"SNOWY","paths":[[8,12,13,10,15]]}]}$puzzle$::jsonb),
('easy',6,$puzzle${"theme":"Playing in the snow","difficulty":"Easy","grid":"DILYESTWLROBFSNO","answers":[{"w":"BOOTS","paths":[[11,15,10,6,5]]},{"w":"FROST","paths":[[12,9,10,5,6]]},{"w":"SLEDS","paths":[[13,8,4,0,5]]},{"w":"SLIDE","paths":[[5,2,1,0,4]]},{"w":"SNOW","paths":[[13,14,10,7]]},{"w":"SNOWY","paths":[[13,14,10,7,3]]}]}$puzzle$::jsonb),
('easy',7,$puzzle${"theme":"Christmas dinner","difficulty":"Easy","grid":"TYIPOVEUASACTGRO","answers":[{"w":"GRAVY","paths":[[13,14,10,5,1]]},{"w":"PEAS","paths":[[3,6,10,9]]},{"w":"PIES","paths":[[3,2,6,9]]},{"w":"ROAST","paths":[[14,15,10,9,12]]},{"w":"SAUCE","paths":[[9,10,7,11,6]]},{"w":"TOAST","paths":[[0,4,8,9,12]]}]}$puzzle$::jsonb),
('easy',8,$puzzle${"theme":"Christmas dinner","difficulty":"Easy","grid":"TSIPSVECYAMRRGOT","answers":[{"w":"CREAM","paths":[[7,11,6,9,10]]},{"w":"GRAVY","paths":[[13,12,9,5,8]]},{"w":"PEAS","paths":[[3,6,9,4]]},{"w":"PIES","paths":[[3,2,6,1]]},{"w":"ROAST","paths":[[11,14,9,4,0]]},{"w":"TOAST","paths":[[15,14,9,4,0]]}]}$puzzle$::jsonb),
('easy',9,$puzzle${"theme":"Wrapping presents","difficulty":"Easy","grid":"PRGSBAELTPLBSWOA","answers":[{"w":"BAGS","paths":[[4,5,2,3]]},{"w":"BOWS","paths":[[11,14,13,12]]},{"w":"LABEL","paths":[[10,15,11,6,7]]},{"w":"PAPER","paths":[[0,5,9,6,1]]},{"w":"TAGS","paths":[[8,5,2,3]]},{"w":"TAPE","paths":[[8,5,9,6]]}]}$puzzle$::jsonb),
('easy',10,$puzzle${"theme":"Wrapping presents","difficulty":"Easy","grid":"LRWBAPGABEASLRCT","answers":[{"w":"BAGS","paths":[[3,7,6,11]]},{"w":"LABEL","paths":[[0,4,8,9,12]]},{"w":"PARCEL","paths":[[5,10,13,14,9,12]]},{"w":"TAGS","paths":[[15,10,6,11]]},{"w":"TAPE","paths":[[15,10,5,9]]},{"w":"WRAP","paths":[[2,1,4,5]]}]}$puzzle$::jsonb),
('easy',11,$puzzle${"theme":"Christmas baking","difficulty":"Easy","grid":"BUGSMANCIIERCEPS","answers":[{"w":"BUNS","paths":[[0,1,6,3]]},{"w":"CREAM","paths":[[7,11,10,5,4]]},{"w":"ICING","paths":[[8,12,9,6,2]]},{"w":"MINCE","paths":[[4,9,6,7,10]]},{"w":"PIES","paths":[[14,9,10,15]]},{"w":"SPICE","paths":[[15,14,9,12,13]]}]}$puzzle$::jsonb),
('easy',12,$puzzle${"theme":"Christmas baking","difficulty":"Easy","grid":"DOSPUNIEUGHCBMIN","answers":[{"w":"BUNS","paths":[[12,8,5,2]]},{"w":"DOUGH","paths":[[0,1,4,9,10]]},{"w":"ICING","paths":[[14,11,6,5,9]]},{"w":"MINCE","paths":[[13,14,15,11,7]]},{"w":"PIES","paths":[[3,6,7,2]]},{"w":"SPICE","paths":[[2,3,6,11,7]]}]}$puzzle$::jsonb),
('easy',13,$puzzle${"theme":"Christmas decorations","difficulty":"Easy","grid":"EIGHBLTYOSLAHWRE","answers":[{"w":"BELLS","paths":[[4,0,5,10,9]]},{"w":"BOWS","paths":[[4,8,13,9]]},{"w":"HOLLY","paths":[[12,8,5,10,7]]},{"w":"LIGHTS","paths":[[5,1,2,3,6,9]]},{"w":"STAR","paths":[[9,6,11,14]]},{"w":"WREATH","paths":[[13,14,15,11,6,3]]}]}$puzzle$::jsonb),
('easy',14,$puzzle${"theme":"Christmas decorations","difficulty":"Easy","grid":"MGNSEIATNLREDACN","answers":[{"w":"ANGEL","paths":[[6,2,1,4,9]]},{"w":"CANDLE","paths":[[14,13,8,12,9,4]]},{"w":"GARLAND","paths":[[1,6,10,9,13,8,12]]},{"w":"LANTERN","paths":[[9,6,2,7,11,10,15]]},{"w":"STAR","paths":[[3,7,6,10]]},{"w":"TRIM","paths":[[7,10,5,0]]}]}$puzzle$::jsonb),
('easy',15,$puzzle${"theme":"Christmas morning","difficulty":"Easy","grid":"SCDOKBOKELLSCTOY","answers":[{"w":"BELLS","paths":[[5,8,9,10,11]]},{"w":"BOOKS","paths":[[5,6,3,7,11]]},{"w":"CLOCK","paths":[[12,9,6,1,4]]},{"w":"DOLLS","paths":[[2,6,9,10,11]]},{"w":"SOCKS","paths":[[11,6,1,4,0]]},{"w":"TOYS","paths":[[13,14,15,11]]}]}$puzzle$::jsonb),
('easy',16,$puzzle${"theme":"Christmas morning","difficulty":"Easy","grid":"ARBSKELYCALODOTC","answers":[{"w":"BEAR","paths":[[2,5,0,1]]},{"w":"BELLS","paths":[[2,5,10,6,3]]},{"w":"CAKE","paths":[[8,9,4,5]]},{"w":"CLOCK","paths":[[15,10,13,8,4]]},{"w":"DOLLS","paths":[[12,13,10,6,3]]},{"w":"TOYS","paths":[[14,11,7,3]]}]}$puzzle$::jsonb),
('easy',17,$puzzle${"theme":"Winter clothes","difficulty":"Easy","grid":"USVWITEOSHONATLS","answers":[{"w":"HATS","paths":[[9,12,13,8]]},{"w":"SHOES","paths":[[8,9,10,6,1]]},{"w":"SNOW","paths":[[15,11,7,3]]},{"w":"SUIT","paths":[[1,0,4,5]]},{"w":"VEST","paths":[[2,6,1,5]]},{"w":"WOOL","paths":[[3,7,10,14]]}]}$puzzle$::jsonb),
('easy',18,$puzzle${"theme":"Winter clothes","difficulty":"Easy","grid":"UIOCSATSNVEAWOHS","answers":[{"w":"COATS","paths":[[3,2,5,6,7]]},{"w":"HATS","paths":[[14,11,6,7]]},{"w":"SHOES","paths":[[15,14,13,10,7]]},{"w":"SNOW","paths":[[4,8,13,12]]},{"w":"SUIT","paths":[[4,0,1,6]]},{"w":"VEST","paths":[[9,10,7,6]]}]}$puzzle$::jsonb),
('easy',19,$puzzle${"theme":"Reindeer and sleigh","difficulty":"Easy","grid":"SWLSEOERPNACASTK","answers":[{"w":"NOSE","paths":[[9,5,0,4]]},{"w":"POLE","paths":[[8,5,2,6]]},{"w":"SACK","paths":[[13,10,11,15]]},{"w":"SANTA","paths":[[13,12,9,14,10]]},{"w":"SNOW","paths":[[13,9,5,1]]},{"w":"STARS","paths":[[13,14,10,7,3]]}]}$puzzle$::jsonb),
('easy',20,$puzzle${"theme":"Reindeer and sleigh","difficulty":"Easy","grid":"HECKLARHTASDNODE","answers":[{"w":"ANTLERS","paths":[[9,12,8,4,1,6,10]]},{"w":"DASH","paths":[[14,9,10,7]]},{"w":"HERD","paths":[[0,1,6,11]]},{"w":"NOSE","paths":[[12,13,10,15]]},{"w":"SACK","paths":[[10,5,2,3]]},{"w":"SANTA","paths":[[10,9,12,8,5]]}]}$puzzle$::jsonb),
('easy',21,$puzzle${"theme":"Christmas carol words","difficulty":"Easy","grid":"THGSSIOGGNLEWORY","answers":[{"w":"GLORY","paths":[[7,10,13,14,15]]},{"w":"LIGHT","paths":[[10,5,2,1,0]]},{"w":"NOEL","paths":[[9,6,11,10]]},{"w":"SING","paths":[[4,5,9,8]]},{"w":"SNOW","paths":[[4,9,13,12]]},{"w":"SONGS","paths":[[3,6,9,8,4]]}]}$puzzle$::jsonb),
('easy',22,$puzzle${"theme":"Christmas carol words","difficulty":"Easy","grid":"LSNGWIHSOGTRNSAE","answers":[{"w":"EARTH","paths":[[15,14,11,10,6]]},{"w":"LIGHT","paths":[[0,5,9,6,10]]},{"w":"NIGHT","paths":[[2,5,9,6,10]]},{"w":"SING","paths":[[1,5,2,3]]},{"w":"SNOW","paths":[[13,12,8,4]]},{"w":"STARS","paths":[[13,10,14,11,7]]}]}$puzzle$::jsonb),
('easy',23,$puzzle${"theme":"Festive colours and sparkle","difficulty":"Easy","grid":"RGOPCEMLLADUGRTS","answers":[{"w":"CREAM","paths":[[4,0,5,9,6]]},{"w":"GLEAM","paths":[[12,8,5,9,6]]},{"w":"GOLD","paths":[[1,2,7,10]]},{"w":"PLUM","paths":[[3,7,11,6]]},{"w":"REDS","paths":[[0,5,10,15]]},{"w":"STAR","paths":[[15,14,9,13]]}]}$puzzle$::jsonb),
('easy',24,$puzzle${"theme":"Festive colours and sparkle","difficulty":"Easy","grid":"NWHSEGITRETLSDVG","answers":[{"w":"GLITTER","paths":[[15,11,6,7,10,9,8]]},{"w":"GREEN","paths":[[5,8,9,4,0]]},{"w":"LIGHTS","paths":[[11,6,5,2,7,3]]},{"w":"REDS","paths":[[8,9,13,12]]},{"w":"SILVER","paths":[[3,6,11,14,9,8]]},{"w":"WHITE","paths":[[1,2,6,10,9]]}]}$puzzle$::jsonb),
('medium',1,$puzzle${"theme":"Christmas pudding","difficulty":"Medium","grid":"GMSTUAEZSRPECAKL","answers":[{"w":"CAKE","paths":[[12,13,14,11]]},{"w":"CREAM","paths":[[12,9,6,5,1]]},{"w":"PEEL","paths":[[10,6,11,15]]},{"w":"STEAM","paths":[[2,3,6,5,1]]},{"w":"SUGAR","paths":[[8,4,0,5,9]]},{"w":"ZEST","paths":[[7,6,2,3]]}]}$puzzle$::jsonb),
('medium',2,$puzzle${"theme":"Christmas pudding","difficulty":"Medium","grid":"CEAMRTIPFUSCOLZE","answers":[{"w":"CREAM","paths":[[0,4,1,2,3]]},{"w":"FLOUR","paths":[[8,13,12,9,4]]},{"w":"FRUIT","paths":[[8,4,9,6,5]]},{"w":"SPICE","paths":[[10,7,6,11,15]]},{"w":"STEAM","paths":[[10,5,1,2,3]]},{"w":"ZEST","paths":[[14,15,10,5]]}]}$puzzle$::jsonb),
('medium',3,$puzzle${"theme":"Santa's workshop","difficulty":"Medium","grid":"WOSYFTOLIGEDHIDY","answers":[{"w":"GIFTS","paths":[[9,8,4,5,2]]},{"w":"SLEIGH","paths":[[2,7,10,13,9,12]]},{"w":"TEDDY","paths":[[5,10,11,14,15],[5,10,14,11,15]]},{"w":"TOOLS","paths":[[5,1,6,7,2]]},{"w":"TOYS","paths":[[5,6,3,2]]},{"w":"WOOD","paths":[[0,1,6,11]]}]}$puzzle$::jsonb),
('medium',4,$puzzle${"theme":"Santa's workshop","difficulty":"Medium","grid":"WTDYOOSDLLVEEBAT","answers":[{"w":"DOLLS","paths":[[2,5,8,9,6]]},{"w":"ELVES","paths":[[12,9,10,11,6]]},{"w":"LABEL","paths":[[9,14,13,12,8]]},{"w":"TEDDY","paths":[[15,11,7,2,3]]},{"w":"TOOLS","paths":[[1,4,5,9,6],[1,5,4,9,6]]},{"w":"WOOD","paths":[[0,4,5,2]]}]}$puzzle$::jsonb),
('medium',5,$puzzle${"theme":"Festive songs","difficulty":"Medium","grid":"HOLLBEYSROGAYLNM","answers":[{"w":"ANGELS","paths":[[11,14,10,5,2,7]]},{"w":"BELLS","paths":[[4,5,2,3,7]]},{"w":"GLORY","paths":[[10,13,9,8,12]]},{"w":"HOLLY","paths":[[0,1,2,3,6]]},{"w":"MANGER","paths":[[15,11,14,10,5,8]]},{"w":"NOEL","paths":[[14,9,5,2]]}]}$puzzle$::jsonb),
('medium',6,$puzzle${"theme":"Festive songs","difficulty":"Medium","grid":"MERYOCPRNEAOAGLS","answers":[{"w":"ANGELS","paths":[[12,8,13,9,14,15]]},{"w":"CAROLS","paths":[[5,10,7,11,14,15]]},{"w":"GLORY","paths":[[13,14,11,7,3]]},{"w":"MERRY","paths":[[0,1,2,7,3]]},{"w":"NOEL","paths":[[8,4,9,14]]},{"w":"PEACE","paths":[[6,9,10,5,1]]}]}$puzzle$::jsonb),
('medium',7,$puzzle${"theme":"Christmas market","difficulty":"Medium","grid":"NUEKFTSAAROCETCO","answers":[{"w":"CAKES","paths":[[11,7,3,2,6]]},{"w":"COCOA","paths":[[11,15,14,10,7],[14,15,11,10,7]]},{"w":"CRAFTS","paths":[[14,9,8,4,5,6]]},{"w":"NUTS","paths":[[0,1,5,6]]},{"w":"TOAST","paths":[[13,10,7,6,5]]},{"w":"TREATS","paths":[[13,9,12,8,5,6]]}]}$puzzle$::jsonb),
('medium',8,$puzzle${"theme":"Christmas market","difficulty":"Medium","grid":"LFNUALTCTRSASCEK","answers":[{"w":"CAKES","paths":[[7,11,15,14,10]]},{"w":"CRAFTS","paths":[[13,9,4,1,6,10]]},{"w":"NUTS","paths":[[2,3,6,10]]},{"w":"STALLS","paths":[[12,8,4,0,5,10]]},{"w":"STARS","paths":[[12,8,4,9,10]]},{"w":"TREATS","paths":[[8,9,14,11,6,10]]}]}$puzzle$::jsonb),
('medium',9,$puzzle${"theme":"Festive greenery","difficulty":"Medium","grid":"VCSSIIOMINESPRTE","answers":[{"w":"CONES","paths":[[1,6,9,10,11]]},{"w":"IVIES","paths":[[4,0,5,10,11]]},{"w":"MOSS","paths":[[7,6,2,3],[7,6,3,2]]},{"w":"PINE","paths":[[12,8,9,10]]},{"w":"STEM","paths":[[11,14,10,7]]},{"w":"TREE","paths":[[14,13,10,15]]}]}$puzzle$::jsonb),
('medium',10,$puzzle${"theme":"Festive greenery","difficulty":"Medium","grid":"VINOMIECPEASWRTH","answers":[{"w":"CONES","paths":[[7,3,2,6,11]]},{"w":"IVIES","paths":[[1,0,5,6,11],[5,0,1,6,11]]},{"w":"PINE","paths":[[8,5,2,6]]},{"w":"STEM","paths":[[11,14,9,4]]},{"w":"TREE","paths":[[14,13,9,6]]},{"w":"WREATH","paths":[[12,13,9,10,14,15]]}]}$puzzle$::jsonb),
('medium',11,$puzzle${"theme":"Christmas feast","difficulty":"Medium","grid":"GPIMROENOSACTRRU","answers":[{"w":"CARROTS","paths":[[11,10,14,13,8,12,9]]},{"w":"GOOSE","paths":[[0,5,8,9,6]]},{"w":"MINCE","paths":[[3,2,7,11,6]]},{"w":"PIES","paths":[[1,2,6,9]]},{"w":"ROAST","paths":[[4,5,10,9,12]]},{"w":"SAUCE","paths":[[9,10,15,11,6]]}]}$puzzle$::jsonb),
('medium',12,$puzzle${"theme":"Christmas feast","difficulty":"Medium","grid":"AUCGSERNPAISYVMP","answers":[{"w":"CREAM","paths":[[2,6,5,9,14]]},{"w":"GRAVY","paths":[[3,6,9,13,12]]},{"w":"MINCE","paths":[[14,10,7,2,5]]},{"w":"PARSNIP","paths":[[8,9,6,11,7,10,15]]},{"w":"PIES","paths":[[15,10,5,4]]},{"w":"SAUCE","paths":[[4,0,1,2,5]]}]}$puzzle$::jsonb),
('medium',13,$puzzle${"theme":"Gingerbread house","difficulty":"Medium","grid":"RUEHOSGLODABFRKE","answers":[{"w":"BAKE","paths":[[11,10,14,15]]},{"w":"DOORS","paths":[[9,8,4,0,5]]},{"w":"DOUGH","paths":[[9,4,1,6,3]]},{"w":"GABLE","paths":[[6,10,11,7,2]]},{"w":"ROOF","paths":[[0,4,8,12]]},{"w":"SUGAR","paths":[[5,1,6,10,13]]}]}$puzzle$::jsonb),
('medium',14,$puzzle${"theme":"Gingerbread house","difficulty":"Medium","grid":"RCLBUOAEONKGLFDY","answers":[{"w":"BAKE","paths":[[3,6,10,7]]},{"w":"CAKE","paths":[[1,6,10,7]]},{"w":"CANDY","paths":[[1,6,9,14,15]]},{"w":"FLOUR","paths":[[13,12,8,4,0]]},{"w":"GABLE","paths":[[11,6,3,2,7]]},{"w":"ROOF","paths":[[0,5,8,13]]}]}$puzzle$::jsonb),
('medium',15,$puzzle${"theme":"Festive drinks","difficulty":"Medium","grid":"KIMOLEDNRSEITZPC","answers":[{"w":"CIDER","paths":[[15,11,6,5,8]]},{"w":"LEMON","paths":[[4,5,2,3,7]]},{"w":"MILK","paths":[[2,1,4,0]]},{"w":"PEEL","paths":[[14,10,5,4]]},{"w":"SPICE","paths":[[9,14,11,15,10]]},{"w":"ZEST","paths":[[13,10,9,12]]}]}$puzzle$::jsonb),
('medium',16,$puzzle${"theme":"Festive drinks","difficulty":"Medium","grid":"CDTTIREANEMLPOKI","answers":[{"w":"CIDER","paths":[[0,4,1,6,5]]},{"w":"CREAM","paths":[[0,5,6,7,10]]},{"w":"LATTE","paths":[[11,7,2,3,6],[11,7,3,2,6]]},{"w":"LEMON","paths":[[11,6,10,13,8]]},{"w":"MILK","paths":[[10,15,11,14]]},{"w":"PEEL","paths":[[12,9,6,11]]}]}$puzzle$::jsonb),
('medium',17,$puzzle${"theme":"Christmas church","difficulty":"Medium","grid":"LSTBHOIAYCRSMNAG","answers":[{"w":"CAROLS","paths":[[9,14,10,5,0,1]]},{"w":"CHOIR","paths":[[9,4,5,6,10]]},{"w":"CRIB","paths":[[9,10,6,3]]},{"w":"HYMN","paths":[[4,8,12,13]]},{"w":"ORGAN","paths":[[5,10,15,14,13]]},{"w":"STARS","paths":[[1,2,7,10,11]]}]}$puzzle$::jsonb),
('medium',18,$puzzle${"theme":"Christmas church","difficulty":"Medium","grid":"DLELTNGSSARILOCB","answers":[{"w":"ANGELS","paths":[[9,5,6,2,3,7]]},{"w":"CANDLES","paths":[[14,9,5,0,1,2,7]]},{"w":"CAROLS","paths":[[14,9,10,13,12,8]]},{"w":"CRIB","paths":[[14,10,11,15]]},{"w":"ORGAN","paths":[[13,10,6,9,5]]},{"w":"STARS","paths":[[8,4,9,10,7]]}]}$puzzle$::jsonb),
('medium',19,$puzzle${"theme":"Reindeer names and harness","difficulty":"Medium","grid":"NCTRONELDAHIPRSN","answers":[{"w":"ANTLER","paths":[[9,5,2,7,6,3]]},{"w":"DANCER","paths":[[8,9,5,1,6,3]]},{"w":"DASHER","paths":[[8,9,14,10,6,3]]},{"w":"DONNER","paths":[[8,4,0,5,6,3]]},{"w":"PRANCER","paths":[[12,13,9,5,1,6,3]]},{"w":"REINS","paths":[[3,6,11,15,14]]}]}$puzzle$::jsonb),
('medium',20,$puzzle${"theme":"Reindeer names and harness","difficulty":"Medium","grid":"GPURHIECRDNLPAST","answers":[{"w":"ANTLER","paths":[[13,10,15,11,6,3]]},{"w":"CUPID","paths":[[7,2,1,5,9]]},{"w":"DANCER","paths":[[9,13,10,7,6,3]]},{"w":"PRANCER","paths":[[12,8,13,10,7,6,3]]},{"w":"REINS","paths":[[3,6,5,10,14]]},{"w":"SLEIGH","paths":[[14,11,6,5,0,4]]}]}$puzzle$::jsonb),
('medium',21,$puzzle${"theme":"Christmas crafts","difficulty":"Medium","grid":"WSLCODRLBATEESFB","answers":[{"w":"BEADS","paths":[[8,12,9,5,1]]},{"w":"BELLS","paths":[[15,11,7,2,1]]},{"w":"BOWS","paths":[[8,4,0,1]]},{"w":"CRAFTS","paths":[[3,6,9,14,10,13]]},{"w":"FELT","paths":[[14,11,7,10]]},{"w":"STARS","paths":[[13,10,9,6,1]]}]}$puzzle$::jsonb),
('medium',22,$puzzle${"theme":"Christmas crafts","difficulty":"Medium","grid":"PAWBDSEONTLEILSF","answers":[{"w":"BEADS","paths":[[3,6,1,4,5]]},{"w":"BELLS","paths":[[3,6,10,13,14]]},{"w":"BOWS","paths":[[3,7,2,5]]},{"w":"FELT","paths":[[15,11,10,9]]},{"w":"PASTE","paths":[[0,1,5,9,6]]},{"w":"TINSEL","paths":[[9,12,8,5,6,10]]}]}$puzzle$::jsonb),
('medium',23,$puzzle${"theme":"The Nativity","difficulty":"Medium","grid":"RCMJYABETGSLISSU","answers":[{"w":"CAMEL","paths":[[1,5,2,7,11]]},{"w":"JESUS","paths":[[3,7,10,15,14]]},{"w":"MAGI","paths":[[2,5,9,12]]},{"w":"MARY","paths":[[2,5,0,4]]},{"w":"STABLE","paths":[[13,8,5,6,11,7]]},{"w":"STAR","paths":[[13,8,5,0]]}]}$puzzle$::jsonb),
('medium',24,$puzzle${"theme":"The Nativity","difficulty":"Medium","grid":"GCOGIALETRMDSYRH","answers":[{"w":"CAMEL","paths":[[1,5,10,7,6]]},{"w":"GOLD","paths":[[3,2,6,11]]},{"w":"MAGI","paths":[[10,5,0,4]]},{"w":"MARY","paths":[[10,5,9,13]]},{"w":"MYRRH","paths":[[10,13,9,14,15]]},{"w":"STAR","paths":[[12,8,5,9]]}]}$puzzle$::jsonb),
('hard',1,$puzzle${"theme":"Advent and Epiphany","difficulty":"Hard","grid":"GALVMINISOGSSELD","answers":[{"w":"ANGELS","paths":[[1,6,10,13,14,11]]},{"w":"GOLD","paths":[[10,9,14,15]]},{"w":"LESSONS","paths":[[14,13,8,12,9,6,11],[14,13,12,8,9,6,11]]},{"w":"MAGI","paths":[[4,1,0,5]]},{"w":"NOEL","paths":[[6,9,13,14]]},{"w":"VIGIL","paths":[[3,7,10,5,2]]}]}$puzzle$::jsonb),
('hard',2,$puzzle${"theme":"Advent and Epiphany","difficulty":"Hard","grid":"TPGRSNOEAMSLLHCD","answers":[{"w":"ANGELS","paths":[[8,5,2,7,11,10]]},{"w":"CHANT","paths":[[14,13,8,5,0]]},{"w":"GOLD","paths":[[2,6,11,15]]},{"w":"MANGER","paths":[[9,8,5,2,7,3]]},{"w":"NOEL","paths":[[5,6,7,11]]},{"w":"PSALM","paths":[[1,4,8,12,9]]}]}$puzzle$::jsonb),
('hard',3,$puzzle${"theme":"Advent and Epiphany","difficulty":"Hard","grid":"TABSSMLDMPOEANGR","answers":[{"w":"ANGELS","paths":[[12,13,14,11,6,3]]},{"w":"GOLD","paths":[[14,10,6,7]]},{"w":"MANGER","paths":[[8,12,13,14,11,15]]},{"w":"NOEL","paths":[[13,10,11,6]]},{"w":"PSALM","paths":[[9,4,1,6,5]]},{"w":"STABLE","paths":[[4,0,1,2,6,11]]}]}$puzzle$::jsonb),
('hard',4,$puzzle${"theme":"Yuletide traditions","difficulty":"Hard","grid":"IIFYVESUEALTCROT","answers":[{"w":"CAROLS","paths":[[12,9,13,14,10,6]]},{"w":"FEAST","paths":[[2,5,9,6,11]]},{"w":"IVIES","paths":[[0,4,1,5,6],[1,4,0,5,6]]},{"w":"REVELS","paths":[[13,8,4,5,10,6]]},{"w":"TOAST","paths":[[15,14,9,6,11]]},{"w":"YULE","paths":[[3,7,10,5]]}]}$puzzle$::jsonb),
('hard',5,$puzzle${"theme":"Yuletide traditions","difficulty":"Hard","grid":"YUSLIVLTIEAOFBST","answers":[{"w":"BELLS","paths":[[13,9,6,3,2]]},{"w":"FEAST","paths":[[12,9,10,14,15]]},{"w":"FESTAL","paths":[[12,9,14,15,10,6]]},{"w":"IVIES","paths":[[4,5,8,9,14],[8,5,4,9,14]]},{"w":"TOAST","paths":[[7,11,10,14,15]]},{"w":"YULE","paths":[[0,1,6,9]]}]}$puzzle$::jsonb),
('hard',6,$puzzle${"theme":"Yuletide traditions","difficulty":"Hard","grid":"STOYBEAUVFLSERTL","answers":[{"w":"BELLS","paths":[[4,5,10,15,11]]},{"w":"FEAST","paths":[[9,5,6,11,14]]},{"w":"FESTAL","paths":[[9,5,0,1,6,10]]},{"w":"REVELS","paths":[[13,12,8,5,10,11]]},{"w":"TOAST","paths":[[1,2,6,11,14]]},{"w":"YULE","paths":[[3,7,10,5]]}]}$puzzle$::jsonb),
('hard',7,$puzzle${"theme":"Festive choral music","difficulty":"Hard","grid":"BASSNLGRMETOYHNA","answers":[{"w":"ALTO","paths":[[1,5,10,11]]},{"w":"ANTHEM","paths":[[15,14,10,13,9,8]]},{"w":"BASS","paths":[[0,1,2,3]]},{"w":"HYMN","paths":[[13,12,8,4]]},{"w":"ORGAN","paths":[[11,7,6,1,4]]},{"w":"TENOR","paths":[[10,9,14,11,7]]}]}$puzzle$::jsonb),
('hard',8,$puzzle${"theme":"Festive choral music","difficulty":"Hard","grid":"CBSSHARONGLNOTES","answers":[{"w":"ALTO","paths":[[5,10,13,12]]},{"w":"BASS","paths":[[1,5,2,3]]},{"w":"CAROLS","paths":[[0,5,6,7,10,15]]},{"w":"CHANT","paths":[[0,4,5,8,13]]},{"w":"ORGAN","paths":[[7,6,9,5,8]]},{"w":"TENOR","paths":[[13,14,11,7,6]]}]}$puzzle$::jsonb),
('hard',9,$puzzle${"theme":"Festive choral music","difficulty":"Hard","grid":"VNBEOELBRTAMESSP","answers":[{"w":"ALTO","paths":[[10,6,9,4]]},{"w":"BASS","paths":[[7,10,13,14],[7,10,14,13]]},{"w":"PSALM","paths":[[15,14,10,6,11]]},{"w":"TENOR","paths":[[9,5,1,4,8]]},{"w":"TREBLE","paths":[[9,8,5,2,6,3]]},{"w":"VERSE","paths":[[0,5,8,13,12]]}]}$puzzle$::jsonb),
('hard',10,$puzzle${"theme":"Christmas spices","difficulty":"Hard","grid":"OICZMNPEEASECLLT","answers":[{"w":"ALLSPICE","paths":[[9,13,14,10,6,1,2,7],[9,14,13,10,6,1,2,7]]},{"w":"LEMON","paths":[[13,8,4,0,5]]},{"w":"MACE","paths":[[4,9,12,8]]},{"w":"PEEL","paths":[[6,7,11,14]]},{"w":"SPICE","paths":[[10,6,1,2,7]]},{"w":"ZEST","paths":[[3,7,10,15]]}]}$puzzle$::jsonb),
('hard',11,$puzzle${"theme":"Christmas spices","difficulty":"Hard","grid":"OLMAEVCLIESLCPZT","answers":[{"w":"ALLSPICE","paths":[[3,7,11,10,13,8,12,9]]},{"w":"CLOVES","paths":[[6,1,0,5,9,10]]},{"w":"MACE","paths":[[2,3,6,9]]},{"w":"PEEL","paths":[[13,9,4,1]]},{"w":"SPICE","paths":[[10,13,8,12,9]]},{"w":"ZEST","paths":[[14,9,10,15]]}]}$puzzle$::jsonb),
('hard',12,$puzzle${"theme":"Christmas spices","difficulty":"Hard","grid":"TSEZNLVEEOCPMASI","answers":[{"w":"CLOVES","paths":[[10,5,9,6,2,1]]},{"w":"LEMON","paths":[[5,8,12,9,4]]},{"w":"MACE","paths":[[12,13,10,7]]},{"w":"PEEL","paths":[[11,7,2,5]]},{"w":"SPICE","paths":[[14,11,15,10,7]]},{"w":"ZEST","paths":[[3,2,1,0]]}]}$puzzle$::jsonb),
('hard',13,$puzzle${"theme":"Traditional Christmas baking","difficulty":"Hard","grid":"MERYAICTRINSZGPA","answers":[{"w":"CREAM","paths":[[6,2,1,4,0]]},{"w":"ICING","paths":[[5,6,9,10,13],[9,6,5,10,13]]},{"w":"MARZIPAN","paths":[[0,4,8,12,9,14,15,10]]},{"w":"MINCE","paths":[[0,5,10,6,1]]},{"w":"PASTRY","paths":[[14,15,11,7,2,3]]},{"w":"SPICE","paths":[[11,14,9,6,1]]}]}$puzzle$::jsonb),
('hard',14,$puzzle${"theme":"Traditional Christmas baking","difficulty":"Hard","grid":"ERTEZACLMINUSAPS","answers":[{"w":"CREAM","paths":[[6,1,0,5,8]]},{"w":"MARZIPAN","paths":[[8,5,1,4,9,14,13,10]]},{"w":"MINCE","paths":[[8,9,10,6,3]]},{"w":"SPICE","paths":[[15,14,9,6,3]]},{"w":"SULTANAS","paths":[[15,11,7,2,5,10,13,12]]},{"w":"TREACLE","paths":[[2,1,0,5,6,7,3]]}]}$puzzle$::jsonb),
('hard',15,$puzzle${"theme":"Victorian Christmas","difficulty":"Hard","grid":"TPDRASOAELNCFDTI","answers":[{"w":"CANDLE","paths":[[11,7,10,13,9,8]]},{"w":"CARDS","paths":[[11,7,3,2,5]]},{"w":"CAROLS","paths":[[11,7,3,6,9,5]]},{"w":"FEAST","paths":[[12,8,4,5,0]]},{"w":"POSTAL","paths":[[1,6,5,0,4,9]]},{"w":"TINSEL","paths":[[14,15,10,5,8,9]]}]}$puzzle$::jsonb),
('hard',16,$puzzle${"theme":"Victorian Christmas","difficulty":"Hard","grid":"GRLEADAHESNCFLTI","answers":[{"w":"CANDLE","paths":[[11,6,10,5,2,3]]},{"w":"CARDS","paths":[[11,6,1,5,9]]},{"w":"CHARADES","paths":[[11,7,6,1,4,5,8,9]]},{"w":"FEAST","paths":[[12,8,4,9,14]]},{"w":"GARLAND","paths":[[0,4,1,2,6,10,5]]},{"w":"TINSEL","paths":[[14,15,10,9,8,13]]}]}$puzzle$::jsonb),
('hard',17,$puzzle${"theme":"The Christmas story","difficulty":"Hard","grid":"LSDOHERLGAOYMNGI","answers":[{"w":"ANGELS","paths":[[9,13,8,5,0,1]]},{"w":"GOLD","paths":[[14,10,7,2]]},{"w":"HEROD","paths":[[4,5,6,3,2]]},{"w":"MAGI","paths":[[12,9,14,15]]},{"w":"MANGER","paths":[[12,9,13,8,5,6]]},{"w":"MARY","paths":[[12,9,6,11]]}]}$puzzle$::jsonb),
('hard',18,$puzzle${"theme":"The Christmas story","difficulty":"Hard","grid":"MYDLEROMRHAGEGNI","answers":[{"w":"GOLD","paths":[[11,6,3,2]]},{"w":"HEROD","paths":[[9,4,5,6,2]]},{"w":"MAGI","paths":[[7,10,11,15]]},{"w":"MANGER","paths":[[7,10,14,13,12,8]]},{"w":"MARY","paths":[[7,10,5,1]]},{"w":"MYRRH","paths":[[0,1,5,8,9]]}]}$puzzle$::jsonb),
('hard',19,$puzzle${"theme":"The Christmas story","difficulty":"Hard","grid":"MYLDSROMLRGAHENI","answers":[{"w":"ANGELS","paths":[[11,14,10,13,8,4]]},{"w":"GOLD","paths":[[10,6,2,3]]},{"w":"HEROD","paths":[[12,13,9,6,3]]},{"w":"MAGI","paths":[[7,11,10,15]]},{"w":"MANGER","paths":[[7,11,14,10,13,9]]},{"w":"MYRRH","paths":[[0,1,5,9,12]]}]}$puzzle$::jsonb),
('hard',20,$puzzle${"theme":"Winter solstice celebrations","difficulty":"Hard","grid":"WIRSMSNUSETIRAHG","answers":[{"w":"NIGHT","paths":[[6,11,15,14,10]]},{"w":"RIME","paths":[[2,1,4,9]]},{"w":"STARS","paths":[[5,10,13,12,8]]},{"w":"SUNRISE","paths":[[3,7,6,2,1,5,9]]},{"w":"SUNSET","paths":[[3,7,6,5,9,10]]},{"w":"WINTER","paths":[[0,1,6,10,9,12]]}]}$puzzle$::jsonb),
('hard',21,$puzzle${"theme":"Winter solstice celebrations","difficulty":"Hard","grid":"OBUSFNLYRISEEOMT","answers":[{"w":"BONFIRE","paths":[[1,0,5,4,9,8,12]]},{"w":"FROST","paths":[[4,8,13,10,15]]},{"w":"RIME","paths":[[8,9,14,11]]},{"w":"SUNRISE","paths":[[3,2,5,8,9,10,11]]},{"w":"SUNSET","paths":[[3,2,5,10,11,15]]},{"w":"YULE","paths":[[7,2,6,11]]}]}$puzzle$::jsonb),
('hard',22,$puzzle${"theme":"Christmas craft materials","difficulty":"Hard","grid":"WOLHRECTDFABOILR","answers":[{"w":"BRAID","paths":[[11,15,10,13,8]]},{"w":"CORD","paths":[[6,1,4,8]]},{"w":"FELT","paths":[[9,5,2,7]]},{"w":"FOIL","paths":[[9,12,13,14]]},{"w":"LACE","paths":[[14,10,6,5]]},{"w":"WREATH","paths":[[0,4,5,10,7,3]]}]}$puzzle$::jsonb),
('hard',23,$puzzle${"theme":"Christmas craft materials","difficulty":"Hard","grid":"LOSWIFDRHAEOTLCB","answers":[{"w":"BEADS","paths":[[15,10,9,6,2]]},{"w":"CORD","paths":[[14,11,7,6]]},{"w":"FELT","paths":[[5,10,13,12]]},{"w":"FOIL","paths":[[5,1,4,0]]},{"w":"LACE","paths":[[13,9,14,10]]},{"w":"WREATH","paths":[[3,7,10,9,12,8]]}]}$puzzle$::jsonb),
('hard',24,$puzzle${"theme":"Christmas theatre","difficulty":"Hard","grid":"MTREUENVTRCOUSOH","answers":[{"w":"CHORUS","paths":[[10,15,14,9,12,13]]},{"w":"COSTUME","paths":[[10,14,13,8,4,0,5]]},{"w":"ENCORE","paths":[[3,6,10,14,9,5]]},{"w":"OVERTURE","paths":[[11,7,3,2,1,4,9,5]]},{"w":"SCENE","paths":[[13,10,5,6,3]]},{"w":"TUTU","paths":[[1,4,8,12]]}]}$puzzle$::jsonb)
on conflict (difficulty,slot) do nothing;

-- Atomic reservation, allocation and puzzle return. No other player's allocation or bank is returned.
create or replace function public.begin_word_salad_race(p_day integer,p_difficulty text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 v_user uuid := auth.uid();
 v_today date := (now() at time zone 'Europe/London')::date;
 v_puzzle jsonb;
 v_slot integer;
 v_result jsonb;
 v_lane integer;
 v_target_slot integer;
begin
 if v_user is null then raise exception 'Sign in to start an official race'; end if;
 if p_difficulty is null or p_difficulty not in ('easy','medium','hard') then raise exception 'Invalid difficulty'; end if;
 if not exists(select 1 from public.events where day=p_day and game_key='word-salad') then raise exception 'Invalid event'; end if;
 -- Serialize assignments within a difficulty to avoid simultaneous selection collisions.
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('elf-word-salad'),pg_catalog.hashtext(p_difficulty));
 select lane into v_lane from elf_word_salad_private.lanes where player_id=v_user and difficulty=p_difficulty;
 if v_lane is null then
  select n into v_lane from pg_catalog.generate_series(0,23) n
  where not exists(select 1 from elf_word_salad_private.lanes l where l.difficulty=p_difficulty and l.lane=n)
  order by pg_catalog.random() limit 1;
  if v_lane is not null then
   insert into elf_word_salad_private.lanes(player_id,difficulty,lane) values(v_user,p_difficulty,v_lane);
  end if;
 end if;
 if v_lane is not null then
  v_target_slot:=1+((v_lane+(v_today-date '2026-12-01'))%24);
  select p.slot,p.puzzle into v_slot,v_puzzle from elf_word_salad_private.puzzles p
  where p.difficulty=p_difficulty and p.slot=v_target_slot and not exists(
   select 1 from elf_word_salad_private.allocations a where a.player_id=v_user and a.difficulty=p_difficulty and a.slot=p.slot
  );
 end if;
 -- Overflow beyond 24 different accounts: preserve unseen boards and minimise same-day reuse.
 if v_slot is null then
 select p.slot,p.puzzle into v_slot,v_puzzle
 from elf_word_salad_private.puzzles p
 where p.difficulty=p_difficulty and not exists(
  select 1 from elf_word_salad_private.allocations a
  where a.player_id=v_user and a.difficulty=p.difficulty and a.slot=p.slot
 )
 order by (select count(*) from elf_word_salad_private.allocations a
           where a.race_day=v_today and a.difficulty=p.difficulty and a.slot=p.slot),
          (p.slot>20), pg_catalog.random()
 limit 1;
 end if;
 if v_slot is null then raise exception 'No unseen Word Salad puzzles remain at this difficulty'; end if;
 v_result:=public.begin_elf_race(p_day);
 insert into elf_word_salad_private.allocations(attempt_id,player_id,race_day,difficulty,slot)
 values ((v_result->>'attempt_id')::uuid,v_user,v_today,p_difficulty,v_slot);
 return v_result || pg_catalog.jsonb_build_object('puzzle',v_puzzle);
end;
$$;
revoke all on function public.begin_word_salad_race(integer,text) from public,anon,authenticated;
grant execute on function public.begin_word_salad_race(integer,text) to authenticated;
commit;
