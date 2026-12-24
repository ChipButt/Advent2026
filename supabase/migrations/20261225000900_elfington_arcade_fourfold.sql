-- FourFold ranked: one native cipher seal plus four distinct, hidden connections.
begin;
create table elf_arcade_private.fourfold_groups(id text primary key,kind text not null,name text not null,words jsonb not null);
alter table elf_arcade_private.fourfold_groups enable row level security;
revoke all on elf_arcade_private.fourfold_groups from public,anon,authenticated,service_role;
insert into elf_arcade_private.fourfold_groups values
('g001','category',$name$CHESS PIECES$name$,$words$["KING","QUEEN","ROOK","BISHOP"]$words$::jsonb),
('g002','category',$name$CARD SUITS$name$,$words$["HEARTS","CLUBS","SPADES","DIAMONDS"]$words$::jsonb),
('g003','category',$name$CARD RANKS$name$,$words$["ACE","KING","QUEEN","JACK"]$words$::jsonb),
('g004','category',$name$GEMSTONES$name$,$words$["RUBY","SAPPHIRE","OPAL","EMERALD"]$words$::jsonb),
('g005','category',$name$PRECIOUS METALS$name$,$words$["GOLD","SILVER","PLATINUM","PALLADIUM"]$words$::jsonb),
('g006','category',$name$NOBLE GASES$name$,$words$["HELIUM","NEON","ARGON","KRYPTON"]$words$::jsonb),
('g007','category',$name$TREES$name$,$words$["OAK","BIRCH","WILLOW","MAPLE"]$words$::jsonb),
('g008','category',$name$GARDEN FLOWERS$name$,$words$["TULIP","DAISY","IRIS","DAFFODIL"]$words$::jsonb),
('g009','category',$name$CULINARY HERBS$name$,$words$["BASIL","THYME","SAGE","ROSEMARY"]$words$::jsonb),
('g010','category',$name$SPICES$name$,$words$["CUMIN","PAPRIKA","CLOVES","SAFFRON"]$words$::jsonb),
('g011','category',$name$CITRUS FRUITS$name$,$words$["LEMON","LIME","ORANGE","GRAPEFRUIT"]$words$::jsonb),
('g012','category',$name$TROPICAL FRUITS$name$,$words$["MANGO","PAPAYA","GUAVA","LYCHEE"]$words$::jsonb),
('g013','category',$name$EDIBLE NUTS$name$,$words$["ALMOND","WALNUT","PECAN","CASHEW"]$words$::jsonb),
('g014','category',$name$PASTA SHAPES$name$,$words$["PENNE","FUSILLI","FARFALLE","RIGATONI"]$words$::jsonb),
('g015','category',$name$CHEESES$name$,$words$["BRIE","FETA","GOUDA","CHEDDAR"]$words$::jsonb),
('g016','category',$name$BREADS$name$,$words$["PITA","NAAN","BAGEL","BAGUETTE"]$words$::jsonb),
('g017','category',$name$COOKING METHODS$name$,$words$["ROAST","STEAM","POACH","GRILL"]$words$::jsonb),
('g018','category',$name$TYPES OF TEA$name$,$words$["GREEN","BLACK","WHITE","OOLONG"]$words$::jsonb),
('g019','category',$name$COFFEE DRINKS$name$,$words$["LATTE","MOCHA","ESPRESSO","CAPPUCCINO"]$words$::jsonb),
('g020','category',$name$STRING INSTRUMENTS$name$,$words$["VIOLIN","VIOLA","CELLO","HARP"]$words$::jsonb),
('g021','category',$name$WOODWIND INSTRUMENTS$name$,$words$["FLUTE","OBOE","CLARINET","BASSOON"]$words$::jsonb),
('g022','category',$name$PERCUSSION INSTRUMENTS$name$,$words$["GONG","BONGO","CYMBAL","TAMBOURINE"]$words$::jsonb),
('g023','category',$name$BALLROOM AND LATIN DANCES$name$,$words$["TANGO","WALTZ","SALSA","RUMBA"]$words$::jsonb),
('g024','category',$name$MUSICAL TEMPOS$name$,$words$["LARGO","ANDANTE","ALLEGRO","PRESTO"]$words$::jsonb),
('g025','category',$name$MUSIC GENRES$name$,$words$["JAZZ","BLUES","PUNK","FOLK"]$words$::jsonb),
('g026','category',$name$TEAM SPORTS$name$,$words$["RUGBY","HOCKEY","FOOTBALL","CRICKET"]$words$::jsonb),
('g027','category',$name$ATHLETICS EVENTS$name$,$words$["JAVELIN","DISCUS","HURDLES","MARATHON"]$words$::jsonb),
('g028','category',$name$SWIMMING STROKES$name$,$words$["FREESTYLE","BUTTERFLY","BACKSTROKE","BREASTSTROKE"]$words$::jsonb),
('g029','category',$name$BOARD GAMES$name$,$words$["SCRABBLE","CLUEDO","MONOPOLY","RISK"]$words$::jsonb),
('g030','category',$name$PUZZLE TYPES$name$,$words$["CROSSWORD","SUDOKU","JIGSAW","MAZE"]$words$::jsonb),
('g031','category',$name$HAND TOOLS$name$,$words$["HAMMER","PLIERS","CHISEL","SPANNER"]$words$::jsonb),
('g032','category',$name$WOODWORKING JOINTS$name$,$words$["DOVETAIL","MORTISE","TENON","DOWEL"]$words$::jsonb),
('g033','category',$name$FASTENERS$name$,$words$["BOLT","SCREW","NAIL","RIVET"]$words$::jsonb),
('g034','category',$name$SEWING SUPPLIES$name$,$words$["NEEDLE","THIMBLE","THREAD","SCISSORS"]$words$::jsonb),
('g035','category',$name$FABRICS$name$,$words$["DENIM","LINEN","VELVET","SILK"]$words$::jsonb),
('g036','category',$name$SHOE STYLES$name$,$words$["LOAFER","BROGUE","SANDAL","TRAINER"]$words$::jsonb),
('g037','category',$name$HAT STYLES$name$,$words$["FEDORA","BERET","BOWLER","BEANIE"]$words$::jsonb),
('g038','category',$name$ROOMS IN A HOUSE$name$,$words$["ATTIC","CELLAR","PANTRY","KITCHEN"]$words$::jsonb),
('g039','category',$name$ARCHITECTURAL STYLES$name$,$words$["GOTHIC","BAROQUE","BRUTALIST","ROMANESQUE"]$words$::jsonb),
('g040','category',$name$ROAD TYPES$name$,$words$["AVENUE","BOULEVARD","LANE","CRESCENT"]$words$::jsonb),
('g041','category',$name$PARTS OF A SHIP$name$,$words$["BOW","STERN","KEEL","MAST"]$words$::jsonb),
('g042','category',$name$SMALL BOATS$name$,$words$["CANOE","KAYAK","DINGHY","GONDOLA"]$words$::jsonb),
('g043','category',$name$TYPES OF AIRCRAFT$name$,$words$["GLIDER","BIPLANE","HELICOPTER","JET"]$words$::jsonb),
('g044','category',$name$RAILWAY FEATURES$name$,$words$["PLATFORM","TRACK","SIGNAL","CARRIAGE"]$words$::jsonb),
('g045','category',$name$CARDINAL DIRECTIONS$name$,$words$["NORTH","SOUTH","EAST","WEST"]$words$::jsonb),
('g046','category',$name$TIME UNITS$name$,$words$["SECOND","MINUTE","HOUR","DAY"]$words$::jsonb),
('g047','category',$name$SEASONS$name$,$words$["SPRING","SUMMER","AUTUMN","WINTER"]$words$::jsonb),
('g048','category',$name$WEEKDAYS$name$,$words$["MONDAY","TUESDAY","FRIDAY","SUNDAY"]$words$::jsonb),
('g049','category',$name$MONTHS OF THE YEAR$name$,$words$["APRIL","JUNE","SEPTEMBER","NOVEMBER"]$words$::jsonb),
('g050','category',$name$CURRENCIES$name$,$words$["EURO","DOLLAR","YEN","RUPEE"]$words$::jsonb),
('g051','category',$name$HUMAN BONES$name$,$words$["FEMUR","TIBIA","RADIUS","ULNA"]$words$::jsonb),
('g052','category',$name$SENSE ORGANS$name$,$words$["EYE","EAR","NOSE","TONGUE"]$words$::jsonb),
('g053','category',$name$JOINTS$name$,$words$["ELBOW","WRIST","ANKLE","KNEE"]$words$::jsonb),
('g054','category',$name$WOODLAND MAMMALS$name$,$words$["OTTER","BADGER","FOX","HEDGEHOG"]$words$::jsonb),
('g055','category',$name$BIG CATS$name$,$words$["LION","TIGER","LEOPARD","JAGUAR"]$words$::jsonb),
('g056','category',$name$MARINE MAMMALS$name$,$words$["WHALE","DOLPHIN","SEAL","PORPOISE"]$words$::jsonb),
('g057','category',$name$INSECTS$name$,$words$["BEETLE","ANT","MOTH","WASP"]$words$::jsonb),
('g058','category',$name$GARDEN BIRDS$name$,$words$["ROBIN","SPARROW","MAGPIE","STARLING"]$words$::jsonb),
('g059','category',$name$DOG BREEDS$name$,$words$["BEAGLE","POODLE","COLLIE","DALMATIAN"]$words$::jsonb),
('g060','category',$name$HORSE GAITS$name$,$words$["WALK","TROT","CANTER","GALLOP"]$words$::jsonb),
('g061','category',$name$EDIBLE FISH$name$,$words$["SALMON","TROUT","COD","HADDOCK"]$words$::jsonb),
('g062','category',$name$REPTILES$name$,$words$["IGUANA","GECKO","COBRA","PYTHON"]$words$::jsonb),
('g063','category',$name$KITCHEN UTENSILS$name$,$words$["LADLE","WHISK","SPATULA","TONGS"]$words$::jsonb),
('g064','category',$name$SCHOOL SUBJECTS$name$,$words$["HISTORY","MATHS","CHEMISTRY","GEOGRAPHY"]$words$::jsonb),
('g065','category',$name$PUNCTUATION MARKS$name$,$words$["COMMA","COLON","HYPHEN","APOSTROPHE"]$words$::jsonb),
('g066','category',$name$GREEK LETTERS$name$,$words$["ALPHA","BETA","GAMMA","DELTA"]$words$::jsonb),
('g067','category',$name$GEOMETRIC SHAPES$name$,$words$["TRIANGLE","CIRCLE","SQUARE","PENTAGON"]$words$::jsonb),
('g068','category',$name$CIRCLE GEOMETRY$name$,$words$["RADIUS","DIAMETER","CHORD","TANGENT"]$words$::jsonb),
('g069','category',$name$WEATHER CONDITIONS$name$,$words$["FOG","HAIL","SLEET","DRIZZLE"]$words$::jsonb),
('g070','category',$name$TYPES OF CLOUD$name$,$words$["CIRRUS","CUMULUS","STRATUS","ALTOSTRATUS"]$words$::jsonb),
('g071','category',$name$BODIES OF WATER$name$,$words$["LAGOON","ESTUARY","GULF","BAY"]$words$::jsonb),
('g072','category',$name$WOOD TYPES$name$,$words$["ASH","TEAK","PINE","OAK"]$words$::jsonb),
('g073','category',$name$HANDHELD CONTAINERS$name$,$words$["BUCKET","BASKET","JUG","FLASK"]$words$::jsonb),
('g074','category',$name$TOOLS FOR GARDENING$name$,$words$["RAKE","HOE","SPADE","TROWEL"]$words$::jsonb),
('g075','category',$name$GARDEN VEGETABLES$name$,$words$["CARROT","ONION","LEEK","PARSNIP"]$words$::jsonb),
('g076','category',$name$LEAFY GREENS$name$,$words$["KALE","SPINACH","LETTUCE","CHARD"]$words$::jsonb),
('g077','category',$name$WILD FUNGI$name$,$words$["MOREL","CHANTERELLE","BOLETE","TRUFFLE"]$words$::jsonb),
('g078','category',$name$ICE CREAM FLAVOURS$name$,$words$["VANILLA","CHOCOLATE","STRAWBERRY","PISTACHIO"]$words$::jsonb),
('g079','category',$name$HAIR STYLES$name$,$words$["BOB","PIXIE","MULLET","MOHAWK"]$words$::jsonb),
('g080','category',$name$JEWELLERY$name$,$words$["RING","BROOCH","PENDANT","BANGLE"]$words$::jsonb),
('g081','category',$name$SCHOOL STATIONERY$name$,$words$["ERASER","RULER","PENCIL","HIGHLIGHTER"]$words$::jsonb),
('g082','category',$name$CAR PARTS$name$,$words$["BONNET","CLUTCH","RADIATOR","GEARBOX"]$words$::jsonb),
('g083','category',$name$AIRPORT FEATURES$name$,$words$["RUNWAY","TERMINAL","HANGAR","TAXIWAY"]$words$::jsonb),
('g084','category',$name$FARM ANIMALS$name$,$words$["SHEEP","GOAT","PIG","COW"]$words$::jsonb),
('g085','category',$name$BIRDS OF PREY$name$,$words$["HAWK","EAGLE","FALCON","OSPREY"]$words$::jsonb),
('g086','category',$name$CHEMISTRY LAB EQUIPMENT$name$,$words$["BEAKER","FLASK","BURETTE","PIPETTE"]$words$::jsonb),
('g087','category',$name$FLOWER PARTS$name$,$words$["PETAL","STAMEN","SEPAL","PISTIL"]$words$::jsonb),
('g088','category',$name$TYPES OF TRIANGLE$name$,$words$["SCALENE","ISOSCELES","EQUILATERAL","RIGHT"]$words$::jsonb),
('g089','category',$name$COMPUTER PERIPHERALS$name$,$words$["KEYBOARD","MOUSE","PRINTER","SCANNER"]$words$::jsonb),
('g090','category',$name$ONLINE SERVICES$name$,$words$["EMAIL","SEARCH","STREAMING","MESSAGING"]$words$::jsonb),
('g091','category',$name$TYPES OF BRIDGE$name$,$words$["ARCH","BEAM","TRUSS","SUSPENSION"]$words$::jsonb),
('g092','category',$name$FURNITURE$name$,$words$["SOFA","TABLE","DESK","WARDROBE"]$words$::jsonb),
('g093','category',$name$TYPES OF FENCE$name$,$words$["PICKET","PANEL","PALISADE","HURDLE"]$words$::jsonb),
('g094','category',$name$FOUR TRADITIONAL TASTES$name$,$words$["SWEET","SOUR","SALTY","BITTER"]$words$::jsonb),
('g095','category',$name$DINNER COURSES$name$,$words$["STARTER","MAIN","DESSERT","CHEESE"]$words$::jsonb),
('g096','category',$name$TYPES OF CLOTHING FASTENER$name$,$words$["ZIP","BUTTON","BUCKLE","VELCRO"]$words$::jsonb),
('g097','phrase',$name$THINGS YOU CAN BREAK$name$,$words$["PROMISE","SILENCE","RECORD","HABIT"]$words$::jsonb),
('g098','phrase',$name$THINGS YOU CAN DRAW$name$,$words$["BATH","CURTAIN","CARD","SWORD"]$words$::jsonb),
('g099','phrase',$name$THINGS YOU CAN RUN$name$,$words$["BUSINESS","MARATHON","BATH","ERRAND"]$words$::jsonb),
('g100','phrase',$name$THINGS YOU CAN CATCH$name$,$words$["COLD","TRAIN","BALL","FLIGHT"]$words$::jsonb),
('g101','phrase',$name$THINGS YOU CAN TAKE$name$,$words$["PHOTO","BREAK","SEAT","CHANCE"]$words$::jsonb),
('g102','phrase',$name$THINGS YOU CAN HOLD$name$,$words$["BREATH","GRUDGE","HAND","COURT"]$words$::jsonb),
('g103','phrase',$name$THINGS YOU CAN MAKE$name$,$words$["BED","DEAL","AMENDS","NOISE"]$words$::jsonb),
('g104','phrase',$name$THINGS YOU CAN LOSE$name$,$words$["TEMPER","KEYS","WEIGHT","SIGHT"]$words$::jsonb),
('g105','phrase',$name$THINGS YOU CAN RAISE$name$,$words$["EYEBROW","FLAG","MONEY","QUESTION"]$words$::jsonb),
('g106','phrase',$name$THINGS YOU CAN SPILL$name$,$words$["BEANS","TEA","INK","SECRET"]$words$::jsonb),
('g107','phrase',$name$THINGS YOU CAN MISS$name$,$words$["BUS","TARGET","POINT","CHANCE"]$words$::jsonb),
('g108','phrase',$name$THINGS YOU CAN KEEP$name$,$words$["SECRET","PROMISE","PACE","CHANGE"]$words$::jsonb),
('g109','phrase',$name$THINGS YOU CAN PASS$name$,$words$["EXAM","BALL","BATON","JUDGEMENT"]$words$::jsonb),
('g110','phrase',$name$THINGS YOU CAN DROP$name$,$words$["HINT","NAME","ANCHOR","BALL"]$words$::jsonb),
('g111','phrase',$name$THINGS YOU CAN PICK$name$,$words$["POCKET","LOCK","FIGHT","FLOWERS"]$words$::jsonb),
('g112','phrase',$name$THINGS YOU CAN TURN$name$,$words$["CORNER","PAGE","TABLE","TIDE"]$words$::jsonb),
('g113','phrase',$name$THINGS YOU CAN STRIKE$name$,$words$["MATCH","DEAL","POSE","BALANCE"]$words$::jsonb),
('g114','phrase',$name$THINGS YOU CAN GIVE$name$,$words$["SPEECH","GIFT","WARNING","ANSWER"]$words$::jsonb),
('g115','phrase',$name$THINGS YOU CAN CUT$name$,$words$["CAKE","CORNER","DECK","COSTS"]$words$::jsonb),
('g116','phrase',$name$THINGS YOU CAN PLAY$name$,$words$["GAME","ROLE","INSTRUMENT","TRICK"]$words$::jsonb),
('g117','phrase',$name$THINGS YOU CAN SET$name$,$words$["TABLE","ALARM","RECORD","TRAP"]$words$::jsonb),
('g118','phrase',$name$THINGS YOU CAN OPEN$name$,$words$["ACCOUNT","DOOR","MIND","LETTER"]$words$::jsonb),
('g119','phrase',$name$THINGS YOU CAN CLOSE$name$,$words$["DEAL","EYES","SHOP","CASE"]$words$::jsonb),
('g120','phrase',$name$THINGS YOU CAN SEND$name$,$words$["MESSAGE","PARCEL","SIGNAL","INVOICE"]$words$::jsonb),
('g121','phrase',$name$THINGS YOU CAN LEAD$name$,$words$["TEAM","HORSE","DANCE","LIFE"]$words$::jsonb),
('g122','phrase',$name$THINGS YOU CAN FOLLOW$name$,$words$["TRAIL","RULES","RECIPE","LEADER"]$words$::jsonb),
('g123','phrase',$name$THINGS YOU CAN CHANGE$name$,$words$["MIND","CLOTHES","CHANNEL","COURSE"]$words$::jsonb),
('g124','phrase',$name$THINGS YOU CAN SHAKE$name$,$words$["HAND","COCKTAIL","TREE","HEAD"]$words$::jsonb),
('g125','phrase',$name$THINGS YOU CAN CAST$name$,$words$["SHADOW","VOTE","SPELL","NET"]$words$::jsonb),
('g126','phrase',$name$THINGS YOU CAN WEAR$name$,$words$["HAT","SMILE","BADGE","PERFUME"]$words$::jsonb),
('g127','phrase',$name$THINGS YOU CAN LIFT$name$,$words$["SPIRITS","WEIGHTS","FINGER","BAN"]$words$::jsonb),
('g128','phrase',$name$THINGS THAT CAN FALL$name$,$words$["NIGHT","RAIN","LEAVES","DOMINOES"]$words$::jsonb),
('g129','phrase',$name$THINGS THAT CAN RUN$name$,$words$["CLOCK","ENGINE","TAP","PROGRAM"]$words$::jsonb),
('g130','phrase',$name$THINGS THAT CAN FLY$name$,$words$["KITE","PLANE","FLAG","RUMOUR"]$words$::jsonb),
('g131','phrase',$name$THINGS THAT CAN CRACK$name$,$words$["GLASS","ICE","VOICE","EGG"]$words$::jsonb),
('g132','spelling',$name$PALINDROMES$name$,$words$["LEVEL","RADAR","CIVIC","KAYAK"]$words$::jsonb),
('g133','spelling',$name$SILENT FIRST LETTER$name$,$words$["KNIFE","WRIST","GNOME","PSALM"]$words$::jsonb),
('g134','spelling',$name$WORDS WITH SILENT B$name$,$words$["LAMB","THUMB","COMB","DEBT"]$words$::jsonb),
('g135','spelling',$name$WORDS WITH SILENT K$name$,$words$["KNIFE","KNEE","KNOW","KNOCK"]$words$::jsonb),
('g136','spelling',$name$WORDS WITH SILENT W$name$,$words$["WRIST","WRAP","WRONG","WRECK"]$words$::jsonb),
('g137','spelling',$name$WORDS WITH SILENT GH$name$,$words$["NIGHT","LIGHT","THOUGH","BOUGHT"]$words$::jsonb),
('g138','spelling',$name$WORDS WITH DOUBLE O$name$,$words$["BOOK","MOON","BOOT","WOOD"]$words$::jsonb),
('g139','spelling',$name$WORDS WITH DOUBLE E$name$,$words$["GREEN","CHEESE","FREEZE","SLEEP"]$words$::jsonb),
('g140','spelling',$name$WORDS ENDING IN TION$name$,$words$["ACTION","STATION","MOTION","POTION"]$words$::jsonb),
('g141','spelling',$name$WORDS STARTING WITH TRI$name$,$words$["TRICYCLE","TRIANGLE","TRIPOD","TRILOGY"]$words$::jsonb),
('g142','spelling',$name$WORDS CONTAINING CAT$name$,$words$["CATALOG","CATERPILLAR","CATFISH","WILDCAT"]$words$::jsonb),
('g143','spelling',$name$WORDS CONTAINING STAR$name$,$words$["STARFISH","STARDUST","STARLIGHT","ROCKSTAR"]$words$::jsonb),
('g144','spelling',$name$WORDS CONTAINING SUN$name$,$words$["SUNRISE","SUNSET","SUNFLOWER","SUNSHINE"]$words$::jsonb),
('g145','spelling',$name$WORDS CONTAINING LIGHT$name$,$words$["MOONLIGHT","SUNLIGHT","DAYLIGHT","HIGHLIGHT"]$words$::jsonb),
('g146','spelling',$name$BRITISH SPELLINGS$name$,$words$["COLOUR","FAVOUR","CENTRE","THEATRE"]$words$::jsonb),
('g147','spelling',$name$WORDS CONTAINING IE$name$,$words$["BELIEVE","FRIEND","FIELD","PIECE"]$words$::jsonb),
('g148','spelling',$name$WORDS CONTAINING EI$name$,$words$["CEILING","RECEIVE","DECEIVE","SEIZE"]$words$::jsonb),
('g149','spelling',$name$WORDS ENDING IN MENT$name$,$words$["MOMENT","COMMENT","MOVEMENT","AGREEMENT"]$words$::jsonb),
('g150','spelling',$name$WORDS STARTING WITH UN$name$,$words$["UNFAIR","UNHAPPY","UNKNOWN","UNABLE"]$words$::jsonb),
('g151','spelling',$name$WORDS ENDING IN LY$name$,$words$["QUICKLY","SLOWLY","SOFTLY","LOUDLY"]$words$::jsonb),
('g152','spelling',$name$FOUR DIFFERENT OUGH SOUNDS$name$,$words$["THOUGH","THROUGH","BOUGH","TOUGH"]$words$::jsonb),
('g153','spelling',$name$WORDS WITH DOUBLE L$name$,$words$["HELLO","YELLOW","BELLOWS","BALLOON"]$words$::jsonb),
('g154','spelling',$name$WORDS WITH DOUBLE S$name$,$words$["LESSON","HISSY","PASSAGE","GLOSSY"]$words$::jsonb),
('g155','spelling',$name$WORDS ENDING IN ABLE$name$,$words$["CAPABLE","READABLE","LOVABLE","REASONABLE"]$words$::jsonb),
('g156','compound',$name$___LIGHT$name$,$words$["DAY","MOON","SPOT","FLASH"]$words$::jsonb),
('g157','compound',$name$___ROOM$name$,$words$["CLASS","BALL","BED","COURT"]$words$::jsonb),
('g158','compound',$name$___LINE$name$,$words$["DEAD","PUNCH","FINISH","COAST"]$words$::jsonb),
('g159','compound',$name$___BOARD$name$,$words$["KEY","SCORE","CHESS","DART"]$words$::jsonb),
('g160','compound',$name$___HOUSE$name$,$words$["GREEN","WARE","LIGHT","CLUB"]$words$::jsonb),
('g161','compound',$name$___DROP$name$,$words$["RAIN","TEAR","BACK","EYE"]$words$::jsonb),
('g162','compound',$name$___PRINT$name$,$words$["BLUE","FINGER","FOOT","FINE"]$words$::jsonb),
('g163','compound',$name$___WORK$name$,$words$["HOME","FIELD","PAPER","NET"]$words$::jsonb),
('g164','compound',$name$___FALL$name$,$words$["WATER","NIGHT","SNOW","FREE"]$words$::jsonb),
('g165','compound',$name$___BOOK$name$,$words$["NOTE","TEXT","COOK","SCRAP"]$words$::jsonb),
('g166','compound',$name$___MARK$name$,$words$["TRADE","QUESTION","CHECK","BENCH"]$words$::jsonb),
('g167','compound',$name$___SIDE$name$,$words$["ROAD","SEA","BED","HILL"]$words$::jsonb),
('g168','compound',$name$___BIRD$name$,$words$["BLUE","BLACK","HUMMING","MOCKING"]$words$::jsonb),
('g169','compound',$name$___TIME$name$,$words$["DAY","NIGHT","BED","OVER"]$words$::jsonb),
('g170','compound',$name$___STORM$name$,$words$["SNOW","RAIN","SAND","FIRE"]$words$::jsonb),
('g171','compound',$name$___BALL$name$,$words$["FOOT","BASE","BASKET","SNOW"]$words$::jsonb),
('g172','compound',$name$___CAKE$name$,$words$["PAN","CUP","CHEESE","CARROT"]$words$::jsonb),
('g173','compound',$name$___STONE$name$,$words$["LIME","SAND","MILE","KEY"]$words$::jsonb),
('g174','compound',$name$___COAT$name$,$words$["RAIN","TRENCH","OVER","TOP"]$words$::jsonb),
('g175','compound',$name$___DOG$name$,$words$["BULL","SHEEP","WATCH","LAP"]$words$::jsonb),
('g176','compound',$name$BLUE___$name$,$words$["BELL","PRINT","BERRY","BIRD"]$words$::jsonb),
('g177','compound',$name$BLACK___$name$,$words$["BOARD","BERRY","JACK","SMITH"]$words$::jsonb),
('g178','compound',$name$HEAD___$name$,$words$["BAND","LINE","LIGHT","STONE"]$words$::jsonb),
('g179','compound',$name$FOOT___$name$,$words$["BALL","PRINT","NOTE","PATH"]$words$::jsonb),
('g180','compound',$name$BOOK___$name$,$words$["CASE","MARK","SHELF","WORM"]$words$::jsonb),
('g181','compound',$name$SUN___$name$,$words$["FLOWER","LIGHT","RISE","SET"]$words$::jsonb),
('g182','compound',$name$STAR___$name$,$words$["FISH","GAZER","LIGHT","DUST"]$words$::jsonb),
('g183','compound',$name$SNOW___$name$,$words$["BALL","MAN","FLAKE","STORM"]$words$::jsonb),
('g184','compound',$name$RAIN___$name$,$words$["DROP","BOW","COAT","FALL"]$words$::jsonb),
('g185','compound',$name$TIME___$name$,$words$["TABLE","LINE","PIECE","KEEPER"]$words$::jsonb),
('g186','compound',$name$WATER___$name$,$words$["FALL","MELON","PROOF","MARK"]$words$::jsonb),
('g187','compound',$name$HAND___$name$,$words$["BAG","SHAKE","WRITING","CUFF"]$words$::jsonb),
('g188','compound',$name$FIRE___$name$,$words$["PLACE","WORK","FLY","FIGHTER"]$words$::jsonb),
('g189','compound',$name$MOON___$name$,$words$["LIGHT","WALK","STONE","BEAM"]$words$::jsonb),
('g190','compound',$name$HOME___$name$,$words$["WORK","MADE","SICK","TOWN"]$words$::jsonb),
('g191','wordplay',$name$ANAGRAMS OF EAST$name$,$words$["EAST","SEAT","TEAS","EATS"]$words$::jsonb),
('g192','wordplay',$name$ANAGRAMS OF STOP$name$,$words$["STOP","POTS","POST","SPOT"]$words$::jsonb),
('g193','wordplay',$name$ANAGRAMS OF LEAST$name$,$words$["LEAST","STALE","STEAL","TALES"]$words$::jsonb),
('g194','wordplay',$name$RHYMES WITH BLUE$name$,$words$["TRUE","SHOE","GLUE","CLUE"]$words$::jsonb),
('g195','wordplay',$name$RHYMES WITH TIME$name$,$words$["RHYME","CHIME","LIME","DIME"]$words$::jsonb),
('g196','wordplay',$name$RHYMES WITH CAT$name$,$words$["HAT","MAT","SAT","BAT"]$words$::jsonb),
('g197','wordplay',$name$RHYMES WITH SING$name$,$words$["RING","KING","WING","THING"]$words$::jsonb),
('g198','wordplay',$name$ONE LETTER FROM COLD$name$,$words$["BOLD","GOLD","FOLD","HOLD"]$words$::jsonb),
('g199','wordplay',$name$ONE LETTER FROM MOUSE$name$,$words$["HOUSE","LOUSE","ROUSE","DOUSE"]$words$::jsonb),
('g200','wordplay',$name$ONE LETTER FROM FINE$name$,$words$["LINE","MINE","PINE","VINE"]$words$::jsonb),
('g201','wordplay',$name$HOMOPHONES OF LETTER NAMES$name$,$words$["SEA","BEE","WHY","ARE"]$words$::jsonb),
('g202','wordplay',$name$WORDS THAT SOUND LIKE NUMBERS$name$,$words$["WON","TOO","FORE","ATE"]$words$::jsonb),
('g203','meaning',$name$SYNONYMS OF ANGRY$name$,$words$["FURIOUS","IRATE","LIVID","ENRAGED"]$words$::jsonb),
('g204','meaning',$name$SYNONYMS OF HAPPY$name$,$words$["ELATED","JOYOUS","DELIGHTED","ECSTATIC"]$words$::jsonb),
('g205','meaning',$name$SYNONYMS OF SMALL$name$,$words$["TINY","MINUTE","MINUSCULE","MICROSCOPIC"]$words$::jsonb),
('g206','meaning',$name$SYNONYMS OF QUICK$name$,$words$["RAPID","SWIFT","SPEEDY","BRISK"]$words$::jsonb),
('g207','meaning',$name$SYNONYMS OF QUIET$name$,$words$["SILENT","HUSHED","MUTED","SOUNDLESS"]$words$::jsonb),
('g208','meaning',$name$WAYS TO LOOK$name$,$words$["GAZE","STARE","PEEK","GLANCE"]$words$::jsonb),
('g209','meaning',$name$WAYS TO WALK SLOWLY$name$,$words$["AMBLE","STROLL","SAUNTER","MEANDER"]$words$::jsonb),
('g210','meaning',$name$SYNONYMS OF PROTECT$name$,$words$["SHIELD","GUARD","DEFEND","SAFEGUARD"]$words$::jsonb),
('g211','meaning',$name$SYNONYMS OF ELEGANT$name$,$words$["GRACEFUL","REFINED","STYLISH","SOPHISTICATED"]$words$::jsonb),
('g212','meaning',$name$SYNONYMS OF FEAR$name$,$words$["DREAD","TERROR","PANIC","FRIGHT"]$words$::jsonb),
('g213','meaning',$name$SYNONYMS OF CRUEL$name$,$words$["HARSH","BRUTAL","VICIOUS","SAVAGE"]$words$::jsonb),
('g214','meaning',$name$SYNONYMS OF DELICIOUS$name$,$words$["TASTY","SCRUMPTIOUS","DELECTABLE","LUSCIOUS"]$words$::jsonb),
('g215','meaning',$name$SYNONYMS OF CONFUSED$name$,$words$["BAFFLED","PERPLEXED","PUZZLED","BEWILDERED"]$words$::jsonb),
('g216','meaning',$name$SYNONYMS OF COLD$name$,$words$["CHILLY","FREEZING","ICY","FRIGID"]$words$::jsonb),
('g217','meaning',$name$SYNONYMS OF HUGE$name$,$words$["ENORMOUS","GIGANTIC","MASSIVE","IMMENSE"]$words$::jsonb),
('g218','meaning',$name$WAYS TO GLITTER$name$,$words$["SPARKLE","SHIMMER","GLEAM","TWINKLE"]$words$::jsonb),
('g219','meaning',$name$SYNONYMS OF STRONG$name$,$words$["ROBUST","STURDY","SOLID","TOUGH"]$words$::jsonb),
('g220','meaning',$name$SYNONYMS OF SNEAKY$name$,$words$["SLY","CRAFTY","CUNNING","DEVIOUS"]$words$::jsonb),
('g221','meaning',$name$SYNONYMS OF CLEAN$name$,$words$["SPOTLESS","IMMACULATE","PRISTINE","UNSULLIED"]$words$::jsonb),
('g222','meaning',$name$SYNONYMS OF BRIEF$name$,$words$["SHORT","CONCISE","CURT","TERSE"]$words$::jsonb),
('g223','culture',$name$FICTIONAL DETECTIVES$name$,$words$["HOLMES","POIROT","MARPLE","MORSE"]$words$::jsonb),
('g224','culture',$name$SHAKESPEARE TRAGEDIES$name$,$words$["HAMLET","MACBETH","OTHELLO","LEAR"]$words$::jsonb),
('g225','culture',$name$GREEK GODS$name$,$words$["ZEUS","HERA","APOLLO","ATHENA"]$words$::jsonb),
('g226','culture',$name$GREEK MYTHICAL CREATURES$name$,$words$["MINOTAUR","CENTAUR","CYCLOPS","HYDRA"]$words$::jsonb),
('g227','culture',$name$THE BEATLES$name$,$words$["JOHN","PAUL","GEORGE","RINGO"]$words$::jsonb),
('g228','culture',$name$CLUEDO SUSPECT SURNAMES$name$,$words$["SCARLETT","MUSTARD","PEACOCK","PLUM"]$words$::jsonb),
('g229','culture',$name$STAR WARS PLANETS$name$,$words$["TATOOINE","NABOO","HOTH","ENDOR"]$words$::jsonb),
('g230','culture',$name$MARIO GAME CHARACTERS$name$,$words$["MARIO","LUIGI","PEACH","BOWSER"]$words$::jsonb),
('g231','culture',$name$FICTIONAL SUPERHEROES$name$,$words$["THOR","HULK","BATMAN","SUPERMAN"]$words$::jsonb),
('g232','culture',$name$GREEK MUSES$name$,$words$["CALLIOPE","CLIO","ERATO","THALIA"]$words$::jsonb),
('g233','culture',$name$JAMES BOND FILMS$name$,$words$["GOLDFINGER","SKYFALL","SPECTRE","OCTOPUSSY"]$words$::jsonb),
('g234','culture',$name$FAIRY TALE CHARACTERS$name$,$words$["CINDERELLA","RAPUNZEL","PINOCCHIO","RUMPELSTILTSKIN"]$words$::jsonb),
('g235','culture',$name$FICTIONAL WIZARDS$name$,$words$["MERLIN","GANDALF","DUMBLEDORE","SARUMAN"]$words$::jsonb),
('g236','culture',$name$FICTIONAL BEARS$name$,$words$["PADDINGTON","POOH","BALOO","YOGI"]$words$::jsonb),
('g237','culture',$name$THE FOUR HORSEMEN$name$,$words$["WAR","FAMINE","PESTILENCE","DEATH"]$words$::jsonb),
('g238','culture',$name$ART MOVEMENTS$name$,$words$["CUBISM","SURREALISM","IMPRESSIONISM","EXPRESSIONISM"]$words$::jsonb),
('g239','culture',$name$PAINTING EQUIPMENT$name$,$words$["EASEL","CANVAS","PALETTE","BRUSH"]$words$::jsonb),
('g240','culture',$name$WESTERN ZODIAC SIGNS$name$,$words$["ARIES","TAURUS","GEMINI","CANCER"]$words$::jsonb),
('g241','culture',$name$DOCTOR WHO ENEMIES$name$,$words$["DALEK","CYBERMAN","SONTARAN","AUTON"]$words$::jsonb),
('g242','culture',$name$HARRY POTTER HOUSES$name$,$words$["GRYFFINDOR","SLYTHERIN","RAVENCLAW","HUFFLEPUFF"]$words$::jsonb),
('g243','geography',$name$EUROPEAN CAPITALS$name$,$words$["LONDON","PARIS","ROME","MADRID"]$words$::jsonb),
('g244','geography',$name$MORE EUROPEAN CAPITALS$name$,$words$["BERLIN","LISBON","VIENNA","PRAGUE"]$words$::jsonb),
('g245','geography',$name$US STATES$name$,$words$["NEVADA","UTAH","MAINE","OREGON"]$words$::jsonb),
('g246','geography',$name$MAJOR RIVERS$name$,$words$["NILE","THAMES","SEINE","DANUBE"]$words$::jsonb),
('g247','geography',$name$FAMOUS MOUNTAINS$name$,$words$["EVEREST","FUJI","DENALI","KILIMANJARO"]$words$::jsonb),
('g248','geography',$name$DESERTS$name$,$words$["SAHARA","GOBI","ATACAMA","KALAHARI"]$words$::jsonb),
('g249','geography',$name$MEDITERRANEAN ISLANDS$name$,$words$["CRETE","SICILY","CYPRUS","SARDINIA"]$words$::jsonb),
('g250','geography',$name$OCEANS$name$,$words$["PACIFIC","ATLANTIC","INDIAN","ARCTIC"]$words$::jsonb),
('g251','geography',$name$ENGLISH COUNTIES$name$,$words$["KENT","DEVON","DORSET","NORFOLK"]$words$::jsonb),
('g252','geography',$name$ENGLISH CITIES$name$,$words$["YORK","LEEDS","BRISTOL","DURHAM"]$words$::jsonb),
('g253','geography',$name$SCOTTISH CITIES$name$,$words$["GLASGOW","EDINBURGH","DUNDEE","STIRLING"]$words$::jsonb),
('g254','geography',$name$WELSH CITIES$name$,$words$["CARDIFF","SWANSEA","NEWPORT","BANGOR"]$words$::jsonb),
('g255','geography',$name$EUROPEAN COUNTRIES$name$,$words$["SPAIN","GREECE","ITALY","POLAND"]$words$::jsonb),
('g256','geography',$name$LANDLOCKED EUROPEAN COUNTRIES$name$,$words$["SWITZERLAND","AUSTRIA","HUNGARY","SLOVAKIA"]$words$::jsonb),
('g257','geography',$name$FAMOUS VOLCANOES$name$,$words$["ETNA","VESUVIUS","KRAKATOA","STROMBOLI"]$words$::jsonb),
('g258','geography',$name$PACIFIC ISLAND NATIONS$name$,$words$["FIJI","SAMOA","TONGA","VANUATU"]$words$::jsonb),
('g259','geography',$name$CONTINENTS$name$,$words$["AFRICA","EUROPE","ASIA","ANTARCTICA"]$words$::jsonb),
('g260','geography',$name$ANCIENT WONDERS$name$,$words$["PYRAMID","COLOSSUS","LIGHTHOUSE","MAUSOLEUM"]$words$::jsonb),
('g261','geography',$name$ROME LANDMARKS$name$,$words$["COLOSSEUM","PANTHEON","FORUM","TREVI"]$words$::jsonb),
('g262','geography',$name$SOUTH AMERICAN COUNTRIES$name$,$words$["CHILE","PERU","BRAZIL","ECUADOR"]$words$::jsonb),
('g263','geography',$name$CITIES ON THE THAMES$name$,$words$["LONDON","OXFORD","READING","WINDSOR"]$words$::jsonb),
('g264','geography',$name$INDIAN CITIES$name$,$words$["DELHI","MUMBAI","CHENNAI","KOLKATA"]$words$::jsonb),
('g265','geography',$name$CANADIAN PROVINCES$name$,$words$["ONTARIO","QUEBEC","ALBERTA","MANITOBA"]$words$::jsonb),
('g266','geography',$name$MOUNTAIN RANGES$name$,$words$["ALPS","ANDES","HIMALAYAS","ROCKIES"]$words$::jsonb);
update elf_arcade_private.games set validator='fourfold-v1',ranked_enabled=false,min_ms=12000,score_unit='points',ranking='desc',reason='Free play while ranked FourFold is integrated.' where id='fourfold';
create function elf_arcade_private.fourfold_new() returns jsonb language plpgsql volatile set search_path='' as $$
declare kinds text[];used text[];v_kind text;g elf_arcade_private.fourfold_groups;groups jsonb;tiles jsonb;groups_out jsonb;w jsonb;gi int;i int;trial int;
 seal int;sealed_word text;shift int:=1+floor(random()*25)::int;alphabet text:='ABCDEFGHIJKLMNOPQRSTUVWXYZ';code text;
