-- Ranked Word Tiles computer opponent. Independent validator/board scope;
-- old solo attempts and their score-v4 policy/receipts stay intact.
begin;
create table elf_arcade_private.word_ai_lexicon(
 signature text not null, word text not null, face_points int not null,
 primary key(signature,word)
);
insert into elf_arcade_private.word_ai_lexicon
select x.signature,w.word,x.points
from elf_arcade_private.word_dictionary w
cross join lateral (
 select string_agg(l,'' order by l) signature,sum(elf_arcade_private.letter_points(l))::int points
 from regexp_split_to_table(w.word,'') l
) x
where length(w.word) between 2 and 8;
alter table elf_arcade_private.word_ai_lexicon enable row level security;
revoke all on elf_arcade_private.word_ai_lexicon from public,anon,authenticated,service_role;

-- Hand-curated everyday vocabulary for the gentler opponents; intersect
-- with the authoritative British-variant dictionary. No alternate word rules.
create table elf_arcade_private.word_ai_common(word text primary key);
insert into elf_arcade_private.word_ai_common
select distinct w.word from unnest(string_to_array('ABLE ABOUT ABOVE ABUSE ACE ACHE ACID ACRE ACROSS ACT ACTIVE ACTOR ACTUAL ACUTE ADAPT ADD ADMIT ADOPT ADULT AFTER AGAIN AGE AGED AGENT AGREE AHEAD AID AIDE AIM AIR AIRY ALARM ALAS ALBUM ALE ALERT ALIEN ALL ALLOW ALLY ALONE ALONG ALSO ALTER ALTO ALWAYS AM AMEN AMID AMMO AMONG AMOUNT AN ANCHOR AND ANEW ANGEL ANGELS ANGER ANGLE ANGRY ANIMAL ANKLE ANSWER ANT ANTE ANY APART APE APEX APPLE APPLES APPLY APRON APT ARC ARCADE ARCH ARE AREA ARENA ARGUE ARIA ARID ARISE ARK ARM ARMOR ARMY AROMA AROUND ARRAY ARROW ART ARTE AS ASH ASIDE ASK ASSET AT ATE ATOM AUDIO AUDIT AUNT AUTO AUTUMN AVID AVOID AWAKE AWARD AWARE AWAY AWE AWFUL AXE AXES AXLE BABY BACK BACON BAD BADGE BADLY BAG BAKE BAKER BALD BALE BALL BALM BALMY BAN BAND BANE BANG BANJO BANK BAR BARB BARD BARE BARK BARN BASE BASH BASIC BASIN BAT BATCH BATH BATS BAY BE BEACH BEAD BEAK BEAM BEAN BEAR BEARD BEAST BEAT BEAUTY BED BEE BEEF BEEN BEER BEET BEFORE BEG BEGAN BEGIN BEGUN BEHIND BEING BELL BELOW BELT BENCH BEND BENT BERG BERRY BEST BET BETA BETTER BIAS BIBLE BID BIG BIGGER BIKE BILE BILL BIN BIND BIRCH BIRD BIRTH BIT BITE BLACK BLADE BLAH BLAME BLAND BLANK BLAST BLAZE BLEED BLEND BLESS BLIND BLINK BLOB BLOC BLOCK BLOOD BLOOM BLOT BLOW BLOWN BLUE BLUR BOA BOARD BOAST BOAT BOB BODIES BODY BOG BOIL BOLD BOLT BOMB BOND BONE BONUS BONY BOO BOOK BOOM BOON BOOST BOOT BOOTH BOOTS BORE BORN BOSS BOTH BOTTLE BOTTOM BOUND BOUT BOW BOWEL BOWL BOX BOXER BOY BRACE BRAIN BRAKE BRAN BRANCH BRAND BRASS BRAT BRAVE BRAY BREAD BREAK BREED BREW BRICK BRIDE BRIDGE BRIEF BRIGHT BRIM BRING BRISK BROAD BROKE BROKEN BRONZE BROW BROWN BRUSH BUBBLE BUCK BUD BUG BUILD BUILT BULB BULK BULL BUMP BUN BUNCH BUNG BUNK BUNNY BUNT BUOY BURN BURP BURR BURST BURY BUS BUSH BUST BUSY BUT BUTT BUTTER BUTTON BUY BUYER BUZZ BY BYTE CAB CABIN CABLE CACHE CAD CAFE CAGE CAKE CALF CALL CALM CAME CAMEL CAMERA CAMP CAN CANAL CANDLE CANDY CANE CANOE CAP CAPE CAR CARB CARD CARE CARGO CARP CARRY CART CARVE CASE CASH CASK CAST CASTLE CAT CATCH CATER CAUSE CAVE CEASE CEDAR CEIL CELL CENT CHAIN CHAIR CHALK CHANCE CHANGE CHAOS CHARM CHART CHASE CHAT CHEAP CHECK CHEEK CHEER CHEESE CHEF CHERRY CHESS CHEST CHEW CHIC CHIEF CHILD CHILL CHIMP CHIN CHIP CHIT CHOICE CHOIR CHOOSE CHOP CHORD CHOW CHUG CHUM CHUNK CHURCH CHURN CIGAR CIRCLE CITY CIVIC CLAD CLAIM CLAM CLAMP CLAN CLANG CLAP CLASH CLASP CLASS CLAW CLAY CLEAN CLEAR CLERK CLEVER CLICK CLIFF CLIMB CLIP CLOCK CLOD CLOG CLOSE CLOSED CLOT CLOTH CLOUD CLOWN CLUB CLUE COACH COAL COAST COAT COAX COB COCA COCK COCOA COD CODE COFFEE COG COIL COIN COKE COLA COLD COLE COLOR COLOUR COLT COMA COMB COME COMIC COMMON CON CONE COO COOK COOL COOP COP COPE COPPER COPY CORAL CORD CORE CORK CORN CORNER COST COSY COT COTE COTTON COUCH COUGH COULD COUNT COUP COUPLE COURSE COURT COUSIN COVE COVER COW COWL COY CRAB CRACK CRAFT CRAG CRAM CRANE CRASH CRATE CRAW CRAWL CRAZY CREAM CREATE CREEK CREST CREW CRIB CRIME CRISP CROOK CROP CROSS CROW CROWD CROWN CRUD CRUDE CRUEL CRUSH CRUST CRY CUB CUBE CUBIC CUFF CULL CULT CUP CUPS CURE CURL CURLY CURRY CURVE CUT CUTE CYAN CYCLE DAB DAD DAILY DAIRY DALE DAM DAME DAMP DANCE DANCER DANGER DANK DARE DARK DARN DART DASH DATA DATE DATED DAUB DAWN DAY DAYS DAZE DEAD DEAF DEAL DEALT DEAN DEAR DEATH DEBIT DEBT DEBUT DECIDE DECK DECOR DECOY DEED DEEM DEEP DEER DEFT DEGREE DELAY DELI DELL DELTA DEMO DEN DENSE DENT DENY DEPOT DEPTH DERBY DESK DETAIL DEVIL DEW DIAL DIARY DICE DID DIE DIET DIG DIGIT DILL DIM DIME DINE DINER DING DINNER DINT DIP DIRE DIRECT DIRT DIRTY DISC DISH DISK DIVE DIVER DIZZY DO DOCK DOCTOR DODGE DODO DOFF DOG DOING DOLE DOLL DOLLAR DOME DONE DONOR DOOM DOOR DOPE DOSE DOT DOTE DOUBLE DOUBT DOUGH DOVE DOWN DOZE DOZEN DRAB DRAFT DRAG DRAGON DRAIN DRAM DRAMA DRANK DRAW DRAWER DREAM DRESS DREW DRIED DRIFT DRILL DRINK DRIP DRIVE DRIVER DRONE DROOP DROP DROVE DROWN DRUG DRUM DRUNK DRY DUAL DUB DUCK DUCT DUDE DUE DUEL DUET DUG DUKE DULL DUMB DUMP DUNE DUNG DUNK DUPE DURING DUSK DUST DUSTY DUTY DWARF DYE EACH EAGER EAGLE EAR EARLY EARN EARTH EASE EASEL EAST EASY EAT EATER EBB EBONY ECHO ECRU EDGY EDIT EDITOR EEL EELS EERY EFFECT EGG EGGS EIGHT EITHER ELAN ELBOW ELDER ELECT ELEVEN ELF ELITE ELK ELL ELM ELSE EMIT EMPTY END ENEMY ENERGY ENJOY ENOUGH ENTER ENTRY ENVY EPIC EQUAL EQUIP ERA ERIC ERR ERST ESCAPE ESSAY EVE EVEN EVENT EVER EVERY EVIL EXACT EXAM EXCEL EXIST EXIT EXON EXTRA EYE FABLE FACE FACED FACT FAD FADE FAIL FAINT FAIR FAIRY FAITH FAKE FALL FALSE FAME FAMILY FAMOUS FAN FANCY FANG FAR FARE FARM FAST FAT FATAL FATE FATHER FATTY FAULT FAUNA FAVOR FAWN FAX FAZE FEAR FEAST FEAT FED FEE FEED FEEL FEET FELL FELLOW FELT FEMALE FEN FENCE FEND FERN FERRY FETCH FEUD FEW FEWER FIAT FIB FIBER FIBRE FIEF FIELD FIERY FIFTH FIFTY FIG FIGHT FIGURE FILE FILL FILM FIN FINAL FIND FINE FIR FIRE FIRM FIRST FISH FIST FIT FIVE FIX FIXED FIZZ FLAG FLAK FLAME FLAP FLASH FLASK FLAT FLAW FLEA FLED FLEE FLEET FLESH FLEW FLEX FLICK FLIES FLING FLIP FLIT FLOAT FLOCK FLOE FLOOD FLOOR FLOP FLORA FLOUR FLOW FLOWER FLOWN FLU FLUE FLUID FLUSH FLUTE FLUX FLY FOAM FOB FOCAL FOCUS FOE FOG FOGGY FOLD FOLIO FOLK FOLLY FOND FONT FOOD FOOL FOOT FOR FORCE FORD FORE FOREST FORGE FORK FORM FORMAL FORT FORTH FORTY FORUM FOUL FOUND FOUR FOWL FOX FRAME FRANK FRAUD FRAY FREAK FREE FRESH FRET FRIED FRO FROG FROM FRONT FROST FROZEN FRUIT FRY FUEL FULL FULLY FUME FUN FUND FUNK FUNNY FUR FURL FURRY FURY FUSE FUSS FUTURE FUZZ GADGET GAG GAILY GAIN GAIT GAL GALA GALE GALL GAME GAMER GAMMA GANG GAP GAPE GARB GARDEN GARLIC GAS GATE GATES GAUGE GAUNT GAVE GAVEL GAZE GEAR GEEK GEL GELS GEM GENE GENRE GENT GENTLE GERM GET GHOST GIANT GIG GILD GILL GILT GIN GINGER GIRD GIRL GIVE GIVEN GLAD GLAND GLARE GLASS GLAZE GLEAM GLEE GLEN GLIB GLIDE GLOB GLOBE GLOOM GLORY GLOSS GLOVE GLOW GLUE GLUM GLUT GNAT GNAW GO GOALS GOAT GOD GOES GOING GOLD GOLDEN GOLF GONE GONG GOOD GOOF GOOSE GORE GORGE GORY GOSH GOT GOUGE GOUT GOWN GRAB GRACE GRAD GRADE GRAIN GRAM GRAND GRANT GRAPE GRAPH GRASP GRASS GRATE GRAVE GRAVY GRAY GREAT GREED GREEK GREEN GREET GREW GREY GRID GRIEF GRILL GRIM GRIME GRIN GRIND GRIP GRIT GROAN GROG GROOM GROSS GROUP GROW GROWN GRUB GUARD GUESS GUEST GUIDE GUILD GUILT GUISE GUITAR GULF GULL GULP GUM GUMS GUN GURU GUSH GUST GUT GUTS GUY GUYS HABIT HACK HAD HAG HAIL HAIR HAIRY HALE HALF HALL HALO HALT HAM HAMMER HAND HANDLE HANDY HANG HAPPEN HAPPY HARD HARDY HARE HARK HARM HARP HAS HASH HAST HASTY HAT HATCH HATE HATH HAUL HAVE HAVEN HAVOC HAWK HAY HAZE HAZEL HE HEAD HEADY HEAL HEALTH HEAP HEAR HEARD HEART HEAT HEATH HEAVE HEAVY HEDGE HEED HEEL HEFT HEFTY HEIGHT HEIR HELD HELL HELLO HELM HELP HEM HEMP HEN HENCE HER HERB HERBS HERD HERE HERO HERS HEWN HEY HICK HID HIDDEN HIDE HIGH HIKE HIKER HILL HILT HIM HIND HINGE HINT HIP HIRE HIS HISS HIT HIVE HOAX HOB HOBBY HOBO HOCK HOCKEY HOG HOIST HOLD HOLDER HOLE HOLLY HOLY HOME HOMES HONE HONEST HONEY HONK HONOR HOOD HOOF HOOK HOOP HOOT HOP HOPE HOPED HORN HORSE HORSES HOSE HOST HOT HOTEL HOUND HOUR HOUSE HOUSES HOW HOWL HUB HUE HUFF HUG HUGE HUGS HULK HULL HUM HUMAN HUMID HUMOR HUMP HUNG HUNGRY HUNT HURRY HURT HUSH HUSK HUSKY HUT HYMN HYPE ICE ICED ICON ICY IDEA IDEAL IDLE IDLY IDOL IF ILL IMAGE IMP IMPLY IN INCH INDEX INFER INFO INK INKS INN INNER INNS INPUT INTER INTO INTRO ION IOTA IRE IRIS IRK IRON IS ISLAND ISLE IT ITCH ITEM IVORY IVY JAB JABS JACK JACKET JADE JAIL JAKE JAM JAMB JAR JARS JAVA JAW JAY JAZZ JEEP JEER JELLY JERSEY JEST JET JETS JEWEL JIBE JIG JILT JINX JOB JOBS JOG JOIN JOINT JOKE JOKER JOLLY JOLT JOY JOYS JUDG JUDGE JUG JUICE JUICY JUMBO JUMP JUMPY JUNIOR JUNK JUROR JURY JUST JUT JUTE KARMA KAYAK KEBAB KEEN KEEP KEEPS KEG KELP KEN KEPT KERN KEY KEYS KICK KID KILN KILO KILT KIN KIND KING KINK KIOSK KISS KIT KITE KITTY KIWI KNACK KNEE KNEEL KNEW KNIFE KNIT KNOB KNOCK KNOT KNOW KNOWN KOALA LAB LABEL LABOR LABS LACE LACK LACY LAD LADDER LADE LADEN LADY LAG LAID LAIN LAIR LAKE LAMB LAME LAMP LAND LANE LANK LAP LAPS LARD LARGE LARK LASER LASH LASS LAST LATE LATER LATTER LAUD LAUGH LAVA LAW LAWN LAWS LAX LAY LAYER LAZY LEA LEAD LEADER LEAF LEAFY LEAK LEAN LEAP LEARN LEASE LEASH LEAST LEAVE LEAVES LED LEDGE LEE LEEK LEER LEES LEFT LEG LEGAL LEMON LEND LENGTH LENS LENT LESS LESSON LEST LET LETTER LEVEL LEVER LEVY LIAR LICE LICK LID LIE LIED LIEN LIES LIEU LIFE LIFT LIGHT LIGHTS LIKE LIKED LILAC LILY LIMB LIME LIMIT LIMP LINE LINEN LINER LINGO LINK LINKS LINT LION LIP LIPS LIRA LISP LIST LISTEN LIT LITE LITER LITRE LITTLE LIVE LIVELY LIVEN LLAMA LOAD LOAF LOAM LOAN LOB LOBBY LOBE LOBS LOCAL LOCK LODGE LOFT LOFTS LOG LOGIC LOGO LOIN LONDON LONE LONG LOO LOOK LOOM LOON LOOP LOOSE LOOT LOP LOPE LORD LORE LORN LORRY LOSE LOSER LOSS LOST LOT LOTS LOTUS LOUD LOUT LOVE LOVELY LOVER LOW LOWER LOWS LOYAL LUCID LUCK LUG LULL LUMBER LUMP LUNG LURE LURK LUSH LUST LUTE LUXURY LYNX LYRIC MACE MACH MACRO MAD MADAM MADE MAGE MAGI MAGIC MAGMA MAIL MAIM MAIN MAJOR MAKE MAKER MALE MALL MALT MAMA MAN MANE MANGO MANOR MANY MAP MAPLE MAR MARCH MARE MARK MARKET MARL MARSH MART MASH MASK MASON MASS MAST MASTER MAT MATCH MATE MATHS MATTER MAUL MAW MAY MAYOR MAZE ME MEAD MEAL MEAN MEANT MEAT MEDAL MEDIA MEDIC MEDIUM MEEK MEET MELON MELT MEMBER MEMO MEMORY MEN MEND MENTAL MENU MERCY MERE MERGE MERIT MERRY MESH MESS MESSY MET METAL METER METRE MEW MICE MICRO MID MIDDLE MIDI MIDST MIEN MIGHT MILD MILE MILK MILL MIME MINCE MIND MINE MINK MINOR MINT MINUS MINUTE MIRE MISS MIST MITE MITT MIX MIXED MIXER MOAN MOAT MOB MOBILE MOBS MOCHA MOCK MOD MODE MODEL MODEM MOIST MOLD MOLE MOLT MOMENT MONEY MONK MONO MONTH MOO MOOD MOON MOOR MOOT MOP MORAL MORE MORN MOSS MOST MOTEL MOTH MOTHER MOTION MOTOR MOTTO MOUNT MOUSE MOUTH MOVE MOVIE MOW MUCH MUCK MUCUS MUD MUDDY MUG MULCH MULE MULL MUM MUMMY MURAL MUSEUM MUSIC MUSK MUSS MUST MUTE MY MYTH NAB NAG NAIL NAILS NAKED NAME NAP NAPE NASAL NASTY NATURE NAVEL NAVY NAY NEAR NEARLY NEAT NECK NEED NEEDY NEON NEPHEW NERD NERVE NEST NET NEVER NEW NEWLY NEWS NEWT NEXT NIB NICE NICK NIECE NIGHT NIL NINE NINJA NIP NIT NO NOBLE NOD NODE NOEL NOISE NONE NOOK NOON NOPE NOR NORMAL NORTH NOSE NOT NOTCH NOTE NOTICE NOUN NOVA NOVEL NOW NUB NUMB NUMBER NUN NURSE NUT NYLON OAK OAR OAT OATH OBEY OBJECT OBOE OCCUR OCEAN ODD ODDS ODE ODIN OF OFF OFFER OFFICE OFT OFTEN OGRE OIL OINK OKAY OLD OLIVE OMEN OMIT ON ONCE ONE ONES ONION ONLY ONSET ONTO ONUS OOZE OPAL OPEN OPERA OPT OR ORAL ORANGE ORB ORBIT ORCA ORCS ORDER ORE ORES ORGAN ORIGIN OTHER OTTER OUGHT OUNCE OUR OURS OUST OUT OUTER OVAL OVEN OVER OWE OWL OWLS OWN OWNER OX OXIDE PACE PACK PACT PAD PADS PAGE PAID PAIL PAIN PAIR PAL PALACE PALE PALL PALM PAN PANE PANEL PANG PANIC PANT PANTS PAP PAPA PAPER PAR PARCEL PARE PARENT PARK PARROT PART PARTY PASS PAST PASTA PASTE PASTRY PAT PATCH PATE PATH PATIO PAUSE PAVE PAW PAWN PAY PAYS PEA PEACE PEACH PEAK PEAL PEAR PEARL PEAS PEAT PECK PEDAL PEEL PEEP PEER PEG PELT PEN PENAL PEND PENNY PENS PENT PEON PEOPLE PEP PEPPER PER PERCH PERK PERM PERSON PEST PET PETAL PETS PEW PEWS PHASE PHEW PHONE PHOTO PHRASE PIANO PICK PIE PIECE PIER PIG PIKE PILE PILL PILOT PIN PINCH PINE PING PINK PINS PINT PIP PIPE PIPS PIT PITA PITCH PITH PITY PIXEL PIZZA PLACE PLAID PLAIN PLAN PLANE PLANK PLANT PLAT PLATE PLAY PLAYER PLAZA PLEA PLEAD PLEB PLED PLOD PLOP PLOT PLOW PLOY PLUCK PLUG PLUM PLUME PLUS PLUSH PLY POCK POCKET POD POEM POET POINT POKE POLAR POLE POLICE POLKA POLL POLO POMP POND PONE PONY POOL POOR POP POPE POPS PORCH PORE PORK PORT POSE POSED POSH POST POT POTATO POUCH POUND POUT POW POWDER POWER PRAM PRAY PREP PRESS PRETTY PREY PRICE PRIDE PRIG PRIM PRIME PRINCE PRINT PRIOR PRISM PRIZE PRO PROBE PROD PROF PRONE PROOF PROP PROSE PROUD PROVE PROW PROXY PRUNE PRY PUB PUCK PUFF PUG PUGS PULL PULP PUMA PUMP PUN PUNK PUNT PUP PUPIL PUPPY PURE PURL PURPLE PURR PURSE PUS PUSH PUSS PUT PUTS PUTT QUADS QUAI QUEEN QUERY QUEST QUEUE QUICK QUIET QUILT QUIP QUIT QUITE QUIZ QUOTA QUOTE RABBIT RACE RACK RACKET RACY RADAR RADIO RAFT RAG RAGE RAGS RAID RAIL RAIN RAINY RAISES RAKE RALLY RAM RAMP RAN RANCH RANDOM RANG RANGE RANK RANT RAP RAPID RAPT RARE RASH RASP RAT RATE RATIO RATS RAVE RAVEN RAW RAY RAYS RAZE REACH REACT READ READER READY REAL REALM REAM REAP REAR REASON REBEL RECAP RECORD RED REDDER REED REEK REEL REF REFER REIGN REIN RELAX RELAY RELIC RELY REND RENEW RENT REP REPAY REPLY RESCUE RESIN REST RESULT RETRO RETURN REWARD RHEA RHYME RIB RIBBON RICE RICH RICK RID RIDE RIDER RIDGE RIFE RIFLE RIFT RIG RIGHT RIGID RIGOR RILL RIM RIND RING RINK RINSE RIOT RIP RIPE RIPS RISE RISK RISKY RITE RIVAL RIVER RIVERS ROAD ROAM ROAR ROAST ROB ROBE ROBOT ROCK ROCKET ROCKY ROD RODE ROE ROES ROGUE ROLE ROLL ROMP ROOD ROOF ROOK ROOM ROOMY ROOT ROOTS ROPE ROSE ROSY ROT ROTE ROTOR ROTS ROUGE ROUGH ROUND ROUT ROUTE ROVE ROW ROWS ROYAL RUB RUBE RUDE RUE RUED RUES RUFF RUG RUGBY RUGS RUIN RULE RULER RUM RUMBA RUMP RUN RUNE RUNG RUNNER RUNS RUNT RURAL RUSE RUSH RUST RUT RUTH RYE SAC SACK SAD SADLY SAFE SAFELY SAFER SAG SAGA SAGE SAID SAIL SAKE SALAD SALE SALON SALT SALTY SAME SAND SANDY SANE SANG SANK SANS SAP SARI SASH SAT SATE SATIN SATS SAUCE SAUNA SAVE SAW SAX SAY SCALE SCALP SCAM SCAN SCAR SCARE SCARF SCARY SCAT SCENE SCENT SCHOOL SCOPE SCORE SCOT SCOUT SCRAP SCREEN SCREW SCRUB SCUD SCUM SEA SEAL SEAM SEAR SEAS SEAT SECK SECOND SECRET SECT SEDAN SEE SEED SEEDS SEEK SEEM SEEN SEEP SEER SELF SELL SEND SENDER SENIOR SENSE SENT SERA SERE SERVE SERVER SET SETS SETUP SEVEN SEW SEWN SHAD SHADE SHAFT SHAG SHAH SHAKE SHALL SHAM SHAME SHAPE SHARE SHARK SHARP SHAVE SHE SHED SHEEP SHEER SHEET SHELF SHELL SHIFT SHIM SHIN SHINE SHINY SHIP SHIRT SHOCK SHOD SHOE SHOO SHOOT SHOP SHORE SHORT SHOT SHOUT SHOVE SHOW SHOWN SHRUB SHRUG SHUT SHY SIC SICK SIDE SIEGE SIFT SIGH SIGHT SIGMA SIGN SILK SILL SILLY SILO SILT SILVER SIMPLE SINCE SINE SING SINK SIP SIR SIRE SIREN SISTER SIT SITE SITS SIX SIXTH SIZE SKATE SKEW SKI SKID SKILL SKIM SKIN SKIP SKIT SKULL SKUNK SKY SLAB SLAG SLAM SLAP SLAT SLATE SLAW SLAY SLED SLEEK SLEEP SLEW SLICE SLID SLIDE SLIM SLING SLIP SLIT SLOB SLOE SLOG SLOP SLOPE SLOT SLOTH SLOW SLUG SLUM SLUMP SLUR SLY SMALL SMART SMASH SMELL SMILE SMIRK SMOG SMOKE SMOKY SMOOTH SMUG SNACK SNAG SNAIL SNAKE SNAP SNARE SNEAK SNEER SNIFF SNIP SNIPE SNOB SNOOP SNORE SNOT SNOW SNOWY SNUG SO SOAK SOAP SOAR SOB SOBER SOBS SOCCER SOCIAL SOCK SOCKET SOD SODA SOFA SOFT SOIL SOLAR SOLD SOLE SOLID SOLO SOLVE SOME SON SONAR SONG SONGS SONIC SOON SOOT SOP SORE SORRY SORT SOUL SOUND SOUP SOUR SOUTH SOW SOWN SOY SPA SPACE SPADE SPAM SPAN SPAR SPARE SPARK SPAT SPAWN SPAY SPEAK SPEAR SPEC SPED SPEECH SPEED SPELL SPEND SPENT SPEW SPICE SPICY SPIDER SPIKE SPILL SPIN SPINE SPIT SPITE SPLIT SPOIL SPOKE SPOON SPORT SPOT SPRAY SPREE SPRIG SPRY SPUD SPUN SPUR SPY SQUAD SQUARE SQUAT STAB STABLE STACK STAFF STAG STAGE STAGES STAIN STAIR STAKE STALE STALK STALL STAMP STAND STANK STAR STARE STARK STARS START STASH STAT STATE STAVE STAY STAYS STEAD STEAK STEAL STEAM STEEL STEEP STEER STEM STEP STERN STEW STICK STIFF STILL STING STINK STIR STOCK STOIC STONE STONES STOOD STOOL STOOP STOP STORE STORK STORM STORY STOUT STOVE STOW STRAP STRAW STRAY STRIP STUB STUCK STUD STUDY STUFF STUMP STUN STUNT STY STYE STYLE SUB SUBS SUCH SUCK SUE SUED SUET SUGAR SUIT SUITE SULK SUM SUMMER SUMS SUN SUNDAY SUNG SUNK SUNNY SUNUP SUP SUPER SUPPER SURE SURELY SURF SURGE SUSHI SUSS SWAB SWAM SWAMI SWAMP SWAN SWAP SWARM SWAT SWAY SWEAR SWEAT SWEEP SWEET SWELL SWEPT SWIFT SWIM SWING SWIPE SWIRL SWORD SWUM SYRUP TAB TABLE TABLET TABOO TABS TACK TACO TACT TAD TAG TAGS TAIL TAKE TAKEN TALC TALE TALK TALL TALLY TALON TAME TAMP TAN TANG TANGO TANGY TANK TAP TAPE TAPER TAPS TAR TARE TARGET TARN TARO TARP TARRY TART TASK TASTE TASTER TASTY TAT TAUT TAX TAXI TEA TEACH TEAL TEAM TEAR TEAS TEASE TEAT TECH TEDDY TEE TEEM TEEN TEES TEETH TELL TEMP TEMPO TEN TEND TENET TENOR TENSE TENT TENTH TERM TERN TEST TEXT THANK THAW THE THEE THEFT THEIR THEM THEME THEN THERE THESE THEY THICK THIEF THIGH THING THINK THIRD THORN THOSE THREE THREW THROW THUD THUG THUMB THUS THY THYME TIARA TIBIA TIC TICK TICKET TIDE TIDY TIE TIED TIER TIES TIFF TIGER TIGHT TIKE TIL TILE TILL TILT TIMBER TIME TIMED TIMER TIMID TIN TINE TING TINT TINY TIP TIPS TIPSY TIRE TIRED TITLE TO TOAD TOAST TOBY TODAY TOE TOFU TOIL TOKEN TOLD TOLL TOMATO TOMB TOME TON TONE TONG TONGUE TONIC TOO TOOK TOOL TOOT TOOTH TOP TOPE TOPIC TOPS TOR TORCH TORE TORI TORN TORSO TORT TOSS TOT TOTAL TOTE TOUCH TOUGH TOUR TOUT TOW TOWARD TOWEL TOWER TOWN TOXIC TOXIN TOY TOYS TRACE TRACK TRADE TRAIL TRAIN TRAIT TRAM TRAMP TRAP TRASH TRAVEL TRAWL TRAY TREAD TREAT TREE TREK TREND TRET TRIAL TRIBE TRICK TRIED TRIM TRIO TRIP TRIPE TROD TROOP TROPHY TROT TROUT TROY TRUCE TRUCK TRUE TRULY TRUMP TRUNK TRUST TRUTH TRY TUB TUBE TUBER TUCK TUFT TUG TULIP TUMOR TUNA TUNE TUNER TURBO TURF TURK TURN TURP TURTLE TUSH TUSK TUTOR TUTU TWEAK TWEED TWEET TWELVE TWENTY TWICE TWIG TWIN TWINE TWIST TWIT TWO TYING TYPE TYPO UDDER UDON UGLY ULCER ULTRA UNCLE UNDER UNDO UNDUE UNFIT UNIFY UNION UNIQUE UNIT UNITED UNITY UNTIL UNTO UP UPON UPPER UPSET URBAN URGE URN URNS US USAGE USE USED USEFUL USER USES USHER USUAL UTTER UVEA VAGUE VALET VALID VALLEY VALOR VALUE VALVE VAN VANE VANS VAPOR VARY VASE VAST VAT VATS VAULT VEAL VEEP VEER VEGAN VEIL VEIN VELD VEND VENOM VENT VENUE VERGE VERSE VERVE VERY VEST VET VETO VETS VIA VIBE VICE VIDE VIDEO VIE VIEW VIGIL VIGOR VILE VILLA VIM VINE VINO VINYL VIOL VIOLA VIOLET VIPER VIRAL VIRUS VISA VISE VISIT VISITS VISTA VITA VITAL VIVA VIVID VOCAL VODKA VOGUE VOICE VOID VOLE VOLT VOTE VOTER VOTING VOUCH VOW VOWEL VOWS WAD WADE WADI WAFT WAG WAGE WAGON WAGS WAIF WAIL WAIST WAIT WAITER WAIVE WAKE WALE WALK WALKER WALL WALLET WALNUT WALTZ WAN WAND WANE WANT WANTED WAR WARD WARE WARM WARN WARP WART WARTS WARY WAS WASH WASHER WASP WASTE WATCH WATER WATERS WATT WAVE WAVY WAX WAXY WAY WAYS WE WEAK WEAL WEAN WEAR WEARY WEAVE WEB WED WEDGE WEE WEED WEEDS WEEK WEEP WEFT WEIGH WEIRD WELD WELL WELSH WELT WEND WENT WEPT WERE WEST WET WHAT WHEAT WHEEL WHERE WHET WHEY WHICH WHILE WHIM WHINE WHIP WHIRL WHISK WHIT WHITE WHIZ WHO WHOA WHOLE WHOM WHOSE WHY WICK WIDE WIDELY WIDEN WIDTH WIELD WIFE WIG WIGS WILD WILE WILL WILT WIMP WIN WIND WINE WING WINGS WINK WINO WINTER WIPE WIRE WIRY WISE WISH WISP WIT WITCH WITH WITS WITTY WIZ WOAD WOE WOES WOK WOKE WOLF WOMAN WOMB WOMEN WON WONDER WONT WOO WOOD WOODEN WOODS WOODY WOOF WOOL WOOLY WORD WORDS WORDY WORE WORK WORKER WORLD WORM WORN WORRY WORSE WORST WORT WORTH WOULD WOUND WOVE WOVEN WOW WRAP WRECK WREN WRIST WRIT WRITE WRITER WRONG WROTE WRY YACHT YAK YAKS YAM YAMS YANK YAP YARD YARN YAW YAWN YEA YEAH YEAR YEARN YEAST YELL YELLOW YELP YENS YES YET YETI YEW YEWS YIELD YIN YOKE YOLK YORE YOU YOUNG YOUR YOURS YOWL ZAP ZEAL ZEBRA ZEBU ZEN ZERO ZEST ZESTY ZETA ZIG ZINC ZING ZIP ZIPPER ZIPS ZONE ZOO ZOOM',' ')) b(word)
cross join lateral unnest(array[b.word,b.word||'S',b.word||'ED',b.word||'ING',b.word||'ER',b.word||'ES']) x(word)
join elf_arcade_private.word_dictionary w on w.word=x.word where length(w.word) between 2 and 6;
alter table elf_arcade_private.word_ai_common enable row level security;
revoke all on elf_arcade_private.word_ai_common from public,anon,authenticated,service_role;

