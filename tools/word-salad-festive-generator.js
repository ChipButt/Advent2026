/* Deterministic offline puzzle-bank generator. Six answers, 16 covered tiles, all legal routes share the same tile mask. */
const themes={
 Easy:[
 ["Christmas tree","TREE STAR LIGHTS ANGEL BELLS BOWS TINSEL BAUBLE HOLLY TRIM RIBBON CANDLE GREEN GOLD SILVER WHITE"],
 ["Santa's visit","SANTA SLEIGH ELVES GIFTS SACK BELLS BOOTS COAT BEARD CHIMNEY REINDEER NORTH POLE TOYS LIST HAT"],
 ["Playing in the snow","SNOW SNOWY SLEDS SKIS SKATES BOOTS GLOVES COATS FROST SNOWMAN SNOWBALL SLIDE SLOPE SCARF ICE"],
 ["Christmas dinner","TURKEY GRAVY ROAST STUFFING SPROUTS CARROTS PUDDING MINCE PIES CREAM TRIFLE SAUCE TOAST PEAS BEANS POTATO"],
 ["Wrapping presents","GIFTS BOXES PAPER TAPE BOWS TAGS CARDS RIBBON WRAP STRING LABEL PARCEL BAGS FOLDS SCISSORS"],
 ["Christmas baking","CAKE PIES MINCE DOUGH FLOUR ICING SUGAR SPICE BUTTER CREAM TARTS BAKES BUNS ROLLS COOKIES TREATS"],
 ["Christmas decorations","HOLLY WREATH GARLAND TINSEL BAUBLE BELLS STAR LIGHTS RIBBON CANDLE BOWS ANGEL ORNAMENT LANTERN TRIM"],
 ["Christmas morning","GIFTS TOYS SOCKS STOCKING SANTA CARDS TREATS SWEETS GAMES BOOKS DOLLS TRAIN BEAR CLOCK BELLS CAKE"],
 ["Winter clothes","COATS BOOTS HATS SCARF GLOVES MITTENS SOCKS JUMPER FLEECE VEST LAYERS WOOL LINING SHOES SNOW SUIT"],
 ["Reindeer and sleigh","SLEIGH DEER HERD HOOVES ANTLERS BELLS SNOW SANTA SACK GIFTS STARS NORTH POLE HARNESS NOSE DASH"],
 ["Christmas carol words","BELLS STARS NIGHT SNOW PEACE ANGELS GLORY NOEL SING SONGS CAROLS MERRY HOLLY LIGHT HEAVEN EARTH"],
 ["Festive colours and sparkle","GREEN GOLD WHITE SILVER SCARLET CREAM PLUM RUBY BRONZE GLEAM SHINE STAR LIGHTS GLITTER REDS"],
 ],
 Medium:[
 ["Christmas pudding","FRUIT RAISINS SULTANAS CURRANTS SPICE BRANDY CREAM SAUCE STEAM FLOUR SUGAR BUTTER ORANGE LEMON PEEL ZEST CAKE"],
 ["Santa's workshop","ELVES TOYS SLEIGH SACK WRAP PACK PAINT TOOLS GIFTS LABEL PARCEL RIBBON WOOD TRAIN DOLLS TEDDY BLOCKS"],
 ["Festive songs","CAROLS CHORUS VERSE BELLS ANGELS GLORY MANGER NOEL NIGHT PEACE HEAVEN EARTH MERRY HOLLY IVORY LIGHTS"],
 ["Christmas market","STALLS GIFTS CRAFTS CANDLES WREATHS STARS BELLS TREATS CAKES SPICE CIDER COCOA TOAST NUTS SCARVES MITTENS"],
 ["Festive greenery","HOLLY WREATH IVIES FIR TREE SPRUCE PINE BERRIES CONES NEEDLES BRANCH LEAVES MOSS GARLAND LAUREL STEM"],
 ["Christmas feast","TURKEY GOOSE ROAST GRAVY HAM STUFFING SPROUTS CARROTS PUDDING PARSNIP CRANBERRY SAUCE TRIFLE CREAM MINCE PIES"],
 ["Gingerbread house","DOUGH GINGER SPICE FLOUR SUGAR ICING CANDY SWEETS TREATS ROOF WALLS DOORS GABLE PASTE BAKE CAKE"],
 ["Festive drinks","COCOA CIDER PUNCH WASSAIL SPICE CREAM MILK SUGAR CINNAMON CLOVES ORANGE LEMON PEEL ZEST MULLED LATTE"],
 ["Christmas church","CAROLS CHOIR BELLS CANDLES ALTAR ORGAN PEWS STEEPLE HYMN PSALM PRAYER ANGELS STARS NATIVITY CRIB"],
 ["Reindeer names and harness","DASHER DANCER PRANCER VIXEN COMET CUPID DONNER BLITZEN RUDOLPH REINS BELLS SLEIGH HARNESS ANTLER"],
 ["Christmas crafts","PAPER RIBBON TINSEL WREATH BOWS CRAFTS GLITTER BEADS STARS BELLS CANDLE LANTERN STITCH FELT THREAD PASTE"],
 ["The Nativity","MANGER STABLE ANGELS SHEEP STAR GOLD MYRRH MAGI HEROD MARY JOSEPH JESUS BETHLEHEM CAMEL CRIB PEACE"],
 ],
 Hard:[
 ["Advent and Epiphany","ADVENT EPIPHANY VIGIL NATIVITY CAROLS MAGI INCENSE MANGER VESPERS NOEL MESSIAH CHORUS LESSONS ANGELS CHANT PSALM STABLE GOLD MYRRH CENSER"],
 ["Yuletide traditions","WASSAIL YULE MUMMERS REVELS FESTAL FEAST CAROLS WREATH HOLLY IVIES GARLAND CANDLE BONFIRE SOLSTICE MISTLETOE BELLS TOAST"],
 ["Festive choral music","CAROLS ANTHEM CHORUS CHORALE VERSE DESCANT TREBLE ALTO TENOR BASS ORGAN PSALM HYMN CANTATA CHANT REPRISE"],
 ["Christmas spices","GINGER NUTMEG CLOVES CINNAMON ALLSPICE ANISE CARDAMOM MACE VANILLA ORANGE LEMON ZEST PEEL SAFFRON SPICE"],
 ["Traditional Christmas baking","STOLLEN PANETTONE LEBKUCHEN MARZIPAN BRIOCHE MINCE PASTRY PUDDING TREACLE FONDANT ICING CREAM RAISINS SULTANAS CURRANTS SPICE"],
 ["Festive evergreen plants","MISTLETOE HOLLY LAUREL SPRUCE JUNIPER CYPRESS CEDAR FIR PINE LARCH IVIES BERRIES CONIFER NEEDLES GARLAND WREATH"],
 ["Victorian Christmas","CRACKERS PARLOUR CAROLS PANTOMIME CHARADES FEAST PUDDING CANDLE LANTERN GARLAND TINSEL WREATH GREETINGS POSTAL CARDS"],
 ["Christmas theatre","PANTOMIME HARLEQUIN COLUMBINE BALLET NUTCRACKER CLARA STAGE SCENE COSTUME CHORUS MATINEE ENCORE OVERTURE FINALE TUTU"],
 ["The Christmas story","NATIVITY BETHLEHEM SHEPHERD MESSIAH MANGER STABLE ANGELS HEROD MAGI MYRRH INCENSE FRANKINCENSE JOSEPH MARY JESUS GOLD"],
 ["Festive table","CROCKERY CUTLERY NAPKIN PLATTER TUREEN GOBLET CHALICE SALVER CENTREPIECE CRACKERS CANDLE HOLLY WREATH LINEN SILVER"],
 ["Winter solstice celebrations","SOLSTICE YULE EQUINOX TWILIGHT SUNRISE SUNSET FROST RIME WINTER MIDWINTER BONFIRE CANDLE WASSAIL STARS NIGHT AURORA"],
 ["Christmas craft materials","TASSEL VELLUM FELT RIBBON TINSEL FILIGREE GILDING FOIL BEADS GARLAND WREATH BRAID LACE TWINE CORD PARCHMENT"],
 ]};