begin
 for trial in 1..60 loop
  used:='{}';groups:='[]';select array_agg(k) into kinds from(select distinct kind k from elf_arcade_private.fourfold_groups order by k) q;
  select array_agg(k) into kinds from(select k from unnest(kinds) k order by random() limit 4) q;
  foreach v_kind in array kinds loop
   select * into g from elf_arcade_private.fourfold_groups f where f.kind=v_kind and not exists(select 1 from jsonb_array_elements_text(f.words) v where v=any(used)) order by random() limit 1;
   if not found then exit;end if;
   groups:=groups||jsonb_build_array(jsonb_build_object('name',g.name,'words',g.words));used:=used||array(select jsonb_array_elements_text(g.words));
  end loop;
  exit when jsonb_array_length(groups)=4 and cardinality(used)=16;
 end loop;
 if jsonb_array_length(groups)<>4 then raise exception 'FourFold challenge generation failed';end if;
 select jsonb_agg(jsonb_build_object('id',(ord-1)::int,'word',word) order by ord) into tiles from(select u word,row_number() over(order by random()) ord from unnest(used) u) q;
 groups_out:='[]';
 for w in select value from jsonb_array_elements(groups) loop
  groups_out:=groups_out||jsonb_build_array(w||jsonb_build_object('tiles',(select jsonb_agg(value->'id' order by (value->>'id')::int) from jsonb_array_elements(tiles) t where w->'words' @> jsonb_build_array(value->>'word'))));
 end loop;
 select (value->>'id')::int,value->>'word' into seal,sealed_word from jsonb_array_elements(tiles) where length(value->>'word') between 3 and 10 order by random() limit 1;
 if seal is null then raise exception 'No suitable cipher word';end if;
 code:=translate(sealed_word,alphabet,substr(alphabet,shift+1)||substr(alphabet,1,shift));
 return jsonb_build_object('phase','battle','groups',groups_out,'tiles',tiles,'sealed_id',seal,'code',code,'shift',shift,'unlocked',false,
 'solved','[]'::jsonb,'wrong','[]'::jsonb,'mistakes',0,'seal_errors',0,'notice','');