create function elf_arcade_private.word_ai_new(d int) returns jsonb
language plpgsql volatile security definer set search_path='' as $$
declare s jsonb:=elf_arcade_private.word_new();other jsonb;
begin
 if d is null or d not between 1 and 3 then raise exception 'Choose Easy, Normal or Hard';end if;
 other:=elf_arcade_private.word_draw(jsonb_build_object('rack','[]'::jsonb,'bag',s->'bag'));
 return s||jsonb_build_object('difficulty',d,'cpu_rack',other->'rack','bag',other->'bag','cpu_score',0,'cpu_plays',0,'cpu_last_words','[]'::jsonb,'cpu_last_cells','[]'::jsonb,'cpu_last_type',null,'cpu_last_points',0,'last_points',0,'last_type',null,'match_outcome',null,'fair_draw_seed',gen_random_uuid()::text);
end $$;
create function elf_arcade_private.word_ai_public(s jsonb) returns jsonb
language sql immutable set search_path='' as $$
 select elf_arcade_private.word_public(s)||jsonb_build_object(
 'difficulty',s->'difficulty','cpu_score',s->'cpu_score','cpu_rack_count',jsonb_array_length(s->'cpu_rack'),
 'cpu_last_words',s->'cpu_last_words','cpu_last_cells',s->'cpu_last_cells','cpu_last_type',s->'cpu_last_type','cpu_last_points',s->'cpu_last_points',
 'last_points',s->'last_points','last_type',s->'last_type','match_outcome',s->'match_outcome')