const adj=Array.from({length:16},(_,i)=>Array.from({length:16},(_,j)=>j).filter(j=>j!==i&&Math.abs((i>>2)-(j>>2))<=1&&Math.abs(i%4-j%4)<=1));
const full=65535,mask=p=>p.reduce((m,t)=>m|1<<t,0);
function buildBank(difficulty,existing=[]){
 let seed=({Easy:452981,Medium:412318,Hard:721139})[difficulty];const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 function paths(g,w,blank=false,cap=Infinity){let out=[];const nodes=blank?shuffle([...Array(16).keys()]):[...Array(16).keys()],links=blank?adj.map(shuffle):adj;let p=[];function go(t,k,m){p.push(t);if(k===w.length){out.push(p.slice());p.pop();return}for(const j of links[t]){if(out.length>=cap)break;if(!(m&1<<j)&&(g[j]===w[k]||blank&&!g[j]))go(j,k+1,m|1<<j)}p.pop()}for(const i of nodes){if(out.length>=cap)break;if(g[i]===w[0]||blank&&!g[i])go(i,1,1<<i)}return out}
 function canonical(g){let out=[];for(let f=0;f<8;f++){let s="";for(let i=0;i<16;i++){let r=i>>2,c=i%4;if(f&1)r=3-r;if(f&2)c=3-c;if(f&4)[r,c]=[c,r];s+=g[r*4+c]}out.push(s)}return out.sort()[0]}
 const usedAnswers=new Set(existing.map(b=>b.answers.map(a=>a.w).sort().join("|"))),usedGrids=new Set(existing.map(b=>canonical(b.grid)));
 function gen(words,max=3500){let nodes=0;function go(g,taken){if(++nodes>max)return;let k=taken.length,free=g.filter(x=>!x).length;if(k===6){if(!free){const answers=[...taken].sort().map(w=>({w,paths:paths(g,w)}));let key=answers.map(a=>a.w).join("|");if(!usedAnswers.has(key)&&!usedGrids.has(canonical(g))&&answers.reduce((m,a)=>m|mask(a.paths[0]),0)===full)return {grid:g.join(""),answers}}return}let target=Math.round(free/(6-k)+(k===0?2:0)),cand=[];for(const w of shuffle(words.filter(w=>!taken.includes(w))))for(const p of paths(g,w,true,k>=4?120:20)){let f=p.filter(i=>!g[i]).length;if(k===5&&f!==free)continue;if(free>0&&k<5&&f===0&&free>6-k)continue;let ng=g.slice();p.forEach((t,i)=>ng[t]=w[i]);let isolated=ng.reduce((n,x,i)=>n+(!x&&adj[i].every(j=>ng[j])?1:0),0);cand.push({w,ng,score:-Math.abs(f-target)*2-isolated*.4+rnd()*3})}cand.sort((a,b)=>b.score-a.score);let checked=new Set(),count=0;for(const v of cand){let key=v.w+v.ng.join(".");if(checked.has(key))continue;checked.add(key);if(![...taken,v.w].every(w=>new Set(paths(v.ng,w).map(mask)).size===1))continue;const result=go(v.ng,[...taken,v.w]);if(result)return result;if(++count>(k<2?14:k<4?8:4)||nodes>max)return}}return go(Array(16).fill(""),[])}
 const result=[];for(const [theme,raw] of themes[difficulty]){let words=[...new Set(raw.split(" ").filter(w=>w.length>=4&&w.length<=12))];for(let j=0;j<4;j++){let b=null;for(let tryNo=0;tryNo<16&&!b;tryNo++)b=gen(words,3500);if(!b)break;const key=b.answers.map(a=>a.w).join("|");usedAnswers.add(key);usedGrids.add(canonical(b.grid));result.push({theme,difficulty,...b})}}
 // If a tightly constrained topic could not yield four distinct solutions, fill with other validated themes.
 for(let pass=0;result.length<48&&pass<12;pass++){for(const [theme,raw] of themes[difficulty]){if(result.length>=48)break;let words=[...new Set(raw.split(" ").filter(w=>w.length>=4&&w.length<=12))];let b=null;for(let i=0;i<8&&!b;i++)b=gen(words,3500);if(b){usedAnswers.add(b.answers.map(a=>a.w).join("|"));usedGrids.add(canonical(b.grid));result.push({theme,difficulty,...b})}}}
 if(result.length!==48)throw Error("Generated "+result.length+" for "+difficulty);
 // Split each topic across both pools, preserving unique word sets.
 const byTheme={};for(const b of result)(byTheme[b.theme]||=[]).push(b);
 let practice=[],official=[];for(const bs of Object.values(byTheme)){for(const b of bs){if(practice.length<24&&(official.length>=24||practice.length<=official.length))practice.push(b);else official.push(b)}}
 if(practice.length!==24||official.length!==24)throw Error("Bank count");
 return {practice,official};
}
return {buildBank,themes};