end $$;
create function elf_arcade_private.fourfold_public(s jsonb) returns jsonb language sql immutable set search_path='' as $$
 with groups as(select (ord-1)::int i,value g from jsonb_array_elements(s->'groups') with ordinality q(value,ord)),
 solved as(select g from groups where s->'solved' @> jsonb_build_array(i)),
 removed as(select (t.value::text)::int id from solved cross join lateral jsonb_array_elements(g->'tiles') t)
 select jsonb_build_object('phase',s->>'phase','tiles',coalesce((select jsonb_agg(jsonb_build_object('id',value->'id','text',case when (value->>'id')::int=(s->>'sealed_id')::int and not (s->>'unlocked')::boolean then null else value->>'word' end) order by (value->>'id')::int) from jsonb_array_elements(s->'tiles') q where not exists(select 1 from removed where id=(q.value->>'id')::int)),'[]'::jsonb),
 'seal',case when (s->>'unlocked')::boolean then null else jsonb_build_object('id',s->'sealed_id','code',s->>'code','shift',s->'shift','length',length(s->>'code')) end,
 'solved',coalesce((select jsonb_agg(jsonb_build_object('name',g->>'name','words',g->'words') order by i) from groups where s->'solved' @> jsonb_build_array(i)),'[]'::jsonb),
 'revealed',case when s->>'phase'='done' then coalesce((select jsonb_agg(jsonb_build_object('name',g->>'name','words',g->'words') order by i) from groups where not (s->'solved' @> jsonb_build_array(i))),'[]'::jsonb) else '[]'::jsonb end,
 'mistakes',s->'mistakes','seal_errors',s->'seal_errors','notice',s->>'notice')