$$;

-- Reuse the existing practice AI's anchored word-search strategy, using a
-- precomputed alphagram index rather than scanning a mutable client dictionary.
-- Only the computer's rack and public board participate in decisions. The
-- authoritative word_step checks EVERY proposed main/cross word and premium.
-- All three opponents use the identical tile supply and scoring/rules.
create function elf_arcade_private.word_ai_choose(s jsonb,d int) returns jsonb
language plpgsql volatile security definer set search_path='' as $$
declare b jsonb:=s->'board';rack jsonb:=s->'rack';rec record;
 empty_board boolean:=b='{}'::jsonb;maxlen int:=(array[4,6,8])[d];attempts int:=0;budget int:=(array[90,220,550])[d];
 anchor int;dir int;k int;j int;cell int;first_cell int;last_cell int;
 l text;slot int;ids int[];p jsonb;ok boolean;trial jsonb;best jsonb;best_score int:= -1000000;trial_score int;quality int;target_score int:=(array[10,22,1000])[d];
begin
 -- Generate subsets of the actual seven rack tiles (including expansions of
 -- blanks only when taken). Combine with one public board anchor letter.
 for rec in with recursive rs(n,letters) as (
  select 0,''::text
  union
  select rs.n+1,rs.letters||z.l from rs
  cross join lateral (
   select ''::text l union all
   select rack->>rs.n where rack->>rs.n<>'?'
   union all select chr(i) from generate_series(65,90) i where rack->>rs.n='?'
  ) z where rs.n<jsonb_array_length(rack) and length(rs.letters||z.l)<=maxlen
 ), subsets as (
  select distinct (select string_agg(ch,'' order by ch) from regexp_split_to_table(letters,'') ch) signature
  from rs where n=jsonb_array_length(rack) and length(letters)>0
 ), anchors as (
  select distinct value->>'l' anchor_letter from jsonb_each(b) union all select '' where empty_board
 ), sigs as (
  select distinct a.anchor_letter,(select string_agg(ch,'' order by ch) from regexp_split_to_table(sub.signature||a.anchor_letter,'') ch) signature
  from subsets sub cross join anchors a where length(sub.signature||a.anchor_letter) between 2 and maxlen
 ), candidates as (
  select distinct w.word,w.face_points,a.anchor_letter
  from sigs a join elf_arcade_private.word_ai_lexicon w using(signature) where d=3 or exists(select 1 from elf_arcade_private.word_ai_common c where c.word=w.word)
 )
 select * from candidates order by
 case when d<3 then abs(face_points-(array[5,10,25])[d]) else -face_points end,
 case when d=1 then length(word) else -length(word) end,word,anchor_letter
 limit (array[160,400,900])[d]
 loop
  for anchor in select key::int from jsonb_each(b) where value->>'l'=rec.anchor_letter union all select 112 where empty_board order by 1 loop
   foreach dir in array array[1,15] loop
    for k in 1..length(rec.word) loop
     if not empty_board and substr(rec.word,k,1)<>rec.anchor_letter then continue;end if;
     first_cell:=anchor-(k-1)*dir;last_cell:=first_cell+(length(rec.word)-1)*dir;
     if first_cell<0 or last_cell>224 or (dir=1 and first_cell/15<>last_cell/15) then continue;end if;
     ids:='{}';p:='[]';ok:=true;
     for j in 1..length(rec.word) loop
      cell:=first_cell+(j-1)*dir;l:=substr(rec.word,j,1);
      if b ? cell::text then
       if b->cell::text->>'l'<>l then ok:=false;exit;end if;
      else
       select q.n::int-1 into slot from jsonb_array_elements_text(rack) with ordinality q(tile,n)
       where not (q.n::int-1=any(ids)) and q.tile in (l,'?') order by (q.tile='?'),q.n limit 1;
       if slot is null then ok:=false;exit;end if;
       ids:=array_append(ids,slot);p:=p||jsonb_build_array(jsonb_build_object('cell',cell,'slot',slot,'letter',l));
      end if;
     end loop;
     if not ok or cardinality(ids)=0 then continue;end if;
     attempts:=attempts+1;
     begin
      trial:=elf_arcade_private.word_step(s,jsonb_build_object('type','play','tiles',p));
      trial_score:=(trial->>'score')::int-(s->>'score')::int;
      if d<3 and exists(select 1 from jsonb_array_elements_text(trial->'last_words') x(word) where not exists(select 1 from elf_arcade_private.word_ai_common c where c.word=x.word)) then continue;end if;
      quality:=case when d=3 then trial_score else 1000-abs(trial_score-target_score)*10+case when trial_score<=target_score then 1 else 0 end end;
      if quality>best_score then best_score:=quality;best:=jsonb_build_object('type','play','tiles',p);end if;
      if d<3 and trial_score=target_score then return best;end if;
     exception when raise_exception then null;
     end;
     if attempts>=budget then return coalesce(best,jsonb_build_object('type',case when jsonb_array_length(s->'bag')>=7 then 'exchange' else 'pass' end));end if;
    end loop;
   end loop;
  end loop;
 end loop;
 return coalesce(best,jsonb_build_object('type',case when jsonb_array_length(s->'bag')>=7 then 'exchange' else 'pass' end));
end $$;

create function elf_arcade_private.word_ai_step(s jsonb,a jsonb) returns jsonb
language plpgsql volatile security definer set search_path='' as $$
declare player jsonb;cpu jsonb;move jsonb;d int:=(s->>'difficulty')::int;ppts int;cpts int;cpu_cells jsonb;ended boolean;
begin
 if s->>'phase'<>'battle' or (s->>'turns_left')::int<=0 then raise exception 'Word challenge has ended';end if;
 -- A successful player turn and an opponent response commit atomically.
 player:=elf_arcade_private.word_step(s,a);
 ppts:=(player->>'score')::int-(s->>'score')::int;
 cpu:=jsonb_build_object('phase','battle','rack',s->'cpu_rack','bag',player->'bag','board',player->'board','score',s->'cpu_score','plays',s->'cpu_plays','turns_left',s->'turns_left','last_words','[]'::jsonb,'fair_draw_seed',(s->>'fair_draw_seed')||':computer');
 move:=elf_arcade_private.word_ai_choose(cpu,d);
 cpu:=elf_arcade_private.word_step(cpu,move);
 cpts:=(cpu->>'score')::int-(s->>'cpu_score')::int;
 select coalesce(jsonb_agg(t->'cell'),'[]'::jsonb) into cpu_cells from jsonb_array_elements(coalesce(move->'tiles','[]'::jsonb)) t;
 ended:=(player->>'turns_left')::int=0 or (jsonb_array_length(cpu->'bag')=0 and (jsonb_array_length(player->'rack')=0 or jsonb_array_length(cpu->'rack')=0));
 return player||jsonb_build_object('board',cpu->'board','bag',cpu->'bag','cpu_rack',cpu->'rack','cpu_score',cpu->'score','cpu_plays',cpu->'plays',
 'cpu_last_words',cpu->'last_words','cpu_last_cells',cpu_cells,'cpu_last_type',move->>'type','cpu_last_points',cpts,
 'last_points',ppts,'last_type',a->>'type','phase',case when ended then 'done' else 'battle' end,
 'match_outcome',case when not ended then null when (player->>'score')::int>(cpu->>'score')::int then 'win' when (player->>'score')::int=(cpu->>'score')::int then 'draw' else 'loss' end);