$$;
create function elf_arcade_private.fourfold_step(s jsonb,a jsonb) returns jsonb language plpgsql immutable set search_path='' as $$
declare k text:=a->>'type';answer text;expected text;ids int[]:='{}';p jsonb;i int;id int;g jsonb;group_idx int;
 guesses jsonb:=s->'wrong';solved jsonb:=s->'solved';q jsonb;signature text;near boolean:=false;n int;errors int;clear boolean;
begin
 if s->>'phase'<>'battle' then raise exception 'FourFold challenge has ended';end if;
 if k='unlock' then
  if (s->>'unlocked')::boolean then raise exception 'Tile already unlocked';end if;
  answer:=a->>'answer';if answer is null or answer!~'^[A-Z]{3,10}$' then raise exception 'Enter the decoded word';end if;
  select value->>'word' into expected from jsonb_array_elements(s->'tiles') where (value->>'id')::int=(s->>'sealed_id')::int;
  if answer=expected then return s||jsonb_build_object('unlocked',true,'notice','Cipher solved. Hidden tile revealed!');end if;
  errors:=(s->>'seal_errors')::int+1;
  return s||jsonb_build_object('seal_errors',errors,'notice','Not unlocked yet. Check the alphabet.','phase',case when errors>=100 then 'done' else 'battle' end);
 elsif k='group' then
  if jsonb_typeof(a->'tiles') is distinct from 'array' then raise exception 'Choose four tiles';end if;
  if jsonb_array_length(a->'tiles')<>4 then raise exception 'Choose four tiles';end if;
  for p in select value from jsonb_array_elements(a->'tiles') loop
   if not elf_arcade_private.valid_int(p,0,15) then raise exception 'Invalid tile';end if;id:=p::text::int;
   if id=any(ids) or (id=(s->>'sealed_id')::int and not (s->>'unlocked')::boolean) then raise exception 'Tile unavailable';end if;
   if exists(select 1 from jsonb_array_elements(s->'groups') with ordinality f(value,ord) where solved @> jsonb_build_array((ord-1)::int) and value->'tiles' @> jsonb_build_array(id)) then raise exception 'Tile already solved';end if;
   ids:=array_append(ids,id);
  end loop;
  select array_agg(v order by v) into ids from unnest(ids) v;signature:=array_to_string(ids,',');
  if guesses @> jsonb_build_array(signature) then return s||jsonb_build_object('notice','You already tried those four.');end if;
  for i in 0..3 loop
   if solved @> jsonb_build_array(i) then continue;end if;g:=s->'groups'->i;
   if g->'tiles' @> to_jsonb(ids) then
    solved:=solved||to_jsonb(i);return s||jsonb_build_object('solved',solved,'notice','A connection found!','phase',case when jsonb_array_length(solved)=4 then 'done' else 'battle' end);
   end if;
   select count(*) into n from jsonb_array_elements(g->'tiles') x where (x.value::text)::int=any(ids);if n=3 then near:=true;end if;
  end loop;
  n:=(s->>'mistakes')::int+1;
  return s||jsonb_build_object('wrong',guesses||to_jsonb(signature),'mistakes',n,'phase',case when n>=4 then 'done' else 'battle' end,
   'notice',case when near then 'One away. Three belong together.' else 'Not a group. Look for another connection.' end);
 end if;
 raise exception 'Invalid FourFold action';
end $$;
create function elf_arcade_private.fourfold_score(s jsonb,elapsed integer) returns integer language sql immutable set search_path='' as $$
 select round((jsonb_array_length(s->'solved')*10000+case when (s->>'unlocked')::boolean then 500 else 0 end)
 *(.7+.3*300000/(300000+greatest(0,elapsed)::numeric))/(1+.05*((s->>'mistakes')::int+(s->>'seal_errors')::int)))::int
$$;
create or replace function public.elf_arcade_start(p_game_id text,p_request_id uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_arcade_private.actor();r elf_arcade_private.attempts;g elf_arcade_private.games;ts timestamptz:=clock_timestamp();d date:=(ts at time zone 'Europe/London')::date;w text;secret jsonb;challenge jsonb;
begin
 if not elf_arcade_private.is_open() then raise exception 'Arcade is not open' using errcode='42501';end if;
 if p_request_id is null or p_game_id is null or length(p_game_id)>80 then raise exception 'Invalid request';end if;
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 ts:=clock_timestamp();d:=(ts at time zone 'Europe/London')::date;
 update elf_arcade_private.attempts set status='expired' where player_id=a and status='active' and expires_at<=ts;
 select * into r from elf_arcade_private.attempts where player_id=a and request_id=p_request_id;
 if found then
  if r.game_id<>p_game_id then raise exception 'Request already used for another game';end if;
  return elf_arcade_private.attempt_state(r);
 end if;
 select * into g from elf_arcade_private.games where id=p_game_id and elf_arcade_private.game_ranked(games);
 if not found then raise exception 'This game is free play only';end if;
 if exists(select 1 from elf_arcade_private.attempts where player_id=a and status='active') then raise exception 'A ranked game is already in progress';end if;
 if exists(select 1 from elf_arcade_private.attempts where player_id=a and started_at>ts-interval '10 seconds') then raise exception 'Please wait before starting another ranked game';end if;
 if (select count(*) from elf_arcade_private.attempts where player_id=a and uk_day=d)>=60 then raise exception 'Ranked attempts reached today; free play remains available';end if;
 w:=elf_arcade_private.weekly_game(ts);
 if g.validator='fleet-v1' then secret:=elf_arcade_private.fleet_new();challenge:=jsonb_build_object('version',1,'size',10,'ship_sizes',jsonb_build_array(5,4,3,3,2))||elf_arcade_private.fleet_public(secret);
 elsif g.validator='word-tiles-v1' then secret:=elf_arcade_private.word_new();challenge:=jsonb_build_object('version',1,'size',15,'turns',10)||elf_arcade_private.word_public(secret);
 elsif g.validator='word-salad-v1' then secret:=elf_arcade_private.salad_new();challenge:=jsonb_build_object('version',1)||elf_arcade_private.salad_public(secret);
 elsif g.validator='fourfold-v1' then secret:=elf_arcade_private.fourfold_new();challenge:=jsonb_build_object('version',1)||elf_arcade_private.fourfold_public(secret);
 else challenge:=elf_arcade_private.challenge(g.validator);end if;
 insert into elf_arcade_private.attempts(player_id,request_id,game_id,validator,challenge,started_at,expires_at,uk_day,reward_kind,reward_amount)
 values(a,p_request_id,g.id,g.validator,challenge,ts,ts+interval '2 hours',d,
 case when w=g.id then 'snowball' else 'ticket' end,g.reward)
 returning * into r;
 if secret is not null then insert into elf_arcade_private.action_state(attempt_id,secret) values(r.id,secret);end if;
 return elf_arcade_private.attempt_state(r);
end $$;
create or replace function public.elf_arcade_finish(p_attempt_id uuid,p_trace jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_arcade_private.actor();r elf_arcade_private.attempts;g elf_arcade_private.games;ts timestamptz;d date;elapsed int;n int;pending int;
begin
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 select * into r from elf_arcade_private.attempts where id=p_attempt_id and player_id=a for update;
 if not found then raise exception 'Attempt unavailable' using errcode='42501';end if;
 -- Retry exact request after a lost response; another trace never changes score or pays twice.
 if r.status='finished' then return elf_arcade_private.finish_receipt(r);end if;
 if r.status<>'active' then return jsonb_build_object('attempt_id',r.id,'status',r.status);end if;
 ts:=clock_timestamp();d:=(ts at time zone 'Europe/London')::date;
 if ts>=r.expires_at or not elf_arcade_private.is_open() then
  update elf_arcade_private.attempts set status='expired' where id=r.id;
  return jsonb_build_object('attempt_id',r.id,'status','expired');
 end if;
 select * into g from elf_arcade_private.games where id=r.game_id and elf_arcade_private.game_ranked(games) and validator=r.validator;
 if r.validator in ('fleet-v1','word-tiles-v1','word-salad-v1','fourfold-v1') then raise exception 'Use authoritative game actions';end if;
 elapsed:=floor(extract(epoch from (ts-r.started_at))*1000)::int;
 if not found or not elf_admin_private.elfington_ammo_enabled() then raise exception 'Ranked game unavailable';end if;
 if elapsed<g.min_ms or not elf_arcade_private.validate(r.validator,r.challenge,p_trace) then
  update elf_arcade_private.attempts set failures=failures+1,status=case when failures>=7 then 'invalid' else 'active' end where id=r.id returning * into r;
  return jsonb_build_object('attempt_id',r.id,'status','invalid_trace','retryable',r.status='active','reason','Invalid or incomplete play trace.');
 end if;
 r:=elf_arcade_private.complete_ranked(r,elapsed,p_trace,ts,true);
 return elf_arcade_private.finish_receipt(r);
end $$;
create or replace function elf_arcade_private.action_result(r elf_arcade_private.attempts,ack int default null) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare st elf_arcade_private.action_state;pub jsonb;begin
 select * into st from elf_arcade_private.action_state where attempt_id=r.id;
 if found then
  pub:=case r.validator when 'fleet-v1' then elf_arcade_private.fleet_public(st.secret) when 'word-tiles-v1' then elf_arcade_private.word_public(st.secret) when 'word-salad-v1' then elf_arcade_private.salad_public(st.secret) when 'fourfold-v1' then elf_arcade_private.fourfold_public(st.secret) else null end;
 end if;
 return jsonb_build_object('attempt_id',r.id,'game_id',r.game_id,'status',r.status,'state',pub,'seq',coalesce(st.seq,0),'ack_seq',ack,
 'challenge',case when st.seq is null or st.seq=0 then r.challenge else null end,
 'result',case when r.status='finished' then elf_arcade_private.finish_receipt(r) else null end)
 ||elf_arcade_private.balance(r.player_id);
end $$;
create or replace function public.elf_arcade_action(p_attempt_id uuid,p_request_id uuid,p_action jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=elf_arcade_private.actor();r elf_arcade_private.attempts;g elf_arcade_private.games;st elf_arcade_private.action_state;prev elf_arcade_private.action_receipts;h bytea;ts timestamptz;v_next jsonb;k text;sc int;
begin
 if p_request_id is null or p_action is null or jsonb_typeof(p_action) is distinct from 'object' or octet_length(p_action::text)>2048 then raise exception 'Invalid action';end if;
 h:=sha256(convert_to(p_action::text,'UTF8'));
 perform pg_advisory_xact_lock(hashtextextended(a::text,715));
 select * into r from elf_arcade_private.attempts where id=p_attempt_id and player_id=a for update;
 if not found then raise exception 'Attempt unavailable' using errcode='42501';end if;
 if r.validator not in ('fleet-v1','word-tiles-v1','word-salad-v1','fourfold-v1') then raise exception 'This game uses a completion trace';end if;
 select * into prev from elf_arcade_private.action_receipts where attempt_id=r.id and request_id=p_request_id;
 if found then
  if prev.action_hash<>h then raise exception 'Action reference already used';end if;
  -- Return the current authoritative state and original acknowledged sequence.
  return elf_arcade_private.action_result(r,prev.seq);
 end if;
 if r.status<>'active' then return elf_arcade_private.action_result(r);end if;
 ts:=clock_timestamp();
 if ts>=r.expires_at or not elf_arcade_private.is_open() then
 update elf_arcade_private.attempts set status='expired' where id=r.id returning * into r;return elf_arcade_private.action_result(r);end if;
 select * into g from elf_arcade_private.games where id=r.game_id and elf_arcade_private.game_ranked(games) and validator=r.validator;
 if not found or not elf_admin_private.elfington_ammo_enabled() then raise exception 'Ranked game unavailable';end if;
 select * into st from elf_arcade_private.action_state where attempt_id=r.id for update;
 if not found then raise exception 'Game state unavailable';end if;
 if st.last_action_at>ts-interval '200 milliseconds' then raise exception 'Wait for the previous turn to finish';end if;
 if st.seq>=110 then raise exception 'Game action limit reached';end if;
 k:=p_action->>'type';
 if r.validator='fleet-v1' then
  if k='setup' and (select count(*) from jsonb_object_keys(p_action))=2 and p_action ? 'ships' then null;
  elsif k='fire' and (select count(*) from jsonb_object_keys(p_action))=2 and p_action ? 'cell' then null;
  else raise exception 'Invalid fleet action';end if;
  v_next:=elf_arcade_private.fleet_step(st.secret,p_action);
 elsif r.validator='word-salad-v1' then
  if k is distinct from 'word' or (select count(*) from jsonb_object_keys(p_action))<>2 or not p_action ? 'path' then raise exception 'Invalid word path action';end if;
  v_next:=elf_arcade_private.salad_step(st.secret,p_action);
 elsif r.validator='fourfold-v1' then
  if (select count(*) from jsonb_object_keys(p_action))<>2 or not ((k='group' and p_action ? 'tiles') or (k='unlock' and p_action ? 'answer')) then raise exception 'Invalid FourFold action';end if;
  v_next:=elf_arcade_private.fourfold_step(st.secret,p_action);
 else
  if k='play' and (select count(*) from jsonb_object_keys(p_action))=2 and p_action ? 'tiles' then null;
  elsif k in ('pass','exchange') and (select count(*) from jsonb_object_keys(p_action))=1 then null;
  else raise exception 'Invalid word action';end if;
  v_next:=elf_arcade_private.word_step(st.secret,p_action);
 end if;
 update elf_arcade_private.action_state set secret=v_next,seq=seq+1,last_action_at=ts where attempt_id=r.id returning * into st;
 insert into elf_arcade_private.action_receipts values(r.id,p_request_id,st.seq,h);
 if r.validator='fleet-v1' and v_next->>'phase'='won' then
  sc:=jsonb_array_length(v_next->'own_shots');
  r:=elf_arcade_private.complete_ranked(r,sc,jsonb_build_object('actions',st.seq,'validator',r.validator),ts,true);
 elsif v_next->>'phase'='lost' then
  update elf_arcade_private.attempts set status='lost' where id=r.id returning * into r;
 elsif r.validator='word-salad-v1' and v_next->>'phase'='done' then
  sc:=floor(extract(epoch from (ts-r.started_at))*1000)::int;
  r:=elf_arcade_private.complete_ranked(r,greatest(g.min_ms,sc),jsonb_build_object('actions',st.seq,'validator',r.validator),ts,sc>=g.min_ms);
 elsif r.validator='fourfold-v1' and v_next->>'phase'='done' then
  sc:=floor(extract(epoch from (ts-r.started_at))*1000)::int;
  r:=elf_arcade_private.complete_ranked(r,elf_arcade_private.fourfold_score(v_next,sc),jsonb_build_object('actions',st.seq,'validator',r.validator),ts,jsonb_array_length(v_next->'solved')=4 and sc>=g.min_ms);
 elsif r.validator='word-tiles-v1' and v_next->>'phase'='done' then
  sc:=(v_next->>'score')::int;
  r:=elf_arcade_private.complete_ranked(r,sc,jsonb_build_object('actions',st.seq,'validator',r.validator),ts,sc>=25 and (v_next->>'plays')::int>=3);
 end if;
 return elf_arcade_private.action_result(r,st.seq);
end $$;
revoke all on all functions in schema elf_arcade_private from public,anon,authenticated,service_role;
commit;