end $$;
-- Earned tile score only, with a visible difficulty-sensitive victory bonus;
-- no bonus for idle/pass-only, no hidden rack scaling or automatic payout.
create function elf_arcade_private.word_ai_reward_raw(s jsonb) returns int
language sql immutable set search_path='' as $$
 select (s->>'score')::int + case when s->>'match_outcome'='win' then (array[15,30,45])[(s->>'difficulty')::int] else 0 end
$$;

do $patch$
declare x record;src text;occ int;target regprocedure;
begin
 for x in select * from (values
 ('elf_arcade_private.game_ranked(elf_arcade_private.games)',1,$o$g.validator<>'word-tiles-v1'$o$,$n$g.validator not in ('word-tiles-v1','word-tiles-ai-v2')$n$),
 ('elf_arcade_private.fixed_level_type(text)',1,$o$select case when v in$o$,$n$select case when v='word-tiles-ai-v2' then 'difficulty' when v in$n$),
 ('elf_arcade_private.fixed_level_challenge(uuid,text,text,timestamp with time zone,bigint)',1,$o$ if not elf_arcade_private.indexed_game(p_validator) then$o$,$n$ if p_validator='word-tiles-ai-v2' then
  idx:=coalesce(p_level,2);if idx not between 1 and 3 then raise exception 'Choose Easy, Normal or Hard';end if;
  s:=elf_arcade_private.word_ai_new(idx::int);
  return query select jsonb_build_object('version',2,'size',15,'turns',10,'ranked_policy','fixed-level-v1','ranked_level',idx)||elf_arcade_private.word_ai_public(s),s;return;
 end if;
 if not elf_arcade_private.indexed_game(p_validator) then$n$),
 ('elf_arcade_private.score_policy(text,text)',1,$o$('word-tiles','word-tiles-v1','native',80,0,0),$o$,$n$('word-tiles','word-tiles-v1','native',80,0,0),('word-tiles','word-tiles-ai-v2','native',40,0,0),$n$),
 ('elf_arcade_private.action_result(elf_arcade_private.attempts,integer)',1,$o$when 'word-tiles-v1' then elf_arcade_private.word_public(st.secret)$o$,$n$when 'word-tiles-v1' then elf_arcade_private.word_public(st.secret) when 'word-tiles-ai-v2' then elf_arcade_private.word_ai_public(st.secret)$n$),
 ('public.elf_arcade_action(uuid,uuid,jsonb)',1,$o$'fleet-v1','word-tiles-v1','word-salad-v1'$o$,$n$'fleet-v1','word-tiles-v1','word-tiles-ai-v2','word-salad-v1'$n$),
 ('public.elf_arcade_action(uuid,uuid,jsonb)',1,$o$and validator=r.validator;$o$,$n$and (validator=r.validator or (id='word-tiles' and validator='word-tiles-ai-v2' and r.validator='word-tiles-v1'));$n$),
 ('public.elf_arcade_action(uuid,uuid,jsonb)',1,$o$v_next:=elf_arcade_private.word_step(st.secret,p_action);$o$,$n$v_next:=case when r.validator='word-tiles-ai-v2' then elf_arcade_private.word_ai_step(st.secret,p_action) else elf_arcade_private.word_step(st.secret,p_action) end;$n$),
 ('public.elf_arcade_action(uuid,uuid,jsonb)',1,$o$elsif r.validator='word-tiles-v1' and v_next->>'phase'='done' then$o$,$n$elsif r.validator='word-tiles-ai-v2' and v_next->>'phase'='done' then
  sc:=elf_arcade_private.word_ai_reward_raw(v_next);
  r:=elf_arcade_private.complete_ranked(r,sc,jsonb_build_object('actions',st.seq,'validator',r.validator,'word_match',jsonb_build_object('player_score',v_next->'score','computer_score',v_next->'cpu_score','outcome',v_next->'match_outcome','difficulty',v_next->'difficulty','win_bonus',sc-(v_next->>'score')::int)),ts,(v_next->>'score')::int>=25 and (v_next->>'plays')::int>=3);
 elsif r.validator='word-tiles-v1' and v_next->>'phase'='done' then$n$),
 ('public.elf_arcade_finish(uuid,jsonb)',1,$o$'fleet-v1','word-tiles-v1','word-salad-v1'$o$,$n$'fleet-v1','word-tiles-v1','word-tiles-ai-v2','word-salad-v1'$n$),
 ('public.elf_arcade_level_leaderboard(text,integer,bigint)',1,$o$where r.game_id=g.id and r.status='finished'$o$,$n$where r.game_id=g.id and r.status='finished' and (g.id<>'word-tiles' or r.validator=g.validator)$n$),
 ('elf_arcade_private.finish_receipt(elf_arcade_private.attempts)',1,$o$||elf_arcade_private.balance(r.player_id)$o$,$n$||case when r.validator='word-tiles-ai-v2' then jsonb_build_object('word_match',r.trace->'word_match') else '{}'::jsonb end||elf_arcade_private.balance(r.player_id)$n$),
 ('elf_arcade_private.finish_receipt(elf_arcade_private.attempts)',2,$o$and (r.game_id<>'word-salad'$o$,$n$and (r.game_id<>'word-tiles' or t.validator=r.validator) and (r.game_id<>'word-salad'$n$)
 ) p(sig,n,old_text,new_text)
 loop target:=to_regprocedure(x.sig);if target is null then raise exception 'Word Tiles AI missing prerequisite %',x.sig;end if;
 src:=pg_get_functiondef(target);occ:=(length(src)-length(replace(src,x.old_text,'')))/length(x.old_text);
 if occ<>x.n then raise exception 'Word Tiles AI incompatible % expected % found %',x.sig,x.n,occ;end if;
 execute replace(src,x.old_text,x.new_text);
 end loop;
end $patch$;
update elf_arcade_private.games set validator='word-tiles-ai-v2' where id='word-tiles' and validator='word-tiles-v1';
revoke all on all functions in schema elf_arcade_private from public,anon,authenticated,service_role;
commit;
