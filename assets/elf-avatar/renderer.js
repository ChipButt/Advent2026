/* Elf Creator V5.4 – approved renderer. */
(function(){'use strict';
const options={
skin:{label:'Skin tone',names:['Porcelain','Peach','Golden','Honey','Tan','Caramel','Mocha','Deep'],colors:['#fce0c4','#f3be97','#e8ac77','#cc905d','#b77c51','#98603f','#75462e','#563324']},
face:{label:'Face shape',names:['Classic','Round','Oval','Cheeky']},
hair:{label:'Hairstyle',names:['Side sweep','Curls','Quiff','Bob','Pigtails','Spikes','Long waves','Buzz cut','Bun','Bald','Pixie cut','Straight fringe','Side part','Curtains','High ponytail','Twin braids','Long straight','Afro curls','Undercut','Low bun','Side braid','Curly bob','Mohawk','Wavy crop']},
hairColor:{label:'Hair colour',names:['Chocolate','Chestnut','Ginger','Gold','Black','Silver','Plum','Ice blue'],colors:['#55301e','#a45d37','#cb642d','#f4c66b','#25212e','#c6c5cd','#773956','#77b7d4']},
eyes:{label:'Eyes',names:['Bright','Sleepy','Wide','Wink','Happy','Determined']},
eyeColor:{label:'Eye colour',names:['Hazel','Blue','Green','Brown','Grey','Violet'],colors:['#9c773f','#438fc1','#4b906b','#673f29','#778b9c','#8061b3']},
mouth:{label:'Expression',names:['Smile','Grin','Laugh','Surprised','Smirk','Merry','Pout','Neutral','Excited','Silly','Worried','Determined','Angry','Sad','Confused','Sleepy','Proud','Shocked','Cheeky wink','Whistling']},
hat:{label:'Hat',names:['Classic elf','Santa','Jester','Winter bobble','Crown','Reindeer','Top hat','Snow cap','No hat','Aurora earmuff hat','Elflympics 2026 beanie']},
hatColor:{label:'Hat colour',names:['Holly','Berry','Ice blue','Plum','Gold','Midnight','Cream'],colors:['#24925d','#ca3746','#489ac9','#8454a7','#d9a63e','#29486a','#e9e3d2']},
outfit:{label:'Tops',names:['Elf tunic','Santa coat','Scarf jumper','Champion jersey','Gingerbread jumper','Snowflake sweater','Royal waistcoat','Hoodie','Short-sleeve tee','Puff-sleeve blouse','Cropped jacket','Knitted cardigan','Aurora parka',"Fair Isle jumper","Quilted winter jacket","Gingerbread apron","Cable knit sweater","Snow patrol jacket","Polar fleece","Nordic reindeer jumper","Velvet party jacket","Christmas pudding jumper","Holly embroidered cardigan","Ski team jacket","Candy stripe sweater","Frost crystal coat","Festive tartan shirt","Toymaker overalls top","Snowman jumper","Nutcracker jacket","Starlight jumper","Patchwork winter coat","Fairy lights sweater","Polar Bear pyjama top","Traditional tartan pyjama top"]},
outfitColor:{label:'Top colour',names:['Holly','Berry','Ice blue','Plum','Gold','Midnight','Cream'],colors:['#248d56','#c73346','#479cce','#8454a7','#d8a73f','#29486a','#eee5d3']},
eyewear:{label:'Glasses',names:['None','Round glasses','Star glasses','Snow goggles','Square glasses','Cat-eye glasses','Aviators','Browline glasses','Half-rim glasses','Heart sunglasses','Round sunglasses','Sport visor','Monocle','Snowflake glasses']},
 facialHair:{label:'Facial hair',names:['None','Full beard','Moustache','Goatee','Stubble','Short boxed beard','Balbo beard','Van Dyke','Handlebar moustache','Chevron moustache','Pencil moustache','Horseshoe moustache','Soul patch','Chin strap','Mutton chops','Long pointed beard','Ducktail beard','Santa beard','Braided beard','Heavy stubble']},
 freckles:{label:'Freckles',names:['None','Light','Lots']},
 earrings:{label:'Earrings',names:['None','Gold hoops','Silver studs','Star drops','Festive baubles','Pearl studs','Ruby studs','Emerald studs','Silver hoops','Snowflake drops','Candy cane drops','Holly drops','Gold cuff']},
 held:{label:'Held item',names:['None','Candy cane','Gift bag','Flag','Lollipop','Golden bell','Hot chocolate','Wrapped present','Snowball','Trophy','Gingerbread biscuit','Christmas lantern','Ski pole','Snowflake wand','Christmas stocking','Mini Christmas tree',"Snow globe","Toy drum","Teddy bear","Christmas cracker","Festive book","Ice lolly","Mistletoe bunch","Gift basket","Nutcracker","Christmas bauble","Gingerbread house","Peppermint swirl","Festive wreath","Toy train","Snowman plush","Penguin plush","Letter to Santa","Christmas pudding","Jingle bells","Ice skates","Festive bouquet","Toy rocket","Winter lantern"]},
 silhouette:{label:'Body shape',names:['Straight','Curved','Athletic']},
 lashes:{label:'Eyelashes',names:['Natural','Long','Winged']},
 lips:{label:'Lip style',names:['Natural','Soft rose','Berry','Glossy']},
 fullOutfit:{label:'Full outfits',names:['Mix & match','Elf dress','Dungarees','Ski suit','Skating dress','Party gown','Polar Bear pyjamas','Traditional tartan pyjamas']},
 fullColor:{label:'Full outfit colour',names:['Holly','Berry','Ice blue','Plum','Gold','Midnight','Cream'],colors:['#248d56','#c73346','#479cce','#8454a7','#d8a73f','#29486a','#eee5d3']},
 bottomColor:{label:'Bottom colour',names:['Holly','Berry','Ice blue','Plum','Gold','Midnight','Cream','Charcoal','Denim','Pink'],colors:['#248d56','#c73346','#479cce','#8454a7','#d8a73f','#29486a','#eee5d3','#41434d','#557b99','#d27da1']},
 shoeColor:{label:'Footwear colour',names:['Holly','Berry','Ice blue','Plum','Gold','Midnight','Cream','Leather','Charcoal'],colors:['#248d56','#c73346','#479cce','#8454a7','#d8a73f','#29486a','#eee5d3','#98613d','#41434d']},
height:{label:'Height',names:['Tiny','Short','Average','Tall','Extra tall']},
build:{label:'Body build',names:['Slender','Light','Average','Sturdy','Broad']},
ear:{label:'Pointed ears',names:['Petite','Classic','Large','Extra large']},
trousers:{label:'Legwear',names:['Striped tights','Tailored trousers','Snow trousers','Knickerbockers','Candy stripes','Champion leggings','Pleated skirt','Shorts','Wide-leg trousers','Flared skirt',"Highland tartan trousers","Winter cargo trousers","Denim jeans","Corduroy trousers","Nordic knit leggings","Quilted ski trousers","Velvet knee breeches","Peppermint shorts","Festive tartan skirt","Starlight layered skirt","Galaxy nebula trousers","Aurora ribbon leggings","Ice prism flares","Candy vortex shorts","Moonphase velvet skirt","Meteor trail joggers","Enchanted forest trousers","Rainbow crystal culottes","Firework harem trousers","Constellation ball skirt","Polar Bear pyjama bottoms","Traditional tartan pyjama bottoms"]},
boots:{label:'Footwear',names:['Curled elf boots','Snow boots','Santa boots','Sport shoes','Royal boots','Gingerbread shoes','Felt slippers','Aurora boots','Fluffy slippers']},
 outerwear:{label:'Outerwear',names:['None','Fluffy dressing gown','2026 Gold champion jacket','2026 Silver champion jacket','2026 Bronze champion jacket']},
 outerColor:{label:'Outerwear colour',names:['Holly','Berry','Ice blue','Plum','Gold','Midnight','Cream'],colors:['#8fbba2','#cb6768','#a9ccdf','#bca4ca','#e5c784','#7896b7','#e9e4da']},
bg:{label:'Backdrop',names:['Snowy mountains','Pine forest','Christmas market','Golden workshop','Northern lights','Ice palace','Winter village','Snow globe'],colors:['#81bdd7','#397e78','#b66366','#e6b56c','#223c6d','#a2b9e2','#a2c9c7','#c4dce7']}
};


const initial={skin:1,face:0,hair:0,hairColor:0,eyes:0,eyeColor:2,mouth:0,hat:0,hatColor:0,outfit:0,outfitColor:1,eyewear:0,facialHair:0,freckles:0,earrings:0,held:0,silhouette:0,lashes:0,lips:0,fullOutfit:0,fullColor:1,bottomColor:0,shoeColor:0,height:2,build:2,ear:1,trousers:0,boots:0,bg:0,outerwear:0,outerColor:6};

function normalize(v){const result={...initial};if(v&&typeof v==='object'&&!Array.isArray(v)){for(const k of Object.keys(options)){const i=v[k];if(Number.isInteger(i)&&i>=0&&i<options[k].names.length)result[k]=i;}}if(result.trousers>=30&&result.bottomColor>6)result.bottomColor=6;return result;}
let seq=0;
const shade=(hex,a)=>'#'+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(hex.slice(i,i+2),16)+a))).toString(16).padStart(2,'0')).join('');
const premiumMerchArt={"reindeer":{"palette":["#b97c4d","#eac49a","#fff6e9","#523a32"],"layers":[["M-14 -5Q-25 -24 -16 -28L-11 -15 -6 -23 -3 -8M14 -5Q25 -24 16 -28L11 -15 6 -23 3 -8",3,0],["M-12 -6Q-32 -15 -24 2Q-20 8 -11 4M12 -6Q32 -15 24 2Q20 8 11 4",0,1],["M-14 -8Q0 -15 14 -8L17 7Q17 23 0 26Q-17 23 -17 7Z",0,1],["M-11 10Q0 2 11 10Q15 22 0 24Q-15 22 -11 10Z",1,1],["M-8 -1a2 2 0 1 0 4 0a2 2 0 1 0 -4 0ZM4 -1a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z",3,1],["M-5 9Q0 5 5 9Q5 16 0 16Q-5 16 -5 9Z",3,1]]},"globe":{"palette":["#82cbdc","#c4eaf6","#f8ffff","#477b9b"],"layers":[["M-23 -9a23 23 0 1 0 46 0a23 23 0 1 0 -46 0Z",0,1],["M-20 0Q0 -5 20 0L17 9Q0 15 -17 9Z",2,1],["M0 -27L-13 -9H-7L-18 7H18L7 -9H13Z",3,1],["M0.00 -33.00 L1.18 -29.62 L4.76 -29.55 L1.90 -27.38 L2.94 -23.95 L0.00 -26.00 L-2.94 -23.95 L-1.90 -27.38 L-4.76 -29.55 L-1.18 -29.62Z",1,1],["M-19 12H19Q22 12 22 15V19Q22 22 19 22H-19Q-22 22 -22 19V15Q-22 12 -19 12Z",3,1],["M-19 15H19M-17 20H17",2,0],["M-17 -18Q-12 -28 -4 -29",2,0],["M-15.7 -4a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0 -3.4 0Z",2,0],["M-8.7 -8a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0 -3.4 0Z",2,0],["M9.3 -12a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0 -3.4 0Z",2,0],["M14.3 -16a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0 -3.4 0Z",2,0]]},"drum":{"palette":["#c6384d","#e7bc69","#fff0d6","#2b8058"],"layers":[["M-16 -17H16Q22 -17 22 -11V10Q22 16 16 16H-16Q-22 16 -22 10V-11Q-22 -17 -16 -17Z",0,1],["M-22 -17a22 7 0 1 0 44 0a22 7 0 1 0 -44 0Z",2,1],["M-22 16a22 5 0 1 0 44 0a22 5 0 1 0 -44 0Z",1,1],["M-20 -12L-10 12 0 -12 10 12 20 -12",1,0],["M-20 -32L9 -8L12 -12 -17 -36Z M18 -34L-8 -8L-12 -12 14 -38Z",1,1]]},"bear":{"palette":["#ad7546","#e3b17d","#fff0d0","#735038"],"layers":[["M-16 9a16 18 0 1 0 32 0a16 18 0 1 0 -32 0Z",0,1],["M-20 -22a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z",0,1],["M4 -22a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z",0,1],["M-16 -22a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z",1,0],["M8 -22a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z",1,0],["M-18 -12a18 18 0 1 0 36 0a18 18 0 1 0 -36 0Z",0,1],["M-10 -5a10 7 0 1 0 20 0a10 7 0 1 0 -20 0Z",1,1],["M-8 -14a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z",3,1],["M4 -14a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z",3,1],["M-3 -8a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z",3,1],["M-6 -2Q0 4 6 -2",3,0],["M-20 20a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z",0,1],["M4 20a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z",0,1],["M0 4L-10 -2V10L0 4 10 -2V10Z",2,1]]},"cracker":{"palette":["#c6384d","#e7bc69","#fff0d6","#2b8058"],"layers":[["M-15 -19L-26 -31 -27 -10 -15 -13L15 13 27 10 26 31 15 19Z",1,1],["M-19 -18L-10 -25 19 18 10 25Z",0,1],["M-12 -21L-5 -12M5 12L12 21",2,0],["M0.00 -8.00 L1.76 -2.43 L7.61 -2.47 L2.85 0.93 L4.70 6.47 L0.00 3.00 L-4.70 6.47 L-2.85 0.93 L-7.61 -2.47 L-1.76 -2.43Z",1,1]]},"book":{"palette":["#338464","#d5b65f","#ffefd7","#bc3b4b"],"layers":[["M-25 -22Q-12 -26 0 -20Q12 -26 25 -22V23Q12 19 0 25Q-12 19 -25 23Z",0,1],["M-21 -19Q-9 -22 0 -16Q9 -22 21 -19V18Q9 15 0 21Q-9 15 -21 18Z",2,1],["M0 -16V21M-17 -9H-4M4 -9H17M-17 -3H-4M4 -3H17M-17 3H-4M4 3H17",3,0],["M0.00 4.00 L1.18 8.38 L5.71 8.15 L1.90 10.62 L3.53 14.85 L0.00 12.00 L-3.53 14.85 L-1.90 10.62 L-5.71 8.15 L-1.18 8.38Z",1,1]]},"lolly":{"palette":["#82cbdc","#c4eaf6","#f8ffff","#477b9b"],"layers":[["M-1 9H1Q4 9 4 12V28Q4 31 1 31H-1Q-4 31 -4 28V12Q-4 9 -1 9Z",3,1],["M-3 -30H3Q15 -30 15 -18V4Q15 16 3 16H-3Q-15 16 -15 4V-18Q-15 -30 -3 -30Z",0,1],["M-13 -8H13V5H-13Z",1,0],["M-9 -23V-14",2,0],["M3 -18a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z",2,0]]},"mistletoe":{"palette":["#338464","#d5b65f","#ffefd7","#bc3b4b"],"layers":[["M-3 26L0 -23 3 26Z",1,1],["M0 -16Q-24 -42 -22 -20Q-15 -10 0 -16Z",0,1],["M0 -1Q-24 -27 -22 -5Q-15 5 0 -1Z",0,1],["M0 11Q-24 -15 -22 7Q-15 17 0 11Z",0,1],["M0 -16Q24 -42 22 -20Q15 -10 0 -16Z",0,1],["M0 -1Q24 -27 22 -5Q15 5 0 -1Z",0,1],["M0 11Q24 -15 22 7Q15 17 0 11Z",0,1],["M-11 -4a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z",2,1],["M-4 -1a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z",2,1],["M3 2a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z",2,1],["M0 18L-13 10V25L0 18 13 10V25Z",3,1]]},"basket":{"palette":["#ad7546","#e3b17d","#fff0d0","#735038"],"layers":[["M-18 -3Q-28 -35 0 -35Q28 -35 18 -3L13 -3Q22 -30 0 -30Q-22 -30 -13 -3Z",1,1],["M-15 -22H-3Q0 -22 0 -19V-3Q0 0 -3 0H-15Q-18 0 -18 -3V-19Q-18 -22 -15 -22Z",2,1],["M6 -17H16Q19 -17 19 -14V-2Q19 1 16 1H6Q3 1 3 -2V-14Q3 -17 6 -17Z",3,1],["M-25 -5H25L19 24H-19Z",0,1],["M-16 -4L-12.8 23",1,0],["M-8 -4L-6.4 23",1,0],["M0 -4L0 23",1,0],["M8 -4L6.4 23",1,0],["M16 -4L12.8 23",1,0],["M-21 -1H21",3,0],["M-21 7H21",3,0],["M-21 15H21",3,0]]},"nutcracker":{"palette":["#c6384d","#e7bc69","#fff0d6","#2b8058"],"layers":[["M-12 -30H12Q15 -30 15 -27V-17Q15 -14 12 -14H-12Q-15 -14 -15 -17V-27Q-15 -30 -12 -30Z",3,1],["M-10 -14H10Q13 -14 13 -11V1Q13 4 10 4H-10Q-13 4 -13 1V-11Q-13 -14 -10 -14Z",2,1],["M-14 4H14Q17 4 17 7V22Q17 25 14 25H-14Q-17 25 -17 22V7Q-17 4 -14 4Z",0,1],["M-10 24H-5Q-2 24 -2 27V33Q-2 36 -5 36H-10Q-13 36 -13 33V27Q-13 24 -10 24Z",3,1],["M5 24H10Q13 24 13 27V33Q13 36 10 36H5Q2 36 2 33V27Q2 24 5 24Z",3,1],["M-16 -28H16V-23H-16ZM-15 8H15V12H-15ZM-15 18H15V21H-15Z",1,1],["M-7 -8a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z",3,1],["M3 -8a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z",3,1],["M-9 -2H9V4H-9Z",1,1],["M0 8V24",2,0]]},"bauble":{"palette":["#c6384d","#e7bc69","#fff0d6","#2b8058"],"layers":[["M-23 2a23 23 0 1 0 46 0a23 23 0 1 0 -46 0Z",0,1],["M-4 -26H4Q7 -26 7 -23V-20Q7 -17 4 -17H-4Q-7 -17 -7 -20V-23Q-7 -26 -4 -26Z",1,1],["M-16 -6Q0 -15 16 -6M-19 9Q0 18 19 9",1,0],["M0.00 -9.00 L2.50 -2.33 L9.53 -3.50 L5.00 2.00 L9.53 7.50 L2.50 6.33 L0.00 13.00 L-2.50 6.33 L-9.53 7.50 L-5.00 2.00 L-9.53 -3.50 L-2.50 -2.33Z",2,1],["M-15 -10Q-11 -18 -5 -18",2,0]]},"gingerhouse":{"palette":["#ad7546","#e3b17d","#fff0d0","#735038"],"layers":[["M-22 -5L0 -29 22 -5V25H-22Z",0,1],["M-29 -6L0 -35 29 -6 24 0 0 -24 -24 0Z",2,1],["M-3 5H3Q8 5 8 10V20Q8 25 3 25H-3Q-8 25 -8 20V10Q-8 5 -3 5Z",3,1],["M-16 0H-13Q-10 0 -10 3V6Q-10 9 -13 9H-16Q-19 9 -19 6V3Q-19 0 -16 0Z",1,1],["M13 0H16Q19 0 19 3V6Q19 9 16 9H13Q10 9 10 6V3Q10 0 13 0Z",1,1],["M-21.8 -4a2.8 2.8 0 1 0 5.6 0a2.8 2.8 0 1 0 -5.6 0Z",1,1],["M-12.8 -12a2.8 2.8 0 1 0 5.6 0a2.8 2.8 0 1 0 -5.6 0Z",2,1],["M-2.8 -22a2.8 2.8 0 1 0 5.6 0a2.8 2.8 0 1 0 -5.6 0Z",1,1],["M7.2 -12a2.8 2.8 0 1 0 5.6 0a2.8 2.8 0 1 0 -5.6 0Z",2,1],["M16.2 -4a2.8 2.8 0 1 0 5.6 0a2.8 2.8 0 1 0 -5.6 0Z",1,1]]},"peppermint":{"palette":["#c6384d","#e7bc69","#fff0d6","#2b8058"],"layers":[["M-1 5H1Q4 5 4 8V28Q4 31 1 31H-1Q-4 31 -4 28V8Q-4 5 -1 5Z",1,1],["M-23 -12a23 23 0 1 0 46 0a23 23 0 1 0 -46 0Z",2,1],["M0 -12Q9 -12 21.316073277634185 -6.557112896400495L17.513843568079228 1.3141009261928698Q6.118737498275908 -6.846258502098472 0 -12Z",0,1],["M0 -12Q4.500000000000001 -4.205771365940053 5.94435813716922 9.181704519161578L-2.7734278465933353 9.824483910959742Q-1.4039023125828338 -4.124147138453857 0 -12Z",0,1],["M0 -12Q-4.499999999999998 -4.205771365940052 -15.371715140464962 3.73881741556208L-20.28727141467256 -3.4896170152331223Q-7.522639810858741 -9.277888636355382 0 -12Z",0,1],["M0 -12Q-9 -11.999999999999998 -21.316073277634185 -17.442887103599503L-17.51384356807923 -25.314100926192868Q-6.118737498275907 -17.153741497901528 0 -12Z",0,1],["M0 -12Q-4.5000000000000036 -19.794228634059944 -5.944358137169227 -33.18170451916158L2.773427846593333 -33.82448391095974Q1.403902312582833 -19.875852861546143 0 -12Z",0,1],["M0 -12Q4.500000000000001 -19.794228634059948 15.371715140464968 -27.738817415562075L20.287271414672567 -20.510382984766864Q7.522639810858744 -14.722111363644613 0 -12Z",0,1]]},"wreath":{"palette":["#338464","#d5b65f","#ffefd7","#bc3b4b"],"layers":[["M-25 0a25 25 0 1 0 50 0a25 25 0 1 0 -50 0ZM-14 0a14 14 0 1 1 28 0a14 14 0 1 1 -28 0Z",0,1],["M17 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z",3,1],["M14.320508075688775 9.999999999999998a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z",1,1],["M7.000000000000002 17.32050807568877a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z",1,1],["M-2.9999999999999987 20a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z",3,1],["M-12.999999999999996 17.320508075688775a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z",1,1],["M-20.320508075688775 9.999999999999998a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z",1,1],["M-23 2.4492935982947065e-15a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z",3,1],["M-20.320508075688778 -9.999999999999995a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z",1,1],["M-13.000000000000009 -17.320508075688767a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z",1,1],["M-3.0000000000000036 -20a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z",3,1],["M7.000000000000002 -17.32050807568877a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z",1,1],["M14.320508075688767 -10.000000000000009a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z",1,1],["M0 17L-12 11V27L0 21 12 27V11Z",3,1]]},"train":{"palette":["#c6384d","#e7bc69","#fff0d6","#2b8058"],"layers":[["M-21 -10H21Q24 -10 24 -7V13Q24 16 21 16H-21Q-24 16 -24 13V-7Q-24 -10 -21 -10Z",0,1],["M3 -26H16Q19 -26 19 -23V-3Q19 0 16 0H3Q0 0 0 -3V-23Q0 -26 3 -26Z",3,1],["M6 -22H13Q16 -22 16 -19V-14Q16 -11 13 -11H6Q3 -11 3 -14V-19Q3 -22 6 -22Z",2,1],["M-17 -18H-14Q-11 -18 -11 -15V-11Q-11 -8 -14 -8H-17Q-20 -8 -20 -11V-15Q-20 -18 -17 -18Z",1,1],["M-20 -23H-11Q-8 -23 -8 -20V-20Q-8 -17 -11 -17H-20Q-23 -17 -23 -20V-20Q-23 -23 -20 -23Z",1,1],["M-23 18a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z",3,1],["M-7 18a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z",3,1],["M9 18a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z",3,1],["M-23 5H23",1,0]]},"snowman":{"palette":["#82cbdc","#c4eaf6","#f8ffff","#477b9b"],"layers":[["M-20 11a20 19 0 1 0 40 0a20 19 0 1 0 -40 0Z",2,1],["M-15 -15a15 15 0 1 0 30 0a15 15 0 1 0 -30 0Z",2,1],["M-9 -37H9Q12 -37 12 -34V-26Q12 -23 9 -23H-9Q-12 -23 -12 -26V-34Q-12 -37 -9 -37Z",3,1],["M-16 -26H16Q19 -26 19 -23V-24Q19 -21 16 -21H-16Q-19 -21 -19 -24V-23Q-19 -26 -16 -26Z",3,1],["M-14 -1Q0 5 14 -1V6Q0 12 -14 6Z",1,1],["M6 4L15 18H7Z",1,1],["M-7 -17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z",3,1],["M3 -17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z",3,1],["M0 -12L11 -9 0 -7Z",1,1],["M-2.5 11a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0Z",3,1],["M-2.5 21a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0Z",3,1]]},"penguin":{"palette":["#487ca8","#95d1e7","#f7ffff","#d6a64d"],"layers":[["M-20 3a20 28 0 1 0 40 0a20 28 0 1 0 -40 0Z",3,1],["M-14 8a14 19 0 1 0 28 0a14 19 0 1 0 -28 0Z",2,1],["M-16 -17a16 16 0 1 0 32 0a16 16 0 1 0 -32 0Z",3,1],["M-13 -14a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z",2,1],["M-1 -14a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z",2,1],["M-7 -16a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z",3,1],["M3 -16a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z",3,1],["M-5 -10H5L0 -4Z",1,1],["M-19 28a9 4 0 1 0 18 0a9 4 0 1 0 -18 0Z",1,1],["M1 28a9 4 0 1 0 18 0a9 4 0 1 0 -18 0Z",1,1]]},"letter":{"palette":["#c6384d","#e7bc69","#fff0d6","#2b8058"],"layers":[["M-22 -17H22Q25 -17 25 -14V15Q25 18 22 18H-22Q-25 18 -25 15V-14Q-25 -17 -22 -17Z",2,1],["M-24 -15L0 5 24 -15M-24 17L-9 0M24 17L9 0",3,0],["M-7 5a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z",0,1],["M0.00 1.00 L0.88 3.79 L3.80 3.76 L1.43 5.46 L2.35 8.24 L0.00 6.50 L-2.35 8.24 L-1.43 5.46 L-3.80 3.76 L-0.88 3.79Z",1,1],["M16 -12H18Q21 -12 21 -9V-6Q21 -3 18 -3H16Q13 -3 13 -6V-9Q13 -12 16 -12Z",1,1]]},"pudding":{"palette":["#ad7546","#e3b17d","#fff0d0","#735038"],"layers":[["M-24 4a24 23 0 1 0 48 0a24 23 0 1 0 -48 0Z",0,1],["M-23 -4Q0 -32 23 -4Q18 4 12 -2Q7 9 0 1Q-7 9 -12 -2Q-18 4 -23 -4Z",2,1],["M0 -17Q-21 -34 -19 -20Q-11 -13 0 -17Q21 -34 19 -20Q11 -13 0 -17Z",3,1],["M-8 -18a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z",1,1],["M-3 -21a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z",1,1],["M2 -18a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z",1,1],["M-15.7 9a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0 -3.4 0Z",3,1],["M-7.7 17a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0 -3.4 0Z",3,1],["M6.3 9a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0 -3.4 0Z",3,1],["M14.3 17a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0 -3.4 0Z",3,1]]},"bells":{"palette":["#d9a743","#fff0b8","#fffaf0","#946132"],"layers":[["M-3 -25Q-20 -27 -20 -8L-26 8Q-13 18 0 8L-5 -8Q-5 -23 -3 -25Z",0,1],["M3 -25Q20 -27 20 -8L26 8Q13 18 0 8L5 -8Q5 -23 3 -25Z",0,1],["M-17 13a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z",3,1],["M9 13a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z",3,1],["M0 -23L-15 -34V-17L0 -23 15 -34V-17Z",2,1],["M-18 -7L-20 4M12 -12L16 4",2,0]]},"skates":{"palette":["#82cbdc","#c4eaf6","#f8ffff","#477b9b"],"layers":[["M-20 -30H-4V-7Q12 -5 10 8H-22Z",0,1],["M2 -18H17V1Q29 2 26 15H0Z",1,1],["M-24 11H13Q16 17 10 19H-25Z",2,1],["M-2 18H28Q30 23 24 25H-3Z",2,1],["M-17 -23H-6M-17 -17H-6M-17 -11H-6M5 -12H15M5 -6H15",3,0]]},"bouquet":{"palette":["#338464","#d5b65f","#ffefd7","#bc3b4b"],"layers":[["M0 30L-17 -3H17Z",1,1],["M-28 -12a12 12 0 1 0 24 0a12 12 0 1 0 -24 0Z",3,1],["M-12 -24a12 12 0 1 0 24 0a12 12 0 1 0 -24 0Z",3,1],["M4 -12a12 12 0 1 0 24 0a12 12 0 1 0 -24 0Z",3,1],["M-16 -21.00 L-13.65 -15.24 L-7.4399999999999995 -14.78 L-12.2 -10.76 L-10.71 -4.72 L-16 -8.00 L-21.29 -4.72 L-19.8 -10.76 L-24.560000000000002 -14.78 L-18.35 -15.24Z",2,1],["M0 -33.00 L2.35 -27.24 L8.56 -26.78 L3.8 -22.76 L5.29 -16.72 L0 -20.00 L-5.29 -16.72 L-3.8 -22.76 L-8.56 -26.78 L-2.35 -27.24Z",2,1],["M16 -21.00 L18.35 -15.24 L24.560000000000002 -14.78 L19.8 -10.76 L21.29 -4.72 L16 -8.00 L10.71 -4.72 L12.2 -10.76 L7.4399999999999995 -14.78 L13.65 -15.24Z",2,1],["M-8 18L8 18",3,0]]},"rocket":{"palette":["#487ca8","#95d1e7","#f7ffff","#d6a64d"],"layers":[["M0 -36Q18 -17 16 15H-16Q-18 -17 0 -36Z",0,1],["M-16 0L-25 21 -13 16M16 0L25 21 13 16",3,1],["M-9 -10a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z",2,1],["M-5 -10a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z",3,1],["M-8 16L0 32 8 16Z",1,1],["M-12 7H12",1,0]]},"lantern":{"palette":["#d9a743","#fff0b8","#fffaf0","#946132"],"layers":[["M-11 -24Q-12 -40 0 -40Q12 -40 11 -24L7 -24Q7 -35 0 -35Q-7 -35 -7 -24Z",3,1],["M-17 -25H17Q20 -25 20 -22V-20Q20 -17 17 -17H-17Q-20 -17 -20 -20V-22Q-20 -25 -17 -25Z",0,1],["M-13 -17H13Q16 -17 16 -14V17Q16 20 13 20H-13Q-16 20 -16 17V-14Q-16 -17 -13 -17Z",2,1],["M-16 -17H16V20H-16Z M-16 -17L16 20M16 -17L-16 20",3,0],["M0 14Q-9 9 0 -6Q9 9 0 14Z",1,1],["M-17 20H17Q20 20 20 23V24Q20 27 17 27H-17Q-20 27 -20 24V23Q-20 20 -17 20Z",0,1]]},"heart":{"palette":["#dc679a","#f3c7df","#fff2e8","#aa3b68"],"layers":[["M0 23C-6 14 -32 -4 -21 -18Q-9 -30 0 -14Q9 -30 21 -18C32 -4 6 14 0 23Z",0,1],["M-17 -14Q-10 -21 -5 -14",2,0]]},"moon":{"palette":["#d9a743","#fff0b8","#fffaf0","#946132"],"layers":[["M11 -24A25 25 0 1 0 16 22Q-10 13 -10 -4Q-10 -18 11 -24Z",0,1],["M0.00 -18.00 L1.18 -13.62 L5.71 -13.85 L1.90 -11.38 L3.53 -7.15 L0.00 -10.00 L-3.53 -7.15 L-1.90 -11.38 L-5.71 -13.85 L-1.18 -13.62Z",2,1]]},"crystal":{"palette":["#82cbdc","#c4eaf6","#f8ffff","#477b9b"],"layers":[["M0 -27L8 -13 0 -4 -8 -13Z",0,1],["M0 -3L0 -23M6 -15L0 -22 -6 -15",0,0],["M2.598076211353316 -1.5000000000000004L19.918584287042087 -11.500000000000002M15.99038105676658 -2.3038475772933698L19.05255888325765 -11.000000000000002 9.990381056766577 -12.696152422706634",0,0],["M2.598076211353316 1.4999999999999993L19.91858428704209 11.499999999999995M9.990381056766582 12.696152422706628L19.052558883257653 10.999999999999995 15.990381056766578 2.3038475772933644",0,0],["M3.6739403974420594e-16 3L2.8166876380389124e-15 23M-5.999999999999998 15L2.6942229581241772e-15 22 6.000000000000002 15",0,0],["M-2.598076211353315 1.5000000000000013L-19.918584287042084 11.50000000000001M-15.99038105676658 2.303847577293377L-19.052558883257646 11.00000000000001 -9.990381056766573 12.696152422706637",0,0],["M-2.598076211353316 -1.5000000000000004L-19.918584287042087 -11.500000000000002M-9.990381056766577 -12.696152422706634L-19.05255888325765 -11.000000000000002 -15.99038105676658 -2.3038475772933698",0,0],["M-5 0a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z",2,1]]},"medal":{"palette":["#d9a743","#fff0b8","#fffaf0","#946132"],"layers":[["M-12 -30H12L4 -8H-4Z",3,1],["M-18 7a18 18 0 1 0 36 0a18 18 0 1 0 -36 0Z",0,1],["M-14 7a14 14 0 1 0 28 0a14 14 0 1 0 -28 0Z",1,1],["M0.00 -5.00 L2.94 2.95 L11.41 3.29 L4.76 8.55 L7.05 16.71 L0.00 12.00 L-7.05 16.71 L-4.76 8.55 L-11.41 3.29 L-2.94 2.95Z",0,1]]},"bandana":{"palette":["#c6384d","#e7bc69","#fff0d6","#2b8058"],"layers":[["M-26 -20Q0 -10 26 -20L17 6 0 30 -17 6Z",0,1],["M-20 -13L0 22 20 -13",2,0],["M0.00 -8.00 L1.76 -2.43 L7.61 -2.47 L2.85 0.93 L4.70 6.47 L0.00 3.00 L-4.70 6.47 L-2.85 0.93 L-7.61 -2.47 L-1.76 -2.43Z",1,1]]},"holly":{"palette":["#338464","#d5b65f","#ffefd7","#bc3b4b"],"layers":[["M0 4L-24 -18 -14 -19 -14 -29 -6 -22 0 -29 6 -12 24 -18 19 -8 26 -3 13 3 11 14Z",0,1],["M-12 4a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z",3,1],["M-3 8a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z",3,1],["M3 12a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z",3,1]]},"paw":{"palette":["#d9a743","#fff0b8","#fffaf0","#946132"],"layers":[["M-25 0a25 25 0 1 0 50 0a25 25 0 1 0 -50 0Z",0,1],["M-12 8a12 10 0 1 0 24 0a12 10 0 1 0 -24 0Z",3,1],["M-17.5 -6a4.5 6 0 1 0 9 0a4.5 6 0 1 0 -9 0Z",3,1],["M-9.5 -8a4.5 6 0 1 0 9 0a4.5 6 0 1 0 -9 0Z",3,1],["M0.5 -8a4.5 6 0 1 0 9 0a4.5 6 0 1 0 -9 0Z",3,1],["M8.5 -6a4.5 6 0 1 0 9 0a4.5 6 0 1 0 -9 0Z",3,1]]},"candy":{"palette":["#c6384d","#e7bc69","#fff0d6","#2b8058"],"layers":[["M-7 28V-11Q-7 -27 10 -27Q26 -27 26 -12L16 -10Q16 -20 10 -19Q3 -19 3 -10V28Z",2,1],["M-7 -7L3 -2V4L-7 -1Z",0,1],["M-7 5L3 10V16L-7 11Z",0,1],["M-7 17L3 22V28L-7 23Z",0,1],["M6 -27L13 -18 19 -21 12 -27Z",0,1]]},"present":{"palette":["#c6384d","#e7bc69","#fff0d6","#2b8058"],"layers":[["M-20 -15H20Q23 -15 23 -12V19Q23 22 20 22H-20Q-23 22 -23 19V-12Q-23 -15 -20 -15Z",0,1],["M-22 -19H22Q25 -19 25 -16V-14Q25 -11 22 -11H-22Q-25 -11 -25 -14V-16Q-25 -19 -22 -19Z",1,1],["M-5 -19H5V22H-5Z M-23 0H23V6H-23Z",1,1],["M0 -19Q-26 -39 -17 -25Q-10 -18 0 -19Q26 -39 17 -25Q10 -18 0 -19Z",1,1]]},"tree":{"palette":["#338464","#d5b65f","#ffefd7","#bc3b4b"],"layers":[["M0 -27L-16 -8H-9L-22 8H-12L-27 23H27L12 8H22L9 -8H16Z",0,1],["M0.00 -35.00 L1.76 -29.43 L7.61 -29.47 L2.85 -26.07 L4.70 -20.53 L0.00 -24.00 L-4.70 -20.53 L-2.85 -26.07 L-7.61 -29.47 L-1.76 -29.43Z",1,1],["M-16 8a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z",3,1],["M-8 15a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z",1,1],["M5 8a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z",3,1],["M14 15a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z",1,1]]},"gem":{"palette":["#487ca8","#95d1e7","#f7ffff","#d6a64d"],"layers":[["M0 -27L21 -10 16 15 0 28 -16 15 -21 -10Z",0,1],["M0 -27L8 -10H21L16 15 0 28 8 -10 -8 -10 -16 15 0 28Z",1,1],["M-8 -10L0 -27 8 -10 0 17Z",2,1]]},"cookie":{"palette":["#ad7546","#e3b17d","#fff0d0","#735038"],"layers":[["M-10 -17a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z",0,1],["M-8 -8L-24 2 -21 12 -8 7 -13 25 -3 29 0 16 3 29 13 25 8 7 21 12 24 2 8 -8Z",0,1],["M-5.8 -18a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0Z",2,1],["M2.2 -18a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0Z",2,1],["M-4 -13Q0 -9 4 -13",2,0],["M-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z",1,1],["M-3 10a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z",1,1]]},"rosette":{"palette":["#c6384d","#e7bc69","#fff0d6","#2b8058"],"layers":[["M0.00 -23.00 L4.40 -16.42 L11.50 -19.92 L12.02 -12.02 L19.92 -11.50 L16.42 -4.40 L23.00 0.00 L16.42 4.40 L19.92 11.50 L12.02 12.02 L11.50 19.92 L4.40 16.42 L0.00 23.00 L-4.40 16.42 L-11.50 19.92 L-12.02 12.02 L-19.92 11.50 L-16.42 4.40 L-23.00 0.00 L-16.42 -4.40 L-19.92 -11.50 L-12.02 -12.02 L-11.50 -19.92 L-4.40 -16.42Z",0,1],["M-10 12L-18 31 -6 26 0 31 7 13M10 12L18 31 6 26 0 31 -7 13",3,1],["M-15 0a15 15 0 1 0 30 0a15 15 0 1 0 -30 0Z",1,1],["M0.00 -10.00 L2.35 -3.24 L9.51 -3.09 L3.80 1.24 L5.88 8.09 L0.00 4.00 L-5.88 8.09 L-3.80 1.24 L-9.51 -3.09 L-2.35 -3.24Z",2,1]]},"flower":{"palette":["#dc679a","#f3c7df","#fff2e8","#aa3b68"],"layers":[["M4 0a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z",0,1],["M-0.10050506338833465 9.899494936611664a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z",0,1],["M-10 14a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z",0,1],["M-19.899494936611664 9.899494936611665a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z",0,1],["M-24 1.7145055188062944e-15a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z",0,1],["M-19.899494936611667 -9.899494936611664a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z",0,1],["M-10.000000000000002 -14a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z",0,1],["M-0.10050506338833642 -9.899494936611667a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z",0,1],["M-11 0a11 11 0 1 0 22 0a11 11 0 1 0 -22 0Z",1,1],["M-6 0a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z",2,1]]},"crown":{"palette":["#d9a743","#fff0b8","#fffaf0","#946132"],"layers":[["M-24 18L-28 -19 -13 -6 0 -27 13 -6 28 -19 24 18Z",0,1],["M-21 12H21Q24 12 24 15V19Q24 22 21 22H-21Q-24 22 -24 19V15Q-24 12 -21 12Z",1,1],["M-21 6a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z",2,1],["M-4 6a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z",3,1],["M13 6a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z",2,1],["M-32 -19a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z",1,1],["M-4 -27a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z",1,1],["M24 -19a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z",1,1]]},"compass":{"palette":["#d9a743","#fff0b8","#fffaf0","#946132"],"layers":[["M-25 0a25 25 0 1 0 50 0a25 25 0 1 0 -50 0Z",0,1],["M-20 0a20 20 0 1 0 40 0a20 20 0 1 0 -40 0Z",2,1],["M0.00 -18.00 L2.83 -2.83 L18.00 0.00 L2.83 2.83 L0.00 18.00 L-2.83 2.83 L-18.00 0.00 L-2.83 -2.83Z",3,1],["M0 -17L7 7 0 3 -7 7Z",0,1],["M-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z",1,1]]},"scarf":{"palette":["#c6384d","#e7bc69","#fff0d6","#2b8058"],"layers":[["M-25 -20Q0 -11 25 -20V-4Q0 6 -25 -4Z",0,1],["M7 -4H22L26 29H10Z",0,1],["M-12 -16l3 10",1,0],["M-5 -16l3 10",1,0],["M2 -16l3 10",1,0],["M9 -16l3 10",1,0],["M16 -16l3 10",1,0],["M12 -1l11 -3",2,0],["M12 6l11 -3",2,0],["M12 13l11 -3",2,0],["M12 20l11 -3",2,0]]},"tartan":{"palette":["#338464","#d5b65f","#ffefd7","#bc3b4b"],"layers":[["M-26 -20Q0 -10 26 -20L17 6 0 30 -17 6Z",0,1],["M-15 -15L10 15M-6 -13L17 6M3 -13L21 -2M-18 -2L6 -14M-11 10L20 -13M-4 20L23 -4",1,0],["M-20 -14L0 22 20 -14",2,0]]},"burst":{"palette":["#d9a743","#fff0b8","#fffaf0","#946132"],"layers":[["M0.00 -28.00 L2.85 -10.63 L14.00 -24.25 L7.78 -7.78 L24.25 -14.00 L10.63 -2.85 L28.00 0.00 L10.63 2.85 L24.25 14.00 L7.78 7.78 L14.00 24.25 L2.85 10.63 L0.00 28.00 L-2.85 10.63 L-14.00 24.25 L-7.78 7.78 L-24.25 14.00 L-10.63 2.85 L-28.00 0.00 L-10.63 -2.85 L-24.25 -14.00 L-7.78 -7.78 L-14.00 -24.25 L-2.85 -10.63Z",0,1],["M0.00 -21.00 L3.06 -7.39 L14.85 -14.85 L7.39 -3.06 L21.00 0.00 L7.39 3.06 L14.85 14.85 L3.06 7.39 L0.00 21.00 L-3.06 7.39 L-14.85 14.85 L-7.39 3.06 L-21.00 0.00 L-7.39 -3.06 L-14.85 -14.85 L-3.06 -7.39Z",1,1],["M0.00 -13.00 L2.83 -2.83 L13.00 0.00 L2.83 2.83 L0.00 13.00 L-2.83 2.83 L-13.00 0.00 L-2.83 -2.83Z",2,1],["M-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z",3,1]]},"dove":{"palette":["#82cbdc","#c4eaf6","#f8ffff","#477b9b"],"layers":[["M-27 5Q-10 -3 -4 -13Q2 -22 11 -16L25 -18 18 -9Q25 5 10 15Q-7 25 -22 12Z",2,1],["M-10 6Q-29 -9 -25 -26Q-4 -24 4 -9Q-2 3 -10 6Z",0,1],["M-23 -22Q-16 -5 -8 -5M-18 -24Q-11 -13 -4 -10",3,0],["M10 -11a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z",3,1],["M20 -8L28 -4 19 -2Z",1,1],["M22 -2L29 14",3,0]]},"finial":{"palette":["#d9a743","#fff0b8","#fffaf0","#946132"],"layers":[["M0 -30L8 -18 4 -10Q25 -1 18 10Q15 18 4 20L9 28H-9L-4 20Q-15 18 -18 10Q-25 -1 -4 -10L-8 -18Z",0,1],["M-12 -2Q0 -10 12 -2M-15 8Q0 17 15 8",1,0],["M-9 -1Q-15 4 -9 10",2,0]]}};let premiumMerchSeq=0;
function premiumMerchSVG(key,palette=null){const a=premiumMerchArt[key];if(!a)return '';const colors=palette||a.palette,uid='merch-'+(++premiumMerchSeq);const shades=colors.map((color,i)=>'<linearGradient id="'+uid+'-'+i+'" x1="0%" y1="0%" x2="90%" y2="100%"><stop stop-color="#fff" stop-opacity=".9"/><stop offset=".22" stop-color="'+color+'"/><stop offset=".69" stop-color="'+color+'"/><stop offset="1" stop-color="'+color+'"/></linearGradient><linearGradient id="'+uid+'-shadow-'+i+'" x1="0%" x2="100%" y2="100%"><stop stop-color="#fff" stop-opacity=".15"/><stop offset="1" stop-color="#261d34" stop-opacity=".35"/></linearGradient>').join('');return '<g stroke-linejoin="round" stroke-linecap="round"><defs>'+shades+'</defs>'+a.layers.map(([d,i,filled])=>filled?'<path d="'+d+'" fill="url(#'+uid+'-'+i+')" stroke="#59423f" stroke-width=".85"/><path d="'+d+'" fill="url(#'+uid+'-shadow-'+i+')" stroke="none"/>':'<path d="'+d+'" fill="none" stroke="'+colors[i]+'" stroke-width="1.8"/>').join('')+'</g>';}

function avatar(s,full=false,teamFlag=null,preview=false,snowHits=[],sampleOnly=false,productPart=null,ceremonyRank=0,gymArmRig=false){
const id='elf'+(++seq), C=(k)=>options[k].colors[s[k]], sk=C('skin'),hc=C('hairColor'),ht=C('hatColor'),pjTop=s.fullOutfit===6?1:s.fullOutfit===7?2:!s.fullOutfit&&s.outfit>=33?s.outfit-32:0,pjLeg=s.fullOutfit===6?1:s.fullOutfit===7?2:!s.fullOutfit&&s.trousers>=30?s.trousers-29:0,pjPalette=['#8fbba2','#cb6768','#a9ccdf','#bca4ca','#e5c784','#7896b7','#e9e4da'],tartanPalette=['#4a9969','#be424c','#80bcdc','#9764b7','#dab444','#3b6593','#eee5d3'],pjBase=(style,index)=>(style===2?tartanPalette:pjPalette)[index]||(style===2?tartanPalette:pjPalette)[6],pjLegBase=pjBase(pjLeg,s.fullOutfit?s.fullColor:s.bottomColor),co=pjTop?pjBase(pjTop,s.fullOutfit?s.fullColor:s.outfitColor):s.fullOutfit?C('fullColor'):C('outfitColor'),bg=C('bg'),ic=C('eyeColor'), ink='#35313b',robeOn=s.outerwear===1,champRank=s.outerwear>=2?s.outerwear-1:0,champColour=['','#d7aa43','#b6c5ce','#b97848'][champRank],champShade=['','#80551c','#627781','#754224'][champRank],champTrim='#263f39',robeColour=C('outerColor'),robeLine=shade(robeColour,-40),g=n=>`url(#${id}-${n})`;
const p=(d,f='none',st='none',w=1.8,op=1)=>`<path d="${d}" fill="${f}" stroke="${st}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`;
const e=(x,y,rx,ry,f,st='none',w=1.5)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${st}" stroke-width="${w}"/>`;
const c=(x,y,r,f,st='none',w=1.5)=>e(x,y,r,r,f,st,w);
const rect=(x,y,w,h,r,f,st='none',sw=1.5)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${st}" stroke-width="${sw}"/>`;
const star=(x,y,r,f,st='none')=>p(Array.from({length:10},(_,i)=>{const a=i*Math.PI/5-Math.PI/2,t=i%2?r*.44:r;return `${i?'L':'M'}${x+Math.cos(a)*t} ${y+Math.sin(a)*t}`}).join(' ')+'Z',f,st,1.2);
const grad=(n,col,a=40,b=-40)=>`<linearGradient id="${id}-${n}" x1="8%" y1="0%" x2="92%" y2="100%"><stop stop-color="${shade(col,a)}"/><stop offset=".37" stop-color="${shade(col,12)}"/><stop offset=".72" stop-color="${col}"/><stop offset="1" stop-color="${shade(col,b)}"/></linearGradient>`;
const radial=(n,col)=>`<radialGradient id="${id}-${n}" cx="35%" cy="28%" r="77%"><stop stop-color="${shade(col,35)}"/><stop offset=".48" stop-color="${shade(col,10)}"/><stop offset=".82" stop-color="${col}"/><stop offset="1" stop-color="${shade(col,-39)}"/></radialGradient>`;
let defs=radial('skin',sk)+grad('hair',hc,48,-34)+grad('hat',ht,44,-47)+grad('coat',co,43,-47)+grad('gold','#d8a549',65,-58)+grad('fur','#e8e5d8',20,-29)+grad('dark','#51413d',35,-28)+radial('bg',bg)+`<radialGradient id="${id}-blush"><stop stop-color="#df646e" stop-opacity=".42"/><stop offset="1" stop-color="#df646e" stop-opacity="0"/></radialGradient>`;
const clip=(n,d,art)=>{defs+=`<clipPath id="${id}-${n}"><path d="${d}"/></clipPath>`;return `<g clip-path="${g(n)}">${art}</g>`};
defs+=grad('handSkin',sk,26,-24);const handSkin=g('handSkin');
if(pjTop||pjLeg){
 const fibers=Array.from({length:96},(_,i)=>{const x=((i*79+Math.floor(i*i*.71))%331)/10,y=((i*137+Math.floor(i*i*.43))%337)/10;return e(x,y,.7+(i%3)*.24,.65+(i%2)*.3,i%4===0?'#b1a596':'#fffaf1','none')}).join('');
 const bear='<g transform="translate(10 10) scale(.93)"><circle cx="-3.6" cy="-4.2" r="2.7" fill="#aeb8c3"/><circle cx="3.6" cy="-4.2" r="2.7" fill="#aeb8c3"/><ellipse rx="5.4" ry="4.5" fill="#f9f8f3" stroke="#aeb8c3" stroke-width=".7"/><circle cx="-1.8" cy="-1" r=".7" fill="#59646e"/><circle cx="1.8" cy="-1" r=".7" fill="#59646e"/><ellipse cy="1.4" rx="1.3" ry=".8" fill="#89949c"/></g>';
 const tartan='<path d="M10 0v34 M27 0v34 M0 10h34 M0 27h34" stroke="#253e48" stroke-width="4.4" opacity=".77"/><path d="M3 0v34 M20 0v34 M0 3h34 M0 20h34" stroke="#366654" stroke-width="2.1" opacity=".8"/><path d="M10 0v34 M0 10h34" stroke="#e5cfa1" stroke-width=".85"/><path d="M27 0v34 M0 27h34" stroke="#e8e2d4" stroke-width=".8"/>';
 const fabric=(name,style,base)=>`<pattern id="${id}-${name}" width="34" height="34" patternUnits="userSpaceOnUse"><rect width="34" height="34" fill="${base}"/><g opacity=".66">${fibers}</g>${style===2?tartan:bear+'<circle cx="26" cy="26" r="1.5" fill="#bdc9d0" opacity=".85"/>'}</pattern>`;
 if(pjTop)defs+=fabric('pj-top',pjTop,co);
 if(pjLeg)defs+=fabric('pj-leg',pjLeg,pjLegBase);
 defs+=`<pattern id="${id}-pile" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#eee9de"/><circle cx="1.3" cy="1.3" r="1.2" fill="#fffdf7"/><circle cx="4" cy="4.3" r="1.4" fill="#ded7ca"/></pattern>`;
}
if(robeOn){defs+=grad('robe',robeColour,32,-28)+grad('robeTrim',shade(robeColour,23),28,-15);const tufts=Array.from({length:26},(_,i)=>e((i*13.7)%18,(i*7.3)%18,1,.7,i%3?'#fffaf0':shade(robeColour,-25),'none')).join('');defs+=`<pattern id="${id}-robeFleece" width="18" height="18" patternUnits="userSpaceOnUse"><rect width="18" height="18" fill="${robeColour}"/><g opacity=".55">${tufts}</g></pattern>`;}const robeFill=g('robeFleece'),robeTrim=g('robeTrim');if(champRank){defs+=grad('champion',champColour,54,-40)+grad('championTrim',champTrim,36,-30)+grad('championSleeve',shade(champColour,-8),48,-43)+grad('championPiping',shade(champColour,21),45,-36)+`<pattern id="${id}-championWeave" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M-1 4L4 -1M2 5L5 2" stroke="#fff5d9" stroke-width=".65" opacity=".18"/><path d="M0 2L2 0M2 4L4 2" stroke="${champShade}" stroke-width=".55" opacity=".16"/></pattern><pattern id="${id}-championRib" width="3.5" height="8" patternUnits="userSpaceOnUse"><path d="M1 0V8" stroke="#fff3d8" stroke-width=".8" opacity=".26"/><path d="M2.6 0V8" stroke="#182b25" stroke-width=".9" opacity=".48"/></pattern>`;}
const champFill=g('champion'),champKnit=g('championTrim'),champSleeve=g('championSleeve'),champWeave=g('championWeave'),champRib=g('championRib');
const skin=g('skin'),hair=g('hair'),hat=g('hat'),coat=pjTop?g('pj-top'):g('coat'),gold=g('gold'),fur=g('fur'),dark=g('dark'),sl=shade(sk,-72),hl=shade(hc,-37),cl=pjTop?shade(co,-28):shade(co,-58),tl=shade(ht,-56);
const b=s.build-2, h=s.height-2, face=s.face, curved=s.silhouette===1, athletic=s.silhouette===2, coordinated=s.fullOutfit>0, top=pjTop?7:coordinated?(s.fullOutfit===2?8:s.fullOutfit===3?7:9):s.outfit, bottom=pjLeg?2:coordinated?(s.fullOutfit===2?1:s.fullOutfit===3?2:5):s.trousers;
const headTop=91, temple=53+[0,3,-2,0][face], cheek=57+[0,6,-4,2][face]+b*4.5, jaw=33+[0,6,-3,6][face]+b*4-(curved?5:0)+(athletic?2:0), chin=225+[0,-5,7,2][face]+Math.max(0,b)*2;
const eyeY=151+[0,-1,2,0][face], eyeGap=24+[0,2,-1,1][face], mx=160, noseY=174+[0,0,2,0][face], mouthY=192+(chin-225)*.32;
const headD=`M160 ${headTop} C${160-temple*.76} ${headTop-2} ${160-temple} 112 ${160-temple} 139 C${160-cheek-4} 157 ${160-cheek-2} 182 ${160-cheek*.8} 196 Q${160-jaw} ${chin-4} 160 ${chin} Q${160+jaw} ${chin-4} ${160+cheek*.8} 196 C${160+cheek+2} 182 ${160+cheek+4} 157 ${160+temple} 139 C${160+temple} 112 ${160+temple*.76} ${headTop-2} 160 ${headTop}Z`;
const neck=15+Math.max(-1,b)*2-(curved?2:0), shoulderY=chin+13, shoulder=48+b*2.8+(athletic?6:curved?-5:0), chest=45+b*3+(curved?4:athletic?5:0), belly=46+b*7.2-(curved?7:athletic?3:0), hip=43+b*4.8+(curved?8:0), hem=shoulderY+91+h*5, waist=hem-15;
const elbow=shoulderY+40+h*4, wrist=hem+6+h*5, handY=wrist+8, upper=13+b*2.2, fore=10+b*1.6;
const shoulderX=160+shoulder, elbowX=160+Math.max(shoulder+12,belly+8), wristX=160+Math.max(shoulder+16,belly+13);
const legTop=hem-11, knee=legTop+47+h*9, ankle=knee+38+h*9, sole=ankle+23, gap=18+b*1.3+(curved?2:0), thigh=17+b*2.9+(curved?2:athletic?1:0), calf=11+b*2, ankleW=8.5+b*.7;
if(sampleOnly){
 const y0=sole-488,make=(part,group,coords)=>coords.map(([x,y],i)=>({x,y:y-y0,part,group,seed:9261+Math.round(x*13+y*29)+i*193}));
 const rarm=s.held?"body":"arm";
 return [
 ...make("head","head",[[160,70],[130,98],[190,98],[160-eyeGap,eyeY],[160+eyeGap,eyeY],[160,176],[160-cheek*.65,193],[160+cheek*.65,193],[160,chin-8],[160-temple-14,140],[160+temple+14,140]]),
 ...make("body","torso",[[160-shoulder*.66,shoulderY+9],[160+shoulder*.66,shoulderY+9],[160,shoulderY+24],[160-chest*.63,shoulderY+51],[160+chest*.63,shoulderY+51],[160,waist-5],[160-belly*.65,hem-7],[160+belly*.65,hem-7]]),
 ...make("left","arms",[[320-shoulderX-5,shoulderY+16],[320-elbowX,elbow],[320-wristX,wrist-3],[320-wristX,handY+4]]),
 ...make(rarm,"arms",[[shoulderX+5,shoulderY+16],[elbowX,elbow],[wristX,wrist-3],[wristX,handY+4]]),
 ...make("body","legs",[[160-gap,legTop+26],[160+gap,legTop+26],[160-gap-2,knee],[160+gap+2,knee],[160-gap-3,ankle-11],[160+gap+3,ankle-11],[160-gap-12,ankle+12],[160+gap+12,ankle+12]])
 ];
}
const legCol=pjLeg?pjLegBase:coordinated?co:C('bottomColor');
defs+=grad('leg',legCol,32,-38);
const leg=pjLeg?g('pj-leg'):g('leg');
// Hand-authored vector motifs in local garment coordinates. The native leg/skirt
// paths clip these motifs before the existing hip and knee motion layers are built.
function fantasyBottom(n,x,y,w,h,tag){
 const base=legCol, deep=shade(base,-75), mid=shade(base,-35), pale=shade(base,70), ice='#c6fbff', rose='#ff8be7', aqua='#70f3da', amber='#ffe39b';
 const gid='fantasy-'+tag, stops=n===22?['#fafbff',pale,'#87d8ed','#b59be6']:n===23?[pale,base,deep]:[deep,mid,'#202643'];
 defs+=`<linearGradient id="${id}-${gid}" x1="0%" y1="0%" x2="100%" y2="100%">${stops.map((v,i)=>`<stop offset="${i/(stops.length-1)}" stop-color="${v}"/>`).join('')}</linearGradient>`;
 const ln=(d,col,sw=1,op=1)=>p(d,'none',col,sw,op);
 const dot=(x,y,r,f)=>c(x,y,r,f,'none');
 const spark=(x,y,r,f)=>p(`M${x} ${y-r} Q${x+r*.22} ${y-r*.22} ${x+r} ${y} Q${x+r*.22} ${y+r*.22} ${x} ${y+r} Q${x-r*.22} ${y+r*.22} ${x-r} ${y} Q${x-r*.22} ${y-r*.22} ${x} ${y-r}Z`,f);
 const moon=(x,y,r)=>p(`M${x+r*.45} ${y-r} A${r} ${r} 0 1 0 ${x+r*.65} ${y+r*.75} Q${x-r*.5} ${y+r*.32} ${x+r*.45} ${y-r}Z`,amber,'#a48259',.55);
 let art=rect(-62,-6,124,112,0,g(gid));
 const field=()=>{let a='';for(let i=0;i<66;i++){const xx=((i*37+13)%113)-56, yy=(i*53+7)%101;a+=i%9===0?spark(xx,yy,2.8,i%2?ice:amber):dot(xx,yy,i%3===0?.95:.45,i%2?'#d8c6ff':'#d5f9ff');}return a;};
 if(n===20){ // bright spiral nebula, layered translucent ribbons
  for(const [col,sw,op,shift] of [[pale,33,.28,0],['#a451d7',23,.45,-4],[rose,15,.58,-8],['#79dfff',12,.52,10],[ice,4,.8,13]])art+=ln(`M-55 ${85+shift} C-45 ${42+shift} 40 ${64+shift} 33 ${18+shift} C26 ${-4+shift} -10 ${5+shift} -17 ${27+shift}`,col,sw,op);
  art+=field()+spark(3,30,6,'#fff9ff')+spark(-23,68,4,ice);
 }else if(n===21){ // translucent aurora streamers
  for(const [col,shift,sw] of [['#8a5bd6',-19,21],[aqua,-6,17],['#b9ff9c',4,9],['#b5fffb',9,3]])art+=ln(`M-64 ${75+shift} C-40 ${18+shift} -12 ${77+shift} 7 ${32+shift} S44 ${-8+shift} 62 ${18+shift}`,col,sw,.72);
  for(let j=0;j<15;j++)art+=ln(`M${j*8-60} ${12+((j*13)%24)} l-5 20`,aqua,1.5,.28);art+=field();
 }else if(n===22||n===27){ // faceted prism fabric, genuinely triangular panels
  const colors=n===22?[pale,'#d8ecff','#bda5e9','#85dcf2','#e8d9fa','#9ec6f1']:['#fa849e','#ffba70','#f7e487','#8ae3c5','#70cbe9','#b4a0f2',pale];
  for(let row=-1;row<5;row++)for(let col=-3;col<3;col++){let X=col*24+(row%2)*12,Y=row*23,idx=(row*11+col*7+80)%colors.length;art+=p(`M${X} ${Y} l24 0 -12 23Z`,colors[idx],'#e5f9ff',.7)+p(`M${X} ${Y} l12 23 -24 0Z`,colors[(idx+2)%colors.length],n===27?'#faf1d3':'#e5f9ff',.7);}art+=spark(-7,35,5,'#fff')+spark(22,72,3,'#fff');
 }else if(n===23){ // swirling ribbon stripes
  for(let j=-3;j<5;j++){let xx=j*27;art+=ln(`M${xx-32} -10 C${xx+65} 14 ${xx-54} 65 ${xx+35} 110`,'#fff1db',14)+ln(`M${xx-39} -10 C${xx+58} 14 ${xx-61} 65 ${xx+28} 110`,aqua,3.5)+ln(`M${xx-45} -10 C${xx+52} 14 ${xx-67} 65 ${xx+22} 110`,amber,1.3);}
 }else if(n===24){art+=field();for(let i=-2;i<=2;i++){let xx=i*19;art+=moon(xx,41,7)+ln(`M${xx} 0 V23 M${xx} 58 V73`,amber,.8,.75)+star(xx,79,3,amber);}art+=ln('M-60 89 Q0 105 60 89',amber,3);}
 else if(n===25){art+=field();for(let i=0;i<3;i++){let sh=i*16;art+=ln(`M-60 ${95+sh} Q-16 ${30+sh} 36 ${18+sh}`,i===0?amber:i===1?rose:aqua,7-i*1.5,.8)+ln(`M-60 ${95+sh} Q-16 ${30+sh} 36 ${18+sh}`,'#fff6d9',1,.9);}art+=star(17,30,11,amber,'#b68a53')+spark(-15,62,5,ice);}
 else if(n===26){ // fantasy forest landscape, not another space print
  art+=p('M-62 41 Q-20 14 4 38 T62 33 V110 H-62Z',shade(base,12))+p('M-62 61 Q-30 38 5 56 T62 52 V110 H-62Z','#193c3c');
  for(let i=0;i<7;i++){let xx=-54+i*18,yy=48+(i*13)%23;art+=p(`M${xx} ${yy-22} l-8 15 h4 l-9 13 h10 v6 h6 v-6 h10 l-9 -13 h4Z`,i%2?'#639b79':'#2e6659','#183a36',.7)+ln(`M${xx} ${yy-14} l-5 11`,ice,.7,.7);}art+=moon(-17,18,7)+spark(16,12,4,amber);for(let i=0;i<15;i++)art+=dot(((i*31)%107)-53,(i*19)%46,.9,amber);
 }else if(n===28){art+=field();for(const [xx,yy,r,col] of [[-15,28,21,rose],[22,69,23,aqua],[-24,88,13,amber]]){for(let j=0;j<13;j++){let a=j*Math.PI*2/13,cs=Math.cos(a),sn=Math.sin(a);art+=ln(`M${xx+cs*4} ${yy+sn*4} Q${xx+cs*r*.58} ${yy+sn*r*.58-3} ${xx+cs*r} ${yy+sn*r}`,col,1.8,.9)+dot(xx+cs*r,yy+sn*r,1.35,amber);}art+=spark(xx,yy,4,'#fff5da');}}
 else if(n===29){art+=field();for(let i=0;i<4;i++){let xx=-43+i*29,yy=20+(i%2)*19;art+=ln(`M${xx} ${yy} l8 11 12 -9 6 19 -19 11`,amber,.8,.65);for(const [dx,dy] of [[0,0],[8,11],[20,2],[26,21],[7,32]])art+=spark(xx+dx,yy+dy,2.8,amber);}art+=ln('M-62 83 Q0 98 62 83',pale,5,.8)+ln('M-62 91 Q0 106 62 91',amber,2.5);}
 if(n!==24&&n!==29)art+=ln('M-65 94 Q0 98 65 94',deep,7)+ln('M-65 91 Q0 95 65 91',n===22||n===27?ice:amber,1.8,.85);
 return `<g transform="translate(${x} ${y}) scale(${w/100} ${h/100})">${art}</g>`;
}

const hits=Array.isArray(snowHits)?snowHits.slice(-60).filter(q=>q&&Number.isFinite(q.x)&&Number.isFinite(q.y)&&Number.isFinite(q.seed)&&Math.abs(q.x)<1000&&Math.abs(q.y)<1000&&["body","head","arm","left"].includes(q.part)):[];
let snowMaskSerial=0;
const snowInEyes=!s.eyewear&&hits.some(q=>q.part==="head"&&[-1,1].some(side=>Math.hypot(q.x-(160+side*eyeGap),q.y+sole-488-eyeY)<42));
if(hits.length)defs+=`<linearGradient id="${id}-hitSnow" x1="0%" y1="0%" x2="0%" y2="100%"><stop stop-color="#fff"/><stop offset=".52" stop-color="#f5fcff"/><stop offset="1" stop-color="#bbd8e5"/></linearGradient>`;
function hitRng(seed){let n=seed>>>0;return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
function hitClump(x,y,rx,ry,seed){
 const rnd=hitRng(seed),pts=[];for(let i=0;i<15;i++){const a=i/15*Math.PI*2,k=.75+rnd()*.35;pts.push([x+Math.cos(a)*rx*k,y+Math.sin(a)*ry*k]);}
 const n=v=>v.toFixed(2),mid=(a,b)=>n((a[0]+b[0])/2)+" "+n((a[1]+b[1])/2);let d="M"+mid(pts.at(-1),pts[0]);for(let i=0;i<pts.length;i++)d+="Q"+n(pts[i][0])+" "+n(pts[i][1])+" "+mid(pts[i],pts[(i+1)%pts.length]);d+="Z";
 return `<path d="${d}" fill="#3e6c84" opacity=".32" transform="translate(0 2)"/><path d="${d}" fill="${g('hitSnow')}"/>`;
}
const snowArt={body:{main:"",flecks:""},head:{main:"",flecks:""},arm:{main:"",flecks:""},left:{main:"",flecks:""}};
if(hits.length){
 defs+=`<filter id="${id}-snowFleckInset" x="-25%" y="-25%" width="150%" height="150%"><feMorphology operator="erode" radius="2"/></filter>`;
 if(!s.eyewear)defs+=`<mask id="${id}-snowEyeOpen" maskUnits="userSpaceOnUse" x="-100" y="-150" width="520" height="850" style="mask-type:luminance"><rect x="-100" y="-150" width="520" height="850" fill="white"/><ellipse cx="${160-eyeGap}" cy="${eyeY}" rx="14" ry="12" fill="black"/><ellipse cx="${160+eyeGap}" cy="${eyeY}" rx="14" ry="12" fill="black"/></mask>`;
}
for(const q of hits){
 const x=q.x,y=q.y+sole-488,rnd=hitRng(q.seed),size=26+rnd()*7;
 let main=hitClump(x,y,size,size*.75,q.seed),flecks="";
 for(let j=0;j<5;j++){const a=rnd()*Math.PI*2,d=size*(.35+rnd()*.42);main+=hitClump(x+Math.cos(a)*d,y+Math.sin(a)*d,6+rnd()*8,4+rnd()*7,q.seed+j*77+17);}
 for(let j=0;j<9;j++){const a=rnd()*Math.PI*2,d=size*(.85+rnd()*.55);flecks+=hitClump(x+Math.cos(a)*d,y+Math.sin(a)*d,1.7+rnd()*2.7,1.6+rnd()*2.4,q.seed+j*39+313);}
 snowArt[q.part].main+=main;snowArt[q.part].flecks+=flecks;
}
function withHitSnow(art,part){
 const snow=snowArt[part];
 if(!art||!snow?.main)return art;
 const key="hit-mask-"+(++snowMaskSerial),shape=art.replace(/ class="[^"]*"/g,"");
 const mask=(suffix,filter)=>`<mask id="${id}-${key}-${suffix}" maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" x="-100" y="-150" width="520" height="850" style="mask-type:alpha"><g${filter?` filter="${g(filter)}"`:""}>${shape}</g></mask>`;
 // Settled snow follows the exact opaque avatar artwork, never an expanded outline.
 defs+=mask("main")+mask("flecks","snowFleckInset");
 const snowGroup=`<g class="elf-hit-snow" aria-hidden="true"${part==="head"&&!s.eyewear?` mask="${g('snowEyeOpen')}"`:""}><g mask="${g(key+'-main')}">${snow.main}</g><g mask="${g(key+'-flecks')}">${snow.flecks}</g></g>`;
 return art+snowGroup;
}

const mirror=(art)=>`<g transform="translate(320 0) scale(-1 1)">${art}</g>`;
const motionLayer=(cls,x,y,art)=>`<g class="${cls}" style="--pivot:${x}px ${y}px">${art}</g>`;
let legs='',shoes='',arms='',hands='',skirt='',runFrontArms='';
for(let side of [-1,1]){
const legStart=legs.length,shoeStart=shoes.length;
const x=160+side*gap, k=x+side*2, a=x+side*3;
let lw=[2,8,11,15,20,25,27,28].includes(bottom)?thigh+4:[5,14,21].includes(bottom)?thigh-2:bottom===16?thigh+3:thigh, cwLeg=[8,22,27,28].includes(bottom)?calf+7:[2,11,15,20,25].includes(bottom)?calf+4:[14,21].includes(bottom)?calf-1:calf, awLeg=[8,22,27].includes(bottom)?ankleW+9:[2,15].includes(bottom)?ankleW+4:[11,20].includes(bottom)?ankleW+2:ankleW; if(pjLeg){lw+=1.5;cwLeg+=1.8;awLeg=Math.max(awLeg+3,ankleW+8);}const trouserEnd=ankle+(pjLeg?5:0);const ld=`M${x-lw} ${legTop} Q${x-lw-2} ${knee-24} ${k-cwLeg} ${knee} Q${k-cwLeg-1} ${knee+16} ${a-awLeg} ${trouserEnd} L${a+awLeg} ${trouserEnd} Q${k+cwLeg+1} ${knee+15} ${k+cwLeg} ${knee} Q${x+lw+2} ${knee-24} ${x+lw} ${legTop}Z`;
let detail=p(`M${x-7} ${legTop+5} Q${k-8} ${knee} ${a-4} ${ankle-3}`,'none',shade(legCol,52),2.4,.55);
if(!coordinated&&(bottom===0||bottom===4)){for(let y=legTop+7;y<ankle;y+=13)detail+=p(`M${x-35} ${y} Q${x} ${y+11} ${x+35} ${y}`,'none',bottom===4?'#f6e8d3':shade(legCol,-65),5)}
if(bottom===3)detail+=p(`M${x-30} ${knee-5} Q${x} ${knee+1} ${x+30} ${knee-5}`,'none',gold,5);
if(bottom===5&&!coordinated)detail+=p(`M${x+side*10} ${legTop+3} L${a+side*6} ${ankle}`,'none',gold,3);

// New legwear motifs are clipped to the existing leg shape and follow the original knee/hip motion layers.
if(!coordinated&&bottom>=10&&bottom<=15){
 const L=x-lw-8,R=x+lw+8,T=legTop,B=ankle,hi=shade(legCol,55),lo=shade(legCol,-55),iv='#fff0d4',seam=side<0?x-lw*.56:x+lw*.56;
 const line=(d,col,sw=1.4,op=1)=>p(d,'none',col,sw,op);
 const cross=(xx,yy,r,col)=>{let z='';for(let j=0;j<6;j++){let t=j*Math.PI/3;z+=line(`M${xx} ${yy} l${Math.cos(t)*r} ${Math.sin(t)*r}`,col,1.15);let mx=xx+Math.cos(t)*r*.55,my=yy+Math.sin(t)*r*.55;for(let b of [-1,1])z+=line(`M${mx} ${my} l${Math.cos(t+b*.95)*r*.34} ${Math.sin(t+b*.95)*r*.34}`,col,.85);}return z;};
 if(bottom===10){for(let xx=L;xx<R;xx+=12){detail+=line(`M${xx} ${T} V${B}`,'#223e38',5,.75)+line(`M${xx+3} ${T} V${B}`,'#f4d08b',1,.86);}for(let y=T+3;y<B;y+=13)detail+=line(`M${L} ${y} H${R}`,'#233c38',5,.68)+line(`M${L} ${y+3} H${R}`,'#f4d08b',1,.9);detail+=line(`M${seam} ${T} Q${seam+side*3} ${knee} ${a+side*5} ${B}`,lo,1.3);}
 if(bottom===11){detail+=line(`M${x-side*9} ${T+3} L${x-side*3} ${T+17}`,lo,2)+p(`M${x-lw+3} ${knee-20} L${x+lw-3} ${knee-21} L${k+cwLeg-2} ${knee+3} Q${k} ${knee+7} ${k-cwLeg+2} ${knee+3}Z`,shade(legCol,-17),lo,1.1)+p(`M${x-lw+2} ${knee-21} H${x+lw-2} L${x+lw-4} ${knee-15} Q${x} ${knee-13} ${x-lw+4} ${knee-15}Z`,hi,lo,.85)+c(x,knee-17,1.8,'#e1c795',lo,.65)+line(`M${L} ${B-8} H${R}`,lo,4)+line(`M${L} ${B-10} H${R}`,hi,1.1);}
 if(bottom===12){for(let j=0;j<12;j++)detail+=line(`M${L+j*4} ${T} l5 ${B-T}`,hi,.55,.24);detail+=line(`M${seam} ${T} Q${seam+side*2} ${knee} ${a+side*5} ${B}`,lo,2)+line(`M${seam-side*2} ${T} Q${seam} ${knee} ${a+side*3} ${B}`,'#e3bd81',.9);detail+=p(`M${x-side*13} ${T+1} Q${x-side*12} ${T+17} ${x+side*4} ${T+19}`,'none','#d6aa73',1.8)+c(x+side*3,T+17,1.6,'#d2a671',lo,.6)+line(`M${L} ${B-7} H${R}`,shade(legCol,-20),8)+line(`M${L} ${B-9} H${R}`,hi,1.2);}
 if(bottom===13){for(let xx=L;xx<R;xx+=3.6)detail+=line(`M${xx} ${T} Q${xx+side*2} ${knee} ${xx+side*4} ${B}`,lo,.85,.55)+line(`M${xx+1} ${T} Q${xx+side*2+1} ${knee} ${xx+side*4+1} ${B}`,hi,.7,.62);detail+=line(`M${x-side*10} ${T+2} Q${x-side*8} ${T+14} ${x+side*5} ${T+18}`,lo,2);}
 if(bottom===14){for(let y=T+4;y<B;y+=6)detail+=line(`M${L} ${y} H${R}`,hi,.65,.35);for(const y of [T+13,T+41,T+69]){detail+=line(`M${L} ${y-7} H${R} M${L} ${y+7} H${R}`,iv,1.6,.9);for(let xx=x-12;xx<=x+12;xx+=12)detail+=cross(xx,y,4.5,iv);}}
 if(bottom===15){for(let y=T+12;y<B;y+=13){detail+=line(`M${L} ${y-2} Q${x} ${y+3} ${R} ${y-2}`,lo,2.2,.84)+line(`M${L} ${y} Q${x} ${y+4} ${R} ${y}`,hi,1.05,.82);}detail+=line(`M${seam} ${T} Q${seam+side*2} ${knee} ${a+side*5} ${B}`,'#dfefe9',3.2)+line(`M${seam+side*3} ${T} Q${seam+side*5} ${knee} ${a+side*8} ${B}`,lo,1.3)+line(`M${L} ${B-5} H${R}`,lo,7);}
}
if(!coordinated&&[20,21,22,25,26,28].includes(bottom))detail+=fantasyBottom(bottom,x,legTop,lw*2.3,ankle-legTop,'leg'+side);
const shorts=[3,7,16,17,23,27].includes(bottom), dress=coordinated&&[1,4,5].includes(s.fullOutfit), separateSkirt=!coordinated&&[6,9,18,19,24,29].includes(bottom);
if(shorts||dress||separateSkirt){
 const skinLeg=p(ld,skin,sl,1.5);if(!(productPart==='trousers'&&bottom>=16))legs+=skinLeg;
 if(shorts){const yy=[3,16].includes(bottom)?knee+2:bottom===17?knee-9:bottom===27?knee+15:bottom===23?knee-7:knee-12,sd=`M${x-lw-2} ${legTop} L${x+lw+2} ${legTop} Q${x+lw+3} ${yy-8} ${x+lw-1} ${yy} Q${x} ${yy+5} ${x-lw+1} ${yy}Z`;legs+=p(sd,leg,ink,1.8)+clip('short'+side,sd,p(`M${x-lw+5} ${legTop+4} V${yy-3}`,'none',shade(legCol,45),2)+p(`M${x-lw-5} ${yy-5} Q${x} ${yy+1} ${x+lw+5} ${yy-5}`,'none',shade(legCol,-45),2))
 if(bottom===16){let d=p(`M${x-lw-3} ${yy-8} Q${x} ${yy-3} ${x+lw+3} ${yy-8} L${x+lw+3} ${yy} Q${x} ${yy+6} ${x-lw-3} ${yy}Z`,shade(legCol,-34),shade(legCol,-55),1.2)+p(`M${x-lw-5} ${yy-7} Q${x} ${yy-2} ${x+lw+5} ${yy-7}`,'none',gold,2);for(let i=0;i<3;i++)d+=c(x+side*(lw-3),yy-12-i*6,1.7,gold,'#8b6836',.55);legs+=clip('velvet'+side,sd,d);}
 if(bottom===17){let d='';for(let xx=x-lw-48;xx<x+lw+35;xx+=16)d+=p(`M${xx} ${legTop-4} l42 ${yy-legTop+8}`,'none','#fff0da',7,.91)+p(`M${xx+6} ${legTop-4} l42 ${yy-legTop+8}`,'none',shade(legCol,-42),1);d+=p(`M${x-lw-7} ${yy-4} Q${x} ${yy+3} ${x+lw+7} ${yy-4}`,'none',shade(legCol,-43),5);legs+=clip('peppermint'+side,sd,d);}
 if([23,27].includes(bottom))legs+=clip('fantasyShort'+side,sd,fantasyBottom(bottom,x,legTop,lw*2.3,yy-legTop,'short'+side));}

}else {if(pjLeg)detail+=p(`M${a-awLeg-3} ${trouserEnd-12} Q${a} ${trouserEnd-8} ${a+awLeg+3} ${trouserEnd-12} V${trouserEnd+2} H${a-awLeg-3}Z`,g('pile'),'#c8bdb0',.8)+p(`M${a-awLeg} ${trouserEnd-11} Q${a} ${trouserEnd-7} ${a+awLeg} ${trouserEnd-11}`,'none','#fffcf4',1.2,.9);legs+=p(ld,leg,pjLeg?shade(legCol,-28):ink,pjLeg?1.0:1.8)+clip('leg'+side,ld,detail);}


const bootType=s.boots, aw=ankleW;
const local=(art)=>'<g transform="translate('+a+' '+ankle+') scale('+side+' 1)">'+(gymArmRig==='run'?'<g class="gym-forward-shoe" transform="translate(-5 0) scale(.78 1)">'+art+'</g>':art)+'</g>';
const bootColors=[ht,'#527f96','#352e3e',ht,'#765034','#a56840'];
const bc=C('shoeColor');
defs+=grad('shoe'+side,bc,58,-42);
const bootFill=g('shoe'+side);
const bootPaths=[
 'M'+(-aw-2)+' -9 L'+(aw+3)+' -9 Q'+(aw+3)+' 3 12 8 C19 12 23 9 24 2 Q31 4 30 13 C29 23 15 25 -7 23 Q-15 21 -14 14 L'+(-aw-2)+' -9 Z',
 'M'+(-aw-5)+' -28 Q0 -33 '+(aw+6)+' -28 L'+(aw+7)+' 1 Q26 5 28 13 Q31 22 23 25 L-12 25 Q-17 22 -16 15 Z',
 'M'+(-aw-4)+' -25 Q0 -29 '+(aw+4)+' -25 L'+(aw+3)+' 2 Q15 8 26 10 Q30 14 29 20 Q27 25 19 25 H-13 Q-17 23 -15 17 Z',
 'M'+(-aw-3)+' -3 Q0 -9 '+(aw+2)+' -3 L15 7 Q27 8 30 16 Q32 24 23 25 H-12 Q-17 23 -15 17 Z',
 'M'+(-aw-4)+' -24 Q0 -32 '+(aw+4)+' -24 L'+(aw+2)+' 3 Q16 10 27 12 L30 17 Q29 24 21 24 H-13 L-15 17 Z',
 'M'+(-aw-2)+' -7 Q0 -11 '+(aw+3)+' -7 L12 7 Q27 7 29 17 Q29 25 20 25 H-11 Q-16 22 -14 13 Z'
];
bootPaths.push('M'+(-aw-3)+' -4 Q0 -10 '+(aw+3)+' -4 L12 6 Q29 7 31 16 Q32 25 19 25 H-13 Q-18 23 -16 15 Z','M'+(-aw-7)+' -31 Q0 -37 '+(aw+7)+' -31 L'+(aw+6)+' -2 Q28 5 31 17 Q32 25 20 25 H-14 Q-19 23 -17 15 Z');
const slipperHeel=pjLeg?1:-5;bootPaths.push('M'+(-aw-3)+' '+slipperHeel+' Q-3 '+(slipperHeel-7)+' '+(aw+5)+' 3 Q15 3 23 5 Q33 7 34 17 Q33 24 23 25 Q7 27 -12 24 Q-18 21 -17 15 Q-16 7 '+(-aw-3)+' '+slipperHeel+'Z');
const sd=bootPaths[bootType];
let bd=p('M-16 20 Q5 24 31 20','none',shade(bc,-66),5)+p('M-9 -25 Q-12 -4 -7 10 Q4 14 17 13','none',shade(bc,64),3,.58)+p('M2 19 Q17 19 24 15','none',shade(bc,33),1.4,.6);
if(bootType===0)bd+=p('M-11 -5 Q0 -1 12 -5','none',gold,3)+p('M-9 5 Q0 7 9 5','none',shade(bc,-56),1.5);
if(bootType===1){bd+=rect(-24,-34,48,14,5,fur,'#a3b7c0',1.2)+p('M-12 4 L13 4 M-12 11 L17 11','none','#344f62',4)+rect(-3,-13,12,11,2,gold)+p('M0 -10 h6','none','#493c34',2);}
if(bootType===2){bd+=rect(-22,-30,44,13,4,fur)+p('M-14 -7 H15','none','#1d2027',6)+rect(0,-11,11,9,1,gold,'#8b6028')+rect(3,-9,5,5,1,'#332b2d');}
if(bootType===3){bd+=p('M-19 20 H33','none','#faf6e8',5)+p('M-9 -1 L13 12','none','#eae8df',4)+p('M1 9 L15 9','none',shade(bc,-45),2);for(let j=0;j<3;j++)bd+=p('M'+(-3+j*3)+' '+(1+j*4)+' l12 -2','none','#fff6e1',2);}
if(bootType===4){bd+=p('M-18 -21 H19 M-17 -14 H18','none',gold,3)+p('M-8 0 Q0 8 10 5 L7 1','none',gold,2)+p('M12 14 Q21 12 24 17','none',gold,2);}
if(bootType===5){bd+=p('M-16 -3 q5 -5 10 0 t10 0 t10 0 M-15 16 q5 -5 10 0 t10 0 t10 0 t10 0','none','#fff1d5',2.6)+c(11,10,3,'#bf3e43')+c(20,14,2.5,'#67a860');}
if(bootType===6)bd+=p('M-16 -2 Q0 5 18 -1','none','#f5e5ca',5)+p('M-11 13 Q0 20 20 13','none',shade(bc,-40),1.6)+c(13,7,4,'#fff3dc');
if(bootType===7){bd+=p('M-26 -29 H26 M-26 -24 H26','none','#d8ffec',4)+p('M-19 17 H32','none','#dae8ee',4);for(let j=0;j<3;j++)bd+=p('M-9 '+(-15+j*7)+' L11 '+(-11+j*7),'none','#f4f8e8',2.4);bd+=star(20,11,5,'#d6fff1','#527d86');}
if(bootType===8){
 const fluffy=Array.from({length:44},(_,i)=>{let x=4+((i*37+i*i*3)%290)/10,y=5+((i*47+i*i*2)%160)/10;return c(x,y,.85+(i%3)*.22,i%4===0?shade(bc,-13):shade(bc,46),'none',.5)}).join('');
 bd=p('M-17 20 Q5 26 34 20 L34 25 H-17Z',shade(bc,-42),'none')+e(-3,slipperHeel+4,aw+1,5,shade(bc,-52),shade(bc,-26),1)+p(`M${-aw-3} ${slipperHeel} Q-3 ${slipperHeel-5} ${aw+2} 1 Q${aw+5} 3 13 6 Q3 13 ${-aw-2} ${slipperHeel+7} Q${-aw-6} ${slipperHeel+4} ${-aw-3} ${slipperHeel}Z`,fur,shade(bc,-28),.7)+p('M3 14 Q5 2 18 3 Q30 2 34 13 Q35 20 27 22 L4 22Z',shade(bc,18),shade(bc,-23),.7)+fluffy+p('M9 10 Q20 4 29 11','none',shade(bc,57),1.6,.6);
}
shoes+=local(p(sd,bootFill,bootType===8?shade(bc,-36):ink,bootType===8?1.0:1.7)+clip('boot'+side,sd,bd)+(bootType===0?c(25,5,3.9,gold,'#96682a',1.3):''));
if(preview&&full){
 // Two overlapping segments ensure that stripes, shorts, bare skin and boots
 // follow the same knee and hip joints without detaching from the costume.
 // Paint the shin and boot first so the thigh always overlaps the knee seam.
 const art=legs.slice(legStart),foot=shoes.slice(shoeStart),tag=side<0?'left':'right',jointRadius=cwLeg+2;
 legs=legs.slice(0,legStart);shoes=shoes.slice(0,shoeStart);
 const upperArt=clip('rig-upper-'+tag,`M0 0 H320 V${knee} H${k+jointRadius} A${jointRadius} ${jointRadius} 0 0 1 ${k-jointRadius} ${knee} H0Z`,art);
 const lowerArt=clip('rig-lower-'+tag,`M0 ${knee} H${k-jointRadius} A${jointRadius} ${jointRadius} 0 0 1 ${k+jointRadius} ${knee} H320 V600 H0Z`,art);
 const riggedFoot=gymArmRig==='run'?motionLayer('elf-leg-motion gym-ankle-'+tag,a,ankle,foot):foot;
 legs+=motionLayer('elf-leg-motion elf-hip-'+tag,x,legTop,motionLayer('elf-leg-motion elf-knee-'+tag,k,knee,withHitSnow((pjLeg||bootType===8)?riggedFoot+lowerArt:lowerArt+riggedFoot,'body'))+withHitSnow(upperArt,'body'));
}
}

const armD=`M${shoulderX-7} ${shoulderY+2} C${shoulderX+upper} ${shoulderY-1} ${elbowX+upper-1} ${elbow-19} ${elbowX+upper} ${elbow-8} C${elbowX+upper+1} ${elbow+3} ${wristX+fore+1} ${wrist-11} ${wristX+fore} ${wrist} L${wristX-fore} ${wrist+1} C${wristX-fore-1} ${wrist-11} ${elbowX-upper+1} ${elbow+8} ${elbowX-upper} ${elbow-3} C${elbowX-upper-1} ${elbow-14} ${shoulderX-upper} ${shoulderY+16} ${shoulderX-7} ${shoulderY+2}Z`;
let armDetail=p(`M${shoulderX+3} ${shoulderY+7} Q${elbowX+upper-4} ${elbow-2} ${wristX+fore-3} ${wrist-8}`,'none',shade(co,52),2.2,.6)+p(`M${wristX-fore-5} ${wrist-9} Q${wristX} ${wrist-4} ${wristX+fore+5} ${wrist-9} L${wristX+fore+5} ${wrist+5} H${wristX-fore-5}Z`,pjTop?g('pile'):top===1?fur:shade(co,24),cl,pjTop?.8:1.2);

let armR=p(armD,coat,cl,pjTop?1.05:1.9)+clip('arm',armD,armDetail);
if([8,9].includes(top)){
 let cuffY=shoulderY+(top===9?27:21), sleeveD=`M${shoulderX-8} ${shoulderY+2} Q${shoulderX+upper+(top===9?5:0)} ${shoulderY-4} ${elbowX+upper+(top===9?3:0)} ${cuffY-5} L${elbowX+upper-2} ${cuffY+3} Q${elbowX} ${cuffY+7} ${elbowX-upper} ${cuffY+1} Q${shoulderX-upper} ${shoulderY+16} ${shoulderX-8} ${shoulderY+2}Z`;
 armR=p(armD,skin,sl,1.6)+p(sleeveD,coat,cl,1.8)+clip('shortSleeve',sleeveD,p(`M${shoulderX+3} ${shoulderY+5} Q${elbowX+upper} ${cuffY-13} ${elbowX+upper-3} ${cuffY-3}`,'none',shade(co,50),2.2,.65));
}
if(champRank){
 const cuffD=`M${wristX-fore-5} ${wrist-15} Q${wristX} ${wrist-11} ${wristX+fore+5} ${wrist-15} V${wrist+4} H${wristX-fore-5}Z`;
 const shoulderSeam=`M${shoulderX-2} ${shoulderY+3} Q${shoulderX+upper+4} ${shoulderY+7} ${elbowX+upper-1} ${elbow-10}`;
 const sleeveSeam=`M${shoulderX+5} ${shoulderY+12} Q${elbowX+upper-3} ${elbow+2} ${wristX+fore-3} ${wrist-15}`;
 armR=p(armD,champSleeve,champShade,1.45)+clip('champSleeve',armD,p(armD,champWeave)+p(shoulderSeam,'none',shade(champColour,-27),3,.62)+p(shoulderSeam,'none',shade(champColour,54),1.25,.76)+p(sleeveSeam,'none',shade(champColour,55),3.2,.46)+p(`M${elbowX-upper+3} ${elbow-6} q8 2 12 7 M${elbowX-upper+4} ${elbow+5} q6 -1 10 4`,'none',shade(champColour,-36),1.8,.5)+p(cuffD,champKnit,champShade,.9)+p(cuffD,champRib)+p(`M${wristX-fore-3} ${wrist-10} Q${wristX} ${wrist-6} ${wristX+fore+3} ${wrist-10} M${wristX-fore-3} ${wrist-5} Q${wristX} ${wrist-1} ${wristX+fore+3} ${wrist-5}`,'none',shade(champColour,25),1.3));
}
if(robeOn){const cuff=p(`M${wristX-fore-5} ${wrist-13} Q${wristX} ${wrist-9} ${wristX+fore+5} ${wrist-13} V${wrist+4} H${wristX-fore-5} Z`,robeTrim,robeLine,.8);armR=p(armD,robeFill,robeLine,1.3)+clip('robe-arm',armD,cuff);}
const freeArm=art=>motionLayer('elf-arm-motion elf-free-arm',320-shoulderX,shoulderY+5,withHitSnow(mirror(art),'left'));
const otherArm=art=>motionLayer('elf-arm-motion elf-other-arm',shoulderX,shoulderY+5,withHitSnow(art,'arm'));
arms=preview?(s.held?'':otherArm(armR))+freeArm(armR):(s.held?'':withHitSnow(armR,'arm'))+withHitSnow(mirror(armR),'left');

const handD=`M${wristX-fore+2} ${wrist-1} Q${wristX+fore-1} ${wrist-2} ${wristX+fore-1} ${handY+1} Q${wristX+fore+1} ${handY+11} ${wristX+3} ${handY+12} Q${wristX-4} ${handY+14} ${wristX-fore+1} ${handY+7} Q${wristX-fore-5} ${handY+2} ${wristX-fore+2} ${wrist-1}Z`;
let handR=p(handD,handSkin,sl,1.6)+p(`M${wristX-fore+4} ${handY+2} q3 4 3 7`,'none',shade(sk,-36),1.2);hands=preview?otherArm(handR)+freeArm(handR):withHitSnow(handR,'arm')+withHitSnow(mirror(handR),'left');
// Gym-only motion rig preserves all native hand and sleeve art, splitting at the existing elbow.
if(gymArmRig&&preview){
 const r=upper+3, upperD=`M0 0 H320 V${elbow} H${elbowX+r} A${r} ${r} 0 0 1 ${elbowX-r} ${elbow} H0Z`,lowerD=`M0 ${elbow} H${elbowX-r} A${r} ${r} 0 0 1 ${elbowX+r} ${elbow} H320 V600 H0Z`;
 const upperArm=clip('gym-arm-upper',upperD,armR),lowerArm=clip('gym-arm-lower',lowerD,armR);
 // For presses, paint a second, fill-only pass over the flexing elbow.
 // This joins the native clipped sleeve/skin pieces without overlapping dark
 // segment outlines, leaving the original silhouette and cuff art intact.
 const jointFill=robeOn?robeFill:champRank?champSleeve:[8,9].includes(top)?skin:coat;
 const jointRadius=upper+2,jointD=`M${elbowX-jointRadius} ${elbow}a${jointRadius} ${jointRadius} 0 1 0 ${2*jointRadius} 0a${jointRadius} ${jointRadius} 0 1 0 ${-2*jointRadius} 0Z`;
 const jointArt=(gymArmRig==='lift'||gymArmRig==='run')?clip('gym-elbow-join',jointD,p(armD,jointFill)):'';
 const articulated=side=>motionLayer('elf-arm-motion gym-shoulder-'+side,shoulderX,shoulderY+5,motionLayer('elf-arm-motion gym-elbow-'+side,elbowX,elbow,lowerArm+`<g class="gym-native-hand" data-side="${side}">${handR}</g>`)+upperArm+(jointArt?motionLayer('elf-arm-motion gym-elbow-'+side,elbowX,elbow,clip('gym-elbow-lower-join-'+side,lowerD,jointArt))+clip('gym-elbow-upper-join-'+side,upperD,jointArt):''));
 if(gymArmRig==='run'){
  // The upper arm attaches behind the torso. Only the advancing forearm is
  // painted in front of it; the receding forearm remains behind. Both copies
  // share the exact native pivots, sleeve and hand art, with one visible at a time.
  const lower=(side,depth)=>motionLayer('elf-arm-motion gym-elbow-'+side,elbowX,elbow,lowerArm+`<g class="gym-native-hand" data-side="${side}">${handR}</g>`+(jointArt?clip('gym-elbow-lower-join-'+side+'-'+depth,lowerD,jointArt):''));
  const shoulderLayer=(side,art)=>motionLayer('elf-arm-motion gym-shoulder-'+side,shoulderX,shoulderY+5,art);
  const fore=(side,depth)=>`<g class="gym-run-fore-${depth} gym-run-depth-${side}">${shoulderLayer(side,lower(side,depth))}</g>`;
  const upperPart=side=>shoulderLayer(side,upperArm+(jointArt?clip('gym-elbow-upper-join-'+side,upperD,jointArt):''));
  const rear=side=>fore(side,'back')+upperPart(side);
  arms=rear('right')+mirror(rear('left'));runFrontArms=fore('right','front')+mirror(fore('left','front'));
 }else arms=articulated('right')+mirror(articulated('left'));
 hands='';
}
const nx=neck+1, ny=chin+5, neckBase=chin+17;
let torsoD=`M${160-nx} ${ny} Q${160-shoulder*.68} ${shoulderY-7} ${160-shoulder} ${shoulderY+1} Q${160-chest} ${shoulderY+27} ${160-chest} ${shoulderY+34} Q${160-belly} ${waist-14} ${160-belly} ${waist} Q${160-hip-5} ${hem-2} ${160-hip} ${hem} Q160 ${hem+9} ${160+hip} ${hem} Q${160+hip+5} ${hem-2} ${160+belly} ${waist} Q${160+belly} ${waist-14} ${160+chest} ${shoulderY+34} Q${160+chest} ${shoulderY+27} ${160+shoulder} ${shoulderY+1} Q${160+shoulder*.68} ${shoulderY-7} ${160+nx} ${ny} Q160 ${neckBase} ${160-nx} ${ny}Z`;
const underlyingTorso=top===10?p(torsoD,skin,sl,1.5):'';
if(top===10){const hem2=waist-4;torsoD=`M${160-nx} ${ny} Q${160-shoulder*.68} ${shoulderY-7} ${160-shoulder} ${shoulderY+1} Q${160-chest} ${shoulderY+27} ${160-chest} ${shoulderY+34} Q${160-belly} ${hem2-5} ${160-belly} ${hem2} Q160 ${hem2+5} ${160+belly} ${hem2} Q${160+belly} ${hem2-5} ${160+chest} ${shoulderY+34} Q${160+chest} ${shoulderY+27} ${160+shoulder} ${shoulderY+1} Q${160+shoulder*.68} ${shoulderY-7} ${160+nx} ${ny} Q160 ${neckBase} ${160-nx} ${ny}Z`;}

const collarY=ny, cw=nx+4;
const neckD=`M${160-neck} ${chin-11} Q160 ${chin-7} ${160+neck} ${chin-11} L${160+neck} ${ny+7} Q160 ${neckBase+9} ${160-neck} ${ny+7}Z`;
const neckline=p(neckD,skin,sl,1.4)+clip('neckShade',neckD,p(`M${160-neck-2} ${chin-3} Q160 ${chin+7} ${160+neck+2} ${chin-3}`,'none',shade(sk,-42),4,.5));
const snugRing=(col,stroke,depth=7)=>p(`M${160-nx} ${ny} Q160 ${neckBase} ${160+nx} ${ny} L${160+nx+2} ${ny+depth} Q160 ${neckBase+depth} ${160-nx-2} ${ny+depth}Z`,col,stroke,1.3);
const snugPoint=(col,stroke)=>p(`M${160-nx} ${ny-1} L${160-nx-10} ${ny+8} L${160-nx*.58} ${ny+22} L160 ${neckBase-1} L${160+nx*.58} ${ny+22} L${160+nx+10} ${ny+8} L${160+nx} ${ny-1} Q160 ${neckBase} ${160-nx} ${ny-1}Z`,col,stroke,1.4);

const hemShadow=p(`M${160-belly-10} ${hem-5} Q160 ${hem+9} ${160+belly+10} ${hem-5}`,'none',shade(co,-40),3,.6);
const seam=p(`M${160-shoulder+9} ${shoulderY+17} Q${160-chest+11} ${shoulderY+43} ${160-belly+12} ${waist-4}`,'none',shade(co,62),2.8,.42);
const belt=p(`M${160-belly-4} ${waist-3} Q160 ${waist+8} ${160+belly+4} ${waist-3} L${160+belly+4} ${waist+9} Q160 ${waist+19} ${160-belly-4} ${waist+9}Z`,dark)+rect(148,waist+1,24,15,3,gold,'#8c622d')+rect(153,waist+4,14,8,1,'#493438');

let deco=hemShadow+seam,front=snugRing(shade(co,-28),cl,5);
if(top===0||top===5){
 deco+=p(`M160 ${neckBase+5} V${hem}`,'none',cl,1.6);
 front=snugPoint(shade(co,24),cl);
 if(top===0){deco+=belt;for(let i=0;i<2;i++)deco+=c(160,ny+31+i*15,4.6,gold,'#a27a37',1)}
 else{let y=ny+40;for(let a=0;a<3;a++){let dx=Math.cos(a*Math.PI/3)*13,dy=Math.sin(a*Math.PI/3)*13;deco+=p(`M${160-dx} ${y-dy} L${160+dx} ${y+dy}`,'none','#effaff',2.2)}}
}
if(top===1){deco+=rect(153,ny+11,14,hem-ny,1,fur)+belt;front=snugRing(fur,'#aaa99e',10)+p(`M${160-nx-1} ${ny+4} Q160 ${neckBase+5} ${160+nx+1} ${ny+4}`,'none','#fffdf4',1.9,.75)}
if(top===2){
 const sx=nx+4, sy=chin+1;
 const scarfD=`M${160-sx} ${sy} Q160 ${sy+9} ${160+sx} ${sy} Q${160+sx+3} ${sy+6} ${160+sx+2} ${sy+14} Q160 ${sy+26} ${160-sx-2} ${sy+14} Q${160-sx-3} ${sy+6} ${160-sx} ${sy}Z`;
 const tailD=`M${160+sx-12} ${sy+13} Q${160+sx-4} ${sy+29} ${160+sx+3} ${sy+52} L${160+sx-15} ${sy+55} Q${160+sx-22} ${sy+30} ${160+sx-25} ${sy+15}Z`;
 let ribs='';for(let i=0;i<7;i++){let x=160-sx+4+i*(sx*2-8)/6;ribs+=p(`M${x} ${sy+1} Q${x+2} ${sy+10} ${x} ${sy+22}`,'none',shade(co,-27),1,.48)}
 front=p(tailD,coat,cl,1.5)+clip('scarfTail',tailD,p(`M${160+sx-22} ${sy+42} l24 -5 M${160+sx-20} ${sy+49} l24 -5`,'none',shade(co,50),2))+p(scarfD,coat,cl,1.6)+clip('scarfWrap',scarfD,ribs+p(`M${160-sx} ${sy+4} Q160 ${sy+15} ${160+sx} ${sy+4}`,'none',shade(co,57),2.1,.8)+p(`M${160-sx} ${sy+12} Q160 ${sy+24} ${160+sx} ${sy+12}`,'none',shade(co,-38),1.6,.8));
}
if(top===3){front=snugRing(gold,'#956729',4);deco+=p(`M${160-nx-3} ${ny+8} L160 ${ny+36} L${160+nx+3} ${ny+8}`,'none',gold,4)+star(160,ny+41,10,gold,'#96682a')+belt}
if(top===4){front=snugRing(fur,'#d3c5a7',4);for(let y of [ny+25,hem-11])deco+=p(`M${160-belly-5} ${y} q8 -7 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0`,'none','#fff1d8',3.3);deco+=c(160,ny+43,5,'#d94c55','#9e3436')+c(160,ny+59,5,'#77c485','#3b8150')}
if(top===6){deco+=p(`M${160-nx} ${ny+3} L${160-belly*.64} ${hem} H${160+belly*.64} L${160+nx} ${ny+3}Z`,shade(co,24),gold,1.6)+star(160,ny+35,12,gold)+belt;front=snugPoint(fur,'#ac9b84')}
if(pjTop){const pipe='#abbbc2';deco=hemShadow+p(`M${160-hip-5} ${hem-8} Q160 ${hem+1} ${160+hip+5} ${hem-8} L${160+hip+5} ${hem+7} Q160 ${hem+12} ${160-hip-5} ${hem+7}Z`,g('pile'),'#c7bcb0',.8)+p(`M160 ${ny+14} V${hem-4}`,'none',pipe,1.7);for(let j=0;j<4;j++)deco+=c(160,ny+35+j*14,2.4,'#f9f6ef','#a5b4be',.8);const px=160+belly*.35,py=ny+34;deco+=p(`M${px-10} ${py} h20 v14 q-10 5 -20 0Z`,shade(co,4),pipe,.9)+p(`M${px-10} ${py+2} h20`,'none',pipe,1.5);front=p(`M${160-nx} ${ny} L${160-nx-9} ${ny+10} L${160-8} ${ny+25} L160 ${ny+14} L${160+8} ${ny+25} L${160+nx+9} ${ny+10} L${160+nx} ${ny} Q160 ${neckBase} ${160-nx} ${ny}Z`,g('pile'),pipe,1.2)+p(`M${160-nx-7} ${ny+10} L${160-8} ${ny+23} M${160+nx+7} ${ny+10} L${160+8} ${ny+23}`,'none','#f9faf6',1.1); }else if(top===7){deco+=p(`M160 ${neckBase+7} V${hem}`,'none',cl,2.2)+p(`M${160-belly*.6} ${waist-20} Q160 ${waist-9} ${160+belly*.6} ${waist-20} L${160+belly*.5} ${waist} H${160-belly*.5}Z`,shade(co,-22),cl,1.4);front=p(`M${160-nx} ${ny} Q160 ${neckBase+1} ${160+nx} ${ny} L${160-nx-4+nx*2+8} ${ny+9} Q160 ${neckBase+19} ${160-nx-4} ${ny+9}Z`,coat,cl,1.5)+p(`M${160-nx*.55} ${neckBase+7} v22 M${160+nx*.55} ${neckBase+7} v22`,'none','#f5e9ca',1.8)+c(160-nx*.55,neckBase+29,2,gold)+c(160+nx*.55,neckBase+29,2,gold)}
if(top===8){front=snugRing(shade(co,-35),cl,4);deco+=star(160,ny+39,17,gold)}
if(top===9){front=snugPoint(fur,'#b4a69b');deco+=p(`M160 ${ny+20} V${hem-5}`,'none',cl,1.4)+p(`M${160-belly-5} ${hem-9} Q160 ${hem+3} ${160+belly+5} ${hem-9}`,'none',fur,5);for(let i=0;i<3;i++)deco+=c(160,ny+32+i*13,3.4,gold,'#9e7032',.8)}
if(top===10){front=snugPoint(shade(co,-25),cl);deco+=p(`M160 ${ny+12} V${waist-4} M${160-chest+8} ${shoulderY+24} l16 3 M${160+chest-8} ${shoulderY+24} l-16 3`,'none',cl,2.3)}
if(top===12){front=snugRing(fur,'#b4b8b3',8);deco+=p(`M${160-belly-5} ${ny+32} Q160 ${ny+53} ${160+belly+5} ${ny+26} L${160+belly+5} ${ny+43} Q160 ${ny+70} ${160-belly-5} ${ny+49}Z`,'#8de3cc','none',1,.85)+p(`M160 ${ny+10} V${hem}`,'none',cl,3)+p(`M${160-belly+5} ${waist-14} l17 -5 M${160+belly-5} ${waist-14} l-17 -5`,'none','#edf8ee',3)+star(160+belly*.45,ny+22,7,'#f8ffff');}
if(top===11){front=snugRing(shade(co,-38),cl,5);deco+=p(`M160 ${neckBase+5} V${hem}`,'none',cl,2)+p(`M${160-nx} ${ny+6} L160 ${ny+34} L${160+nx} ${ny+6}`,'none',shade(co,-55),4);for(let i=0;i<3;i++)deco+=c(160,ny+38+i*13,4,gold);for(let j=0;j<5;j++)deco+=p(`M${160-belly+7+j*5} ${hem-11} v12 M${160+belly-7-j*5} ${hem-11} v12`,'none',shade(co,-36),1.3)}



if(top>=13&&top<=32){
 const kind=top-13,L=160-belly-9,R=160+belly+9,Y=ny+20,H=hem-4;
 const line=(d,col=shade(co,-46),w=1.5)=>p(d,'none',col,w);
 const stitch=(d)=>'<path d="'+d+'" fill="none" stroke="'+shade(co,70)+'" stroke-width="1" stroke-dasharray="2 3" opacity=".8"/>';
 const hemD='M'+L+' '+(H-8)+' Q160 '+(H+3)+' '+R+' '+(H-8);
 front=snugRing(shade(co,-31),cl,8);deco+=line(hemD,shade(co,-38),6)+stitch(hemD);
 const motif=(key,x,y,k)=>'<g transform="translate('+x+' '+y+') scale('+k+')">'+premiumMerchSVG(key)+'</g>';
 const rows=(style)=>{let a='';for(let y=Y+5;y<H-10;y+=13){a+=line('M'+L+' '+y+' H'+R,shade(co,-38),1.5);if(style==='quilt')for(let x=L-10;x<R+10;x+=16)a+=line('M'+x+' '+y+' l8 6 -8 7',shade(co,45),1.2);else if(style==='stripe')a+=line('M'+L+' '+(y+5)+' H'+R,'#f5ecd7',4);}return a;};
 const knit=()=>{let a='';for(let x=L+8;x<R;x+=12)for(let y=Y;y<H-8;y+=12)a+=line('M'+x+' '+y+' q-6 3 0 6 q6 3 0 6 M'+(x+3)+' '+y+' q6 3 0 6 q-6 3 0 6',shade(co,47),1.6);return a;};
 const zipper=()=>line('M160 '+(ny+8)+' V'+H,shade(co,-65),4)+line('M160 '+(ny+8)+' V'+H,'#e6ddc7',1.7)+rect(157,Y+2,6,9,2,gold,cl,1);
 const pocket=(x,y)=>rect(x,y,20,16,4,shade(co,-17),cl,1.1)+stitch('M'+(x+2)+' '+(y+3)+' H'+(x+18)+' V'+(y+13)+' H'+(x+2)+'Z');
 const pocketY=waist-13;
 if([1,4,5,10,12,18].includes(kind)){deco+=rows(kind===1||kind===5||kind===18?'quilt':'stripe')+zipper()+pocket(L+10,pocketY)+pocket(R-30,pocketY);front=snugRing(fur,'#b3a89d',9);if(kind===4||kind===10)deco+=motif('burst',R-25,Y+16,.32);if(kind===12)deco+=motif('crystal',R-25,Y+15,.43);}
 else if(kind===2||kind===14){const d='M'+(160-belly*.65)+' '+Y+' H'+(160+belly*.65)+' L'+(R-7)+' '+H+' H'+(L+7)+'Z';deco+=p(d,kind===2?'#c6945c':shade(co,28),cl,1.4)+stitch(d)+line('M'+(160-nx)+' '+ny+' L'+(160-belly*.65)+' '+Y+' M'+(160+nx)+' '+ny+' L'+(160+belly*.65)+' '+Y,shade(co,55),6)+pocket(150,pocketY)+motif(kind===2?'cookie':'train',160,Y+25,.65);}
 else if(kind===3||kind===16){deco+=knit();front=snugRing(shade(co,-28),cl,10);if(kind===16)deco+=motif('nutcracker',160,Y+30,.62);}
 else if(kind===7||kind===9||kind===13||kind===17){deco+=zipper()+pocket(L+10,pocketY)+pocket(R-30,pocketY);front=snugPoint(shade(co,32),cl);if(kind===7){deco+=line('M'+L+' '+(Y+12)+' H'+R,gold,4)+line('M'+L+' '+(Y+24)+' H'+R,gold,2);}if(kind===9)deco+=motif('holly',R-27,Y+14,.38);if(kind===13)for(let x=L;x<R;x+=13)deco+=line('M'+x+' '+Y+' V'+H,'#e6cba1',2);if(kind===17)for(let j=0;j<3;j++)deco+=rect(151,Y+12+j*15,18,4,2,gold,cl,.6);}
 else{const motifs=['crystal','crystal','cookie','crystal','medal','crystal','reindeer','crown','pudding','holly','crystal','candy','crystal','holly','train','snowman','nutcracker','burst','gem','bauble'];deco+=motif(motifs[kind],160,Y+26,.85);if(kind===0||kind===6||kind===11||kind===19){for(const y of [Y+3,H-13]){deco+=line('M'+L+' '+y+' H'+R,'#f6edd9',2);for(let x=L+5;x<R;x+=13)deco+=p('M'+x+' '+(y-5)+'l5 5 -5 5 -5 -5Z','#f1d18b',shade(co,-34),.7);}}if(kind===19)for(let j=0;j<8;j++){let x=L+8+j*(R-L-16)/7;deco+=c(x,Y+5+Math.sin(j)*6,3,['#f6cf68','#ed7a8c','#93dce9','#7fcea0'][j%4],cl,.7);}}
}

const dress=coordinated&&[1,4,5].includes(s.fullOutfit), separateSkirt=!coordinated&&[6,9,18,19,24,29].includes(bottom);
if(dress||separateSkirt){
 const sy=dress?waist-18:hem-5, end=dress?(s.fullOutfit===5?ankle-4:s.fullOutfit===4?knee-6:knee+9):(bottom===9?knee+15:bottom===18?knee+1:bottom===19?knee+17:bottom===24?knee+2:bottom===29?knee+22:knee-5), flare=hip+(dress?(s.fullOutfit===5?28:21):bottom===9?23:[19,29].includes(bottom)?30:bottom===24?22:15), sw=belly-2;
 const sd=`M${160-sw} ${sy} Q${160-hip} ${sy+20} ${160-flare} ${end} Q160 ${end+18} ${160+flare} ${end} Q${160+hip} ${sy+20} ${160+sw} ${sy} Q160 ${sy+8} ${160-sw} ${sy}Z`;
 const scol=dress?co:legCol;let pleats=p(`M${160-flare-2} ${end-5} Q160 ${end+12} ${160+flare+2} ${end-5}`,'none',dress?gold:shade(scol,-45),dress?5:3);
 for(let j=-2;j<=2;j++)pleats+=p(`M${160+j*sw*.34} ${sy+7} Q${160+j*flare*.38} ${sy+27} ${160+j*flare*.42} ${end+4}`,'none',shade(scol,j%2?39:-35),2,.55);
 if(bottom===18&&!coordinated){let d='';for(let xx=160-flare-6;xx<160+flare+8;xx+=15)d+=p(`M${160+(xx-160)*.55} ${sy} L${xx} ${end+15}`,'none','#273f38',7,.75)+p(`M${160+(xx+4-160)*.55} ${sy} L${xx+4} ${end+15}`,'none','#f1ca82',1.2);for(let y=sy+13;y<end+15;y+=15)d+=p(`M${160-flare-10} ${y} Q160 ${y+10} ${160+flare+10} ${y}`,'none','#233e38',7,.72)+p(`M${160-flare-10} ${y+3} Q160 ${y+13} ${160+flare+10} ${y+3}`,'none','#f1ca82',1.1);pleats=d+pleats;}
 if(bottom===19&&!coordinated){let d='';for(let j=0;j<3;j++){let y=sy+15+j*(end-sy-11)/3;d+=p(`M${160-flare-8} ${y} Q160 ${y+13} ${160+flare+8} ${y}`,'none',shade(scol,-48),4,.85)+p(`M${160-flare-8} ${y-2} Q160 ${y+11} ${160+flare+8} ${y-2}`,'none','#e7c57b',1.1,.85);}for(let j=0;j<15;j++){let xx=160+((j*31)%100)-50,yy=sy+12+((j*17)%Math.max(16,end-sy-11));d+=star(xx,yy,j%3===0?3:1.8,'#fff0c3',shade(scol,-30));}pleats+=d;}
 if([24,29].includes(bottom)&&!coordinated)pleats=fantasyBottom(bottom,160,sy,flare*2.1,end-sy+10,'skirt')+pleats;
 skirt=p(sd,dress?coat:leg,cl,1.8)+clip('skirt',sd,pleats)+p(`M${160-sw} ${sy} Q160 ${sy+9} ${160+sw} ${sy} L${160+sw+1} ${sy+8} Q160 ${sy+17} ${160-sw-1} ${sy+8}Z`,dress?gold:shade(scol,-30),cl,1.3);
}
if(coordinated&&s.fullOutfit===2){const bib=`M${160-chest*.58} ${shoulderY+18} H${160+chest*.58} L${160+belly*.8} ${hem} Q160 ${hem+5} ${160-belly*.8} ${hem}Z`;front+=p(`M${160-shoulder+8} ${shoulderY+1} L${160-chest*.45} ${shoulderY+31} M${160+shoulder-8} ${shoulderY+1} L${160+chest*.45} ${shoulderY+31}`,'none',coat,9)+p(bib,coat,cl,1.7)+c(160-chest*.46,shoulderY+25,4,gold)+c(160+chest*.46,shoulderY+25,4,gold)+p(`M144 ${shoulderY+43} H176 V${shoulderY+62} Q160 ${shoulderY+71} 144 ${shoulderY+62}Z`,shade(co,-12),cl,1.4)}
if(coordinated&&s.fullOutfit===3)front+=p(`M160 ${collarY+11} V${hem}`,'none',gold,2.5)+p(`M${160-chest+4} ${shoulderY+33} L140 ${shoulderY+48} M${160+chest-4} ${shoulderY+33} L180 ${shoulderY+48}`,'none',shade(co,65),4);
let robeBody='',robeProductBack='';
if(robeOn){
 const rh=knee+5,ro=hip+14,ri=160-nx,ry=ny-1,inner=160-10;
 const panelD=`M${ri} ${ry} Q${160-shoulder*.7} ${shoulderY-9} ${160-shoulder-2} ${shoulderY+1} Q${160-chest-5} ${shoulderY+31} ${160-belly-5} ${waist} Q${160-ro} ${rh-18} ${160-ro} ${rh} Q${160-ro*.65} ${rh+8} ${inner-7} ${rh+5} L${inner+4} ${waist-6} L${ri} ${ry}Z`;
 const lapelD=`M${ri} ${ry} L${ri-11} ${ny+4} Q${ri-9} ${ny+24} ${inner+4} ${waist-6} L${inner+5} ${ny+29} Q${ri-2} ${ny+12} ${ri} ${ry}Z`;
 const pocketX=160-belly*.7,pocketY=waist+18;
 const panel=p(panelD,robeFill,robeLine,1.3)+clip('robe-panel',panelD,p(`M${160-ro-4} ${rh-8} Q${160-ro*.6} ${rh+3} ${inner-3} ${rh-2} L${inner-3} ${rh+10} H${160-ro-4}Z`,robeTrim,robeLine,.75)+p(`M${pocketX-12} ${pocketY} H${pocketX+9} L${pocketX+11} ${pocketY+20} Q${pocketX} ${pocketY+29} ${pocketX-12} ${pocketY+20}Z`,shade(robeColour,-5),robeLine,1)+p(`M${pocketX-12} ${pocketY+2} H${pocketX+9}`,'none',robeTrim,3))+p(lapelD,robeTrim,robeLine,1.15);
 // Open front and loose sash ends keep the clothing underneath visible.
 // A single fabric belt passes through side loops and ties at centre front.
 const beltL=160-belly-5,beltR=160+belly+5,beltY=waist-5;
 const sash=p(`M${beltL} ${beltY} Q160 ${beltY+5} ${beltR} ${beltY} L${beltR} ${beltY+10} Q160 ${beltY+15} ${beltL} ${beltY+10}Z`,robeTrim,robeLine,.9)+p(`M${beltL+3} ${beltY+2} Q160 ${beltY+7} ${beltR-3} ${beltY+2}`,'none',shade(robeColour,60),1,.8);
 const loop=rect(beltL+8,beltY-3,6,16,2,robeFill,robeLine,.75);
 const tails=p(`M157 ${beltY+9} Q153 ${beltY+21} 146 ${beltY+37} L136 ${beltY+32} Q146 ${beltY+18} 151 ${beltY+6}Z`,robeTrim,robeLine,.9)+p(`M164 ${beltY+8} Q169 ${beltY+18} 176 ${beltY+31} L186 ${beltY+27} Q174 ${beltY+13} 169 ${beltY+5}Z`,robeTrim,robeLine,.9);
 const knot=p(`M160 ${beltY+4} Q149 ${beltY-4} 147 ${beltY+4} Q146 ${beltY+11} 158 ${beltY+10} Q173 ${beltY+13} 174 ${beltY+4} Q172 ${beltY-3} 160 ${beltY+4}Z`,robeTrim,robeLine,1)+rect(156,beltY+2,9,10,3,shade(robeColour,17),robeLine,.8);
 robeBody='<g data-part="dressing-gown">'+panel+mirror(panel)+sash+loop+mirror(loop)+tails+knot+'</g>';
 robeProductBack=p(`M${ri} ${ry} Q160 ${ny+7} ${320-ri} ${ry} L${160+shoulder} ${shoulderY+1} Q${160+ro} ${rh-15} ${160+ro} ${rh} Q160 ${rh+11} ${160-ro} ${rh} Q${160-ro} ${rh-15} ${160-shoulder} ${shoulderY+1}Z`,shade(robeColour,-18),robeLine,1.2);
}
if(champRank){
 const cy=ny+1,eh=hem-4,clx=160-nx-1,edge=160-belly-3,split=153,px=160+Math.max(18,chest*.53),py=shoulderY+26;
 const panelD=`M${clx} ${cy} Q${160-shoulder*.73} ${shoulderY-8} ${160-shoulder-2} ${shoulderY+2} Q${160-chest-4} ${shoulderY+30} ${edge} ${waist-6} Q${edge-3} ${eh-3} ${edge+3} ${eh} Q${160-belly*.56} ${eh+5} ${split} ${eh+1} L${split} ${ny+24}Z`;
 const rib=`M${edge-3} ${eh-15} Q${160-belly*.46} ${eh-8} ${split+1} ${eh-12} V${eh+6} H${edge-3}Z`;
 const collar=`M${clx} ${cy} Q${clx-6} ${cy-7} ${clx-13} ${cy+2} Q${clx-10} ${cy+12} ${split} ${ny+26} L${split} ${ny+15} Q${clx+2} ${ny+9} ${clx} ${cy}Z`;
 const topSeam=`M${160-shoulder+2} ${shoulderY+3} Q${160-shoulder*.55} ${shoulderY+6} ${clx-5} ${cy+7}`;
 const underarm=`M${160-shoulder+3} ${shoulderY+8} Q${160-chest+11} ${shoulderY+25} ${edge+8} ${waist-9}`;
 const pocketD=`M${edge+8} ${waist-18} Q${edge+17} ${waist-21} ${edge+26} ${waist-28} L${edge+29} ${waist-23} Q${edge+20} ${waist-15} ${edge+10} ${waist-12}Z`;
 const zipD=`M${split-4} ${ny+23} L${split-4} ${eh-1}`;
 let teeth='';for(let y=ny+24;y<eh-2;y+=3)teeth+=p(`M${split-5.1} ${y} h2.5`,'none','#eadcba',.8,.82);
 const collarArt=p(collar,champKnit,champShade,.95)+clip('champ-collar-rib',collar,p(collar,champRib)+p(`M${clx-8} ${cy+2} Q${clx-5} ${ny+13} ${split} ${ny+22}`,'none',shade(champColour,32),1.5));
 const side=p(panelD,champFill,champShade,1.55)+clip('champ-panel',panelD,p(panelD,champWeave)+p(topSeam,'none',shade(champColour,-35),4,.48)+p(topSeam,'none',shade(champColour,64),1.7,.85)+p(underarm,'none',shade(champColour,-37),2.6,.6)+p(underarm,'none',shade(champColour,48),.8,.9)+p(`M${edge+11} ${waist-5} q12 3 19 1`,'none',shade(champColour,-40),2,.56)+p(rib,champKnit,champShade,.85)+p(rib,champRib)+p(`M${edge+1} ${eh-11} Q${160-belly*.45} ${eh-4} ${split} ${eh-8} M${edge+1} ${eh-6} Q${160-belly*.45} ${eh+1} ${split} ${eh-3}`,'none',shade(champColour,32),1.3)+p(pocketD,shade(champColour,-44),champShade,.85)+p(`M${edge+10} ${waist-18} Q${edge+19} ${waist-22} ${edge+27} ${waist-27}`,'none',shade(champColour,53),2.1)+p(zipD,'none','#39413a',4)+teeth)+collarArt;
 const digits=['','M-3 -5 L1 -8 V8 M-4 8 H6','M-5 -5 Q-5 -10 1 -9 Q7 -8 5 -3 L-5 8 H6','M-5 -7 H1 Q8 -7 5 -1 Q9 5 3 8 H-5'];
 const badge=`M${px-10} ${py-11} Q${px} ${py-13} ${px+10} ${py-11} V${py+9} Q${px} ${py+15} ${px-10} ${py+9}Z`;
 const patch=p(badge,champKnit,champShade,1.3)+p(badge,'none',shade(champColour,60),.9)+`<path d="M${px-8} ${py-9} Q${px} ${py-11} ${px+8} ${py-9} V${py+8} Q${px} ${py+12} ${px-8} ${py+8}Z" stroke="#f0d9a5" fill="none" stroke-width=".65" stroke-dasharray="1.7 1.4"/>`+'<g transform="translate('+px+' '+py+')" data-champion-rank="'+champRank+'">'+p(digits[champRank],'none','#fff3d1',2.8)+'</g>';
 const zipPull=rect(split-5,ny+23,4.4,9,1.2,'#e7d8ad','#484139',.7)+rect(split-4,ny+25,2.4,3,0,'#70624b');
 robeBody='<g data-part="champion-jacket" data-rank="'+champRank+'">'+side+mirror(side)+zipPull+patch+'</g>';
 robeProductBack=p(`M${clx} ${cy} Q160 ${ny+7} ${320-clx} ${cy} L${160+shoulder} ${shoulderY+1} L${160+belly} ${eh} Q160 ${eh+4} ${160-belly} ${eh} L${160-shoulder} ${shoulderY+1}Z`,champFill,champShade,1.1);
}
if(ceremonyRank)arms='<g class="elf-ceremony-arrival">'+arms+'</g>';
const body=withHitSnow(underlyingTorso,'body')+((pjLeg||s.boots===8)&&!preview?withHitSnow(shoes,'body')+withHitSnow(legs,'body'):(preview?legs:withHitSnow(legs,'body'))+(preview?shoes:withHitSnow(shoes,'body')))+arms+withHitSnow(neckline+p(torsoD,coat,cl,pjTop?1.05:2)+clip('torso',torsoD,deco)+front+skirt+robeBody,'body')+runFrontArms;

const es=[.66,1,1.24,1.49][s.ear], earRoot=160-temple+4, tip=earRoot-39*es, earY=151-19*es;
const earD=`M${earRoot+5} 148 Q${earRoot-12*es} ${earY+7} ${tip} ${earY-12} Q${tip+4*es} ${earY+32*es} ${earRoot+3} 181Z`;
const earL=p(earD,skin,sl,1.8)+clip('ear',earD,p(`M${earRoot-1} 157 Q${earRoot-13*es} ${earY+12} ${tip+7*es} ${earY-2} Q${tip+13*es} ${earY+24*es} ${earRoot-1} 173Z`,shade(sk,-23))+p(`M${earRoot-3} 160 Q${earRoot-12*es} ${earY+16} ${tip+11*es} ${earY+5}`,'none',shade(sk,36),1.5,.7));
const ears=earL+mirror(earL);
const L=160-temple-4,R=160+temple+4;
let back='',hd='';
const H=(d)=>p(d,hair,hl,1.8);
const fringe=[
`M${L} 137 Q${L-5} 98 ${L+16} 84 Q160 59 ${R-14} 82 Q${R+5} 96 ${R} 138 Q${R-10} 127 ${R-18} 108 Q173 128 137 103 Q121 126 ${L} 137Z`,
`M${L} 137 Q${L-12} 116 ${L+3} 105 Q${L-6} 88 ${L+15} 82 Q${L+19} 65 139 76 Q153 58 169 75 Q191 63 202 81 Q${R+4} 79 ${R-2} 102 Q${R+13} 115 ${R} 139 Q${R-10} 126 ${R-17} 111 Q184 126 170 110 Q151 125 138 108 Q119 125 111 113Z`,
`M${L} 139 Q${L-4} 99 125 88 Q130 70 150 73 Q171 39 194 57 Q211 72 192 88 Q${R+9} 86 ${R} 139 Q202 113 188 103 Q164 127 128 109Z`,
`M${L} 145 Q${L-6} 102 117 86 Q160 59 205 86 Q${R+8} 101 ${R} 145 L${R-13} 118 Q181 130 160 102 Q138 130 ${L+13} 118Z`,
`M${L} 139 Q${L-7} 90 125 80 Q160 62 195 80 Q${R+7} 90 ${R} 139 Q190 124 160 96 Q130 124 ${L} 139Z`,
`M${L} 140 L${L-7} 110 ${L+8} 105 ${L+4} 79 131 87 143 64 160 81 183 60 187 85 209 75 208 98 ${R+6} 106 ${R} 139 198 113 178 120 160 105 139 120 119 110Z`,
`M${L} 145 Q${L-9} 99 120 84 Q145 66 160 88 Q175 66 200 84 Q${R+9} 99 ${R} 145 Q201 117 160 103 Q119 117 ${L} 145Z`,
`M${L+1} 129 Q${L-3} 78 160 78 Q${R+3} 78 ${R-1} 129 Q188 105 160 105 Q132 105 ${L+1} 129Z`,
`M${L} 140 Q${L-4} 80 160 80 Q${R+4} 80 ${R} 140 Q201 111 191 107 Q160 127 129 107Z`,''];

fringe.push(
 `M${L} 132 Q${L-6} 100 ${L+15} 85 Q153 65 189 78 Q${R+7} 85 ${R} 132 Q191 111 182 104 Q154 122 133 101 Q121 120 ${L} 132Z`,
 `M${L} 138 Q${L-7} 88 160 75 Q${R+7} 88 ${R} 138 L${R-10} 122 Q183 126 174 119 Q160 125 148 119 Q134 127 119 121Z`,
 `M${L} 137 Q${L-5} 97 122 84 Q153 67 184 78 Q${R+3} 82 ${R} 137 Q196 114 183 104 Q142 125 125 105 Q117 128 ${L} 137Z`,
 `M${L} 140 Q${L-10} 95 124 79 Q145 66 160 84 Q175 66 196 79 Q${R+10} 95 ${R} 140 Q195 119 160 94 Q125 119 ${L} 140Z`,
 `M${L} 136 Q${L-7} 85 160 77 Q${R+7} 85 ${R} 136 Q199 109 160 104 Q121 109 ${L} 136Z`,
 `M${L} 136 Q${L-4} 91 126 82 Q149 72 160 89 Q171 72 194 82 Q${R+4} 91 ${R} 136 Q193 108 160 97 Q127 108 ${L} 136Z`,
 `M${L} 142 Q${L-5} 91 126 80 Q150 68 160 87 Q170 68 194 80 Q${R+5} 91 ${R} 142 Q198 113 160 100 Q122 113 ${L} 142Z`,
 `M${L-7} 139 Q${L-18} 123 ${L-5} 111 Q${L-18} 94 ${L+5} 85 Q${L-4} 65 129 68 Q140 47 160 64 Q180 47 191 68 Q${R+4} 65 ${R-5} 85 Q${R+18} 94 ${R+5} 111 Q${R+18} 123 ${R+7} 139 Q196 127 181 110 Q160 126 139 110 Q124 127 ${L-7} 139Z`,
 `M${L+1} 129 L${L+2} 100 Q124 79 144 75 Q179 46 197 62 Q212 73 194 86 Q${R-3} 94 ${R-1} 129 L${R-10} 112 Q175 127 132 105Z`,
 `M${L} 138 Q${L-3} 82 160 79 Q${R+3} 82 ${R} 138 Q200 118 160 102 Q120 118 ${L} 138Z`,
 `M${L} 140 Q${L-6} 92 126 82 Q155 64 191 82 Q${R+3} 95 ${R} 139 Q199 116 186 108 Q151 126 124 106Z`,
 `M${L} 143 Q${L-13} 126 ${L-1} 112 Q${L-11} 90 ${L+11} 88 Q${L+8} 68 137 77 Q151 60 169 76 Q188 63 199 82 Q${R+9} 82 ${R-2} 108 Q${R+11} 124 ${R} 143 Q191 127 179 113 Q160 126 141 113 Q123 128 ${L} 143Z`,
 `M${L+11} 119 Q${L+11} 90 141 85 L138 63 L155 73 L160 43 L175 68 L192 55 L189 81 Q${R-11} 92 ${R-11} 119 Q160 104 ${L+11} 119Z`,
 `M${L} 132 Q${L-7} 100 ${L+6} 94 Q123 68 144 80 Q163 57 180 77 Q203 70 ${R+1} 99 Q${R+8} 115 ${R} 132 Q196 116 180 104 Q162 120 141 108 Q125 121 ${L} 132Z`
);
const braid=(x, y, n)=>{let art='';for(let i=0;i<n;i++){let yy=y+i*10;art+=e(x+(i%2?3:-3),yy,9-i*.55,9,hair,hl,1.25)+p('M'+(x-5)+' '+(yy-3)+' q5 -4 9 0','none',shade(hc,43),1.2,.6)}return art+rect(x-5,y+n*10-8,10,5,2,gold)+p('M'+(x-5)+' '+(y+n*10-3)+' q-4 12 5 16 q8 -4 5 -16Z',hair,hl,1.2)};
const longD=(bottom,wave)=>`M${L-1} 115 Q${L-12} 65 160 66 Q${R+12} 65 ${R+1} 115 Q${R+13} 161 ${R+6} 200 Q${R+wave} ${bottom-11} ${R-3} ${bottom} Q184 ${bottom+7} 160 ${bottom-5} Q136 ${bottom+7} ${L+3} ${bottom} Q${L-wave} ${bottom-11} ${L-6} 200 Q${L-13} 161 ${L-1} 115Z`;

if([3,6,16,21].includes(s.hair)){let bottom=s.hair===3?chin+3:s.hair===21?chin+9:s.hair===16?chin+49:chin+36;let d=longD(bottom,s.hair===16?7:22);back=H(d);let streak='';for(let i=0;i<4;i++){let x=L-4+i*7;streak+=p(`M${x} 102 Q${x-11} 167 ${x+3} ${bottom-8}`,'none',shade(hc,42),2,.55)+p(`M${320-x} 102 Q${331-x} 167 ${317-x} ${bottom-8}`,'none',shade(hc,42),2,.55)}back+=clip('backHair',d,streak)}
if(s.hair===14){let d=`M190 80 Q244 61 253 105 Q265 142 247 181 Q237 211 215 210 Q230 177 224 148 Q217 116 192 113Z`;back=H(d)+clip('pony',d,p('M218 85 Q257 106 239 185','none',shade(hc,50),3,.7))+c(214,94,6,gold)}
if(s.hair===15)back=braid(L-10,157,7)+braid(R+10,157,7);
if(s.hair===19)back=e(160,188,45,36,hair,hl,1.6);
if(s.hair===20)back=braid(R+7,151,9);

if(s.hair===4){const pony=H(`M${L+5} 112 Q${L-20} 104 ${L-32} 134 Q${L-45} 173 ${L-21} 196 Q${L+5} 205 ${L+10} 161Z`)+c(L-12,123,6,gold);back=pony+mirror(pony)}
if(s.hair===8)back=c(160,69,25,hair,hl,1.8)+p('M143 61 Q160 46 178 64','none',shade(hc,47),2.1,.65);
if(fringe[s.hair]){hd=H(fringe[s.hair]);let strands='';for(let i=0;i<7;i++){let x=L-2+i*(R-L+5)/6;strands+=p(`M${x-12} 139 Q${x+1} 111 ${x+13} 77`,'none',shade(hc,55),2.4,.48)+p(`M${x-7} 137 Q${x+6} 112 ${x+17} 85`,'none',hl,1.1,.42)}hd+=clip('fringe',fringe[s.hair],strands)}

if(s.hat!==8){
 const lowerHair=`M0 143 L${L-8} 125 Q${L-3} 112 ${L+2} 101 Q160 85 ${R-2} 101 Q${R+3} 112 ${R+8} 125 L320 143 V530 H0 Z`;
 back=clip('hatBackHair',lowerHair,back);
 hd=clip('hatFrontHair',lowerHair,hd);
}
let facial='';
for(let side of [-1,1]){
let x=160+side*eyeGap, y=eyeY;
let open=s.eyes===4||(s.eyes===3&&side===1)?0:[10,6,13,10,0,8][s.eyes];

const expr=s.mouth;
let by=y-19, outer=by,inner=by,arch=6;
if([3,8,17].includes(expr)){outer-=5;inner-=5;arch=8}
if([10,13].includes(expr)){inner-=5;outer+=3;arch=3}
if([11,12].includes(expr)||s.eyes===5){inner+=5;outer-=3;arch=1}
if([4,14,18].includes(expr)&&side===-1){outer-=6;inner-=3;arch=6}
if(expr===15){outer+=3;inner+=2;arch=2}
if(expr===16){outer-=1;inner-=2;arch=4}
const yL=side===-1?outer:inner,yR=side===-1?inner:outer;
let browD=`M${x-10} ${yL} Q${x} ${(yL+yR)/2-arch} ${x+10} ${yR}`;
facial+=p(browD,'none',hl,curved?2.3:3.1);
if(!open){facial+=p(`M${x-10} ${y} Q${x} ${y-8} ${x+10} ${y}`,'none','#49313b',2.8);if(s.lashes)facial+=p(`M${x+side*9} ${y-1} l${side*5} -5`,'none','#49313b',2);continue}
const eyeStart=facial.length;
let eyeD=`M${x-12} ${y} Q${x} ${y-open*1.65} ${x+12} ${y} Q${x} ${y+open*1.45} ${x-12} ${y}Z`;
facial+=e(x,y+1,13,open*.9+2,shade(sk,-18))+p(eyeD,'#fffaf1')+clip('eye'+side,eyeD,e(x+1,y+.4,6.8,8,shade(ic,-35))+e(x+1,y+.7,5.7,6.8,ic)+e(x+1,y,3.3,5,'#252733')+c(x+3,y-3,2.1,'#fff')+c(x-1,y+3,1,'#fff'))+p(`M${x-12} ${y} Q${x} ${y-open*1.65} ${x+12} ${y}`,'none','#49313b',s.lashes?2.7:2.1);if(s.lashes)for(let k=0;k<(s.lashes===2?3:2);k++)facial+=p(`M${x+side*(10-k*3)} ${y-2-k*3} q${side*3} -1 ${side*(5-k)} -${5+k}`,'none','#49313b',1.7);
if(preview)facial=facial.slice(0,eyeStart)+motionLayer('elf-eyelid',x,y,facial.slice(eyeStart));
}
const m=mouthY, nose=p(`M157 ${noseY-9} Q151 ${noseY+1} 155 ${noseY+4} Q160 ${noseY+8} 166 ${noseY+3}`,'none',shade(sk,-49),1.8)+e(158,noseY-1,4,2,shade(sk,32));

let mouth='';
const expression=s.mouth;
const lipColor=['#873d43','#b86a75','#9d334e','#c87d92'][s.lips];
const outlineLip=s.lips?lipColor:'#873d43';
const lipWeight=s.lips?3.0:2.5;
const closed=d=>p(d,'none',outlineLip,lipWeight);
const openMouth=(d,inside)=>p(d,'#69313b')+clip('mouth',d,inside)+p(d,'none',outlineLip,s.lips?2:1.35);
const teeth=(half,top,bottom)=>p(`M${160-half} ${m+top} Q160 ${m+top+5} ${160+half} ${m+top} L${160+half-3} ${m+bottom} Q160 ${m+bottom+4} ${160-half+3} ${m+bottom}Z`,'#fffaf0');
const tongue=(x,y,rx,ry)=>e(x,y,rx,ry,'#e78389');
switch(expression){
case 0:mouth=closed(`M144 ${m} Q160 ${m+15} 176 ${m}`);break;
case 1:mouth=openMouth(`M140 ${m-4} Q160 ${m+2} 180 ${m-4} Q176 ${m+14} 160 ${m+16} Q144 ${m+14} 140 ${m-4}Z`,teeth(22,-6,5)+tongue(160,m+16,9,4));break;
case 2:mouth=openMouth(`M138 ${m-5} Q160 ${m+4} 182 ${m-5} C180 ${m+14} 173 ${m+23} 160 ${m+23} C147 ${m+23} 140 ${m+14} 138 ${m-5}Z`,teeth(24,-7,3)+tongue(160,m+19,12,5));break;
case 3:mouth=openMouth(`M160 ${m-5} C150 ${m-5} 150 ${m+16} 160 ${m+16} C170 ${m+16} 170 ${m-5} 160 ${m-5}Z`,tongue(160,m+13,5,3));break;
case 4:mouth=closed(`M145 ${m+4} Q167 ${m+8} 176 ${m-5}`);break;
case 5:mouth=closed(`M139 ${m-2} Q160 ${m+22} 181 ${m-2}`);break;
case 6:mouth=closed(`M149 ${m+5} Q160 ${m-3} 171 ${m+5}`);break;
case 7:mouth=closed(`M149 ${m+4} Q160 ${m+3} 171 ${m+4}`);break;
case 8:mouth=openMouth(`M137 ${m-4} Q160 ${m+7} 183 ${m-4} Q182 ${m+20} 160 ${m+22} Q138 ${m+20} 137 ${m-4}Z`,teeth(24,-7,4)+tongue(160,m+19,11,5));break;
case 9:mouth=openMouth(`M141 ${m-1} Q160 ${m+9} 179 ${m-3} Q174 ${m+19} 157 ${m+17} Q145 ${m+14} 141 ${m-1}Z`,teeth(22,-6,2)+p(`M156 ${m+7} Q164 ${m+5} 170 ${m+10} L170 ${m+23} Q163 ${m+29} 157 ${m+23}Z`,'#e9848c'));break;
case 10:mouth=closed(`M144 ${m+9} Q160 ${m-6} 176 ${m+9}`);break;
case 11:mouth=closed(`M144 ${m+5} Q154 ${m+1} 165 ${m+3} L176 ${m+1}`);break;
case 12:mouth=openMouth(`M143 ${m+7} Q160 ${m-9} 177 ${m+7} L173 ${m+15} Q160 ${m+8} 147 ${m+15}Z`,p(`M140 ${m-4} H180 V${m+8} Q160 ${m+1} 140 ${m+8}Z`,'#fffaf0'));break;
case 13:mouth=closed(`M146 ${m+10} Q160 ${m-5} 174 ${m+10}`);break;
case 14:mouth=closed(`M146 ${m+5} Q152 ${m-2} 160 ${m+4} T174 ${m+1}`);break;
case 15:mouth=openMouth(`M160 ${m-3} Q147 ${m-3} 148 ${m+8} Q148 ${m+18} 160 ${m+18} Q172 ${m+18} 172 ${m+8} Q173 ${m-3} 160 ${m-3}Z`,tongue(160,m+15,7,3));break;
case 16:mouth=closed(`M145 ${m+1} Q158 ${m+13} 175 ${m-1}`);break;
case 17:mouth=openMouth(`M160 ${m-8} C145 ${m-8} 145 ${m+21} 160 ${m+21} C175 ${m+21} 175 ${m-8} 160 ${m-8}Z`,tongue(160,m+17,7,4));break;
case 18:mouth=closed(`M142 ${m+1} Q160 ${m+17} 179 ${m-4}`);break;
case 19:mouth=openMouth(`M160 ${m-1} Q151 ${m-1} 152 ${m+6} Q160 ${m+13} 168 ${m+6} Q169 ${m-1} 160 ${m-1}Z`,tongue(160,m+7,4,2));break;
}
const faceArt=p(headD,skin,sl,1.9)+clip('face',headD,e(160-cheek*.64,178,18,12,g('blush'))+e(160+cheek*.64,178,18,12,g('blush'))+p(`M${160-temple+8} 131 Q${160-temple+5} 114 ${160-temple+23} 104`,'none',shade(sk,55),2.1,.55)+ (b>0?p(`M${160-jaw*.8} ${chin-11} Q160 ${chin+1} ${160+jaw*.8} ${chin-11}`,'none',shade(sk,-24),1.3,.65):''));


let eyewear='',jewellery='',freckles='',facialHair='',glassArms='',rearArms='';
const armL=earRoot-2,armY=149;
const temples=(col,w)=>{let d=`M${160-eyeGap-13} ${eyeY-2} Q${160-temple+7} ${eyeY-8} ${armL-7} ${armY-6} Q${armL-12} ${armY-4} ${armL-11} ${armY+6}`;let left=p(d,'none',shade(col,-24),w+1)+p(d,'none',col,w);rearArms=left+mirror(left);glassArms=clip('templeFace',headD,left+mirror(left));};
if(s.eyewear===1){const col='#714a36';temples(col,2.5);eyewear=c(160-eyeGap,eyeY,15,'#fff8ed22',col,2.8)+c(160+eyeGap,eyeY,15,'#fff8ed22',col,2.8)+p(`M${175-eyeGap} ${eyeY} Q160 ${eyeY-6} ${145+eyeGap} ${eyeY}`,'none',col,2.6)+p(`M${160-eyeGap-10} ${eyeY-8} l6 -3 M${160+eyeGap-10} ${eyeY-8} l6 -3`,'none','#fff',1.4,.65)}
if(s.eyewear===2){temples('#ac783a',2.6);eyewear=star(160-eyeGap,eyeY,18,gold,'#95672c')+star(160+eyeGap,eyeY,18,gold,'#95672c')+p(`M${174-eyeGap} ${eyeY} H${146+eyeGap}`,'none','#ac783a',3)+star(160-eyeGap,eyeY,11,'#49516c')+star(160+eyeGap,eyeY,11,'#49516c')}
if(s.eyewear===3){temples('#43566c',5);let gd=`M${160-eyeGap-16} ${eyeY-13} Q160 ${eyeY-24} ${160+eyeGap+16} ${eyeY-13} L${160+eyeGap+15} ${eyeY+10} Q${160+eyeGap} ${eyeY+23} 160 ${eyeY+4} Q${160-eyeGap} ${eyeY+23} ${160-eyeGap-15} ${eyeY+10}Z`;eyewear=p(gd,'#68b8d2','#43566c',2.5)+clip('goggle',gd,p(`M110 ${eyeY-16} L180 ${eyeY-23} 139 ${eyeY+23} 122 ${eyeY+20}Z`,'#e2f7ff','none',1,.45))}
if(s.eyewear>=4&&s.eyewear<=5){let col=s.eyewear===4?'#3d414e':'#9d3d62';temples(col,2.5);for(let side of [-1,1]){let x=160+side*eyeGap;eyewear+=s.eyewear===4?rect(x-15,eyeY-11,30,23,4,'#fff8ed22',col,2.8):p(`M${x+side*16} ${eyeY-13} Q${x+side*18} ${eyeY+6} ${x+side*6} ${eyeY+12} Q${x-side*12} ${eyeY+13} ${x-side*14} ${eyeY-5} Q${x} ${eyeY-10} ${x+side*16} ${eyeY-13}Z`,'#fff8ed22',col,2.8)}eyewear+=p(`M${175-eyeGap} ${eyeY-3} Q160 ${eyeY-8} ${145+eyeGap} ${eyeY-3}`,'none',col,2.4)}

if(s.eyewear>=6){
 const k=s.eyewear,col=['#a87b3d','#382d30','#5c6775','#b33561','#343041','#315e78','#bd903c','#437a9b'][k-6],lens=k===9||k===10?'#404257':k===11?'#69bdd8':'#fff8ed22';
 if(k!==12)temples(col,k===11?4:2.5);
 const bridge=p('M'+(175-eyeGap)+' '+(eyeY-3)+' Q160 '+(eyeY-9)+' '+(145+eyeGap)+' '+(eyeY-3),'none',col,2.4);
 for(const side of [-1,1]){
  const x=160+side*eyeGap,y=eyeY;
  if(k===6)eyewear+=p('M'+(x-16)+' '+(y-10)+' Q'+x+' '+(y-15)+' '+(x+16)+' '+(y-10)+' Q'+(x+15)+' '+(y+18)+' '+x+' '+(y+15)+' Q'+(x-13)+' '+(y+12)+' '+(x-16)+' '+(y-10)+'Z','#b6d4c977',col,2.4);
  if(k===7)eyewear+=rect(x-15,y-11,30,24,6,lens,col,1.6)+p('M'+(x-15)+' '+(y-5)+' V'+(y-10)+' Q'+x+' '+(y-15)+' '+(x+15)+' '+(y-10)+' V'+(y-5),'none',col,4);
  if(k===8)eyewear+=rect(x-15,y-9,30,20,5,lens,col,1.2)+p('M'+(x-15)+' '+(y-3)+' V'+(y+6)+' Q'+x+' '+(y+15)+' '+(x+15)+' '+(y+6)+' V'+(y-3),'none',col,3);
  if(k===9)eyewear+=p('M'+x+' '+(y+15)+' C'+(x-30)+' '+(y-2)+' '+(x-12)+' '+(y-23)+' '+x+' '+(y-9)+' C'+(x+12)+' '+(y-23)+' '+(x+30)+' '+(y-2)+' '+x+' '+(y+15)+'Z',lens,col,3);
  if(k===10)eyewear+=c(x,y,16,lens,col,3)+p('M'+(x-9)+' '+(y-8)+' l10 -3','none','#bac4d2',1.8,.7);
  if(k===12&&side===1)eyewear+=c(x,y,16,lens,col,3)+c(x,y,13,'none','#ffdd96',1)+p('M'+(x+12)+' '+(y+10)+' Q'+(x+28)+' '+(y+40)+' '+(x+9)+' '+(y+59),'none',col,1.5);
  if(k===13){eyewear+=c(x,y,15,'#d9f5ff44',col,2.5);for(let j=0;j<6;j++){const a=j*Math.PI/3,xx=x+Math.cos(a)*17,yy=y+Math.sin(a)*17;eyewear+=p('M'+(x+Math.cos(a)*12)+' '+(y+Math.sin(a)*12)+' L'+xx+' '+yy,'none',col,3)+c(xx,yy,2,'#f4fcff',col,.8)}}
 }
 if(k===11)eyewear=p('M'+(160-eyeGap-18)+' '+(eyeY-11)+' Q160 '+(eyeY-19)+' '+(160+eyeGap+18)+' '+(eyeY-11)+' L'+(160+eyeGap+14)+' '+(eyeY+8)+' Q160 '+(eyeY+18)+' '+(160-eyeGap-14)+' '+(eyeY+8)+'Z',lens,col,3)+p('M122 '+(eyeY-7)+' Q160 '+(eyeY-15)+' 198 '+(eyeY-7),'none','#e2f7ff',2,.75);
 else if(k!==12)eyewear+=bridge;
}

if(s.freckles){let f='';for(let side of [-1,1])for(let j=0;j<(s.freckles===2?9:5);j++)f+=c(160+side*(cheek*.49+(j%5)*3),173+Math.floor(j/5)*5+(j%2)*3,1.3,shade(sk,-53));freckles=clip('freckles',headD,f)}
if(s.facialHair===1){const t=.64,u=1-t;const ax=u*u*u*(160-temple)+3*u*u*t*(160-cheek-4)+3*u*t*t*(160-cheek-2)+t*t*t*(160-cheek*.8);const ay=u*u*u*139+3*u*u*t*157+3*u*t*t*182+t*t*t*196;const ox=320-ax;const d=`M${ax} ${ay} Q${ax+6} ${m+6} ${160-jaw*.52} ${m+11} Q160 ${m+22} ${160+jaw*.52} ${m+11} Q${ox-6} ${m+6} ${ox} ${ay} C${ox+2} ${chin-9} ${160+jaw+4} ${chin+16} 160 ${chin+30} C${160-jaw-4} ${chin+16} ${ax-2} ${chin-9} ${ax} ${ay}Z`;facialHair=H(d)+clip('beard',d,Array.from({length:11},(_,i)=>p(`M${ax+i*(ox-ax)/10} ${ay+3} Q${ax+i*(ox-ax)/10} ${chin+4} ${130+i*6} ${chin+24}`,'none',shade(hc,43),1.6,.55)).join(''))}
if(s.facialHair===2)facialHair=H(`M160 ${m-10} Q145 ${m-18} 130 ${m-5} Q137 ${m+4} 160 ${m-3} Q183 ${m+4} 190 ${m-5} Q175 ${m-18} 160 ${m-10}Z`);
if(s.facialHair===3){const d=`M145 ${m+11} Q160 ${m+17} 175 ${m+11} Q179 ${chin+3} 160 ${chin+13} Q141 ${chin+3} 145 ${m+11}Z`;facialHair=H(d)+p(`M154 ${m+15} Q154 ${chin} 160 ${chin+7}`,'none',shade(hc,45),1.5)}
if(s.facialHair===4){let d='';for(let j=0;j<70;j++){let x=160-cheek+((j*17)%Math.round(cheek*2)),y=m+7+((j*11)%Math.max(5,Math.round(chin-m-4)));d+=c(x,y,.75,hl)}facialHair=clip('stubble',headD,d)}

if(s.facialHair>=5){
 const a=s.facialHair, x=160-cheek*.82, R=320-x, y=m-3, hL=shade(hc,44);
 const moustache=(kind)=>{
  const d=[
   'M160 -9 Q146 -17 133 -8 Q125 -4 120 -10 Q118 5 136 4 Q149 3 160 -3Z',
   'M160 -10 Q146 -16 132 -8 L128 2 Q144 1 160 -4Z',
   'M160 -7 Q147 -11 133 -5 L133 -2 Q147 -6 160 -4Z',
   'M160 -10 Q145 -16 130 -9 Q124 -5 125 4 L126 20 Q130 24 134 20 L134 0 Q148 -1 160 -4Z'
  ][kind];return '<g transform="translate(0 '+m+')">'+H(d)+mirror(H(d))+'</g>';
 };
 const trimmed=(depth,wide=1,point=false)=>{
 const xx=160-(160-x)*wide,rr=320-xx;
 const d='M'+xx+' '+(m+2)+' Q'+(xx+4)+' '+(m+15)+' '+(160-jaw*.5)+' '+(m+17)+' Q160 '+(m+24)+' '+(160+jaw*.5)+' '+(m+17)+' Q'+(rr-4)+' '+(m+15)+' '+rr+' '+(m+2)+' Q'+(rr+2)+' '+(chin+depth*.45)+' '+(point?160:160+jaw*.45)+' '+(chin+depth)+' Q160 '+(chin+depth+3)+' '+(point?160:160-jaw*.45)+' '+(chin+depth)+' Q'+(xx-2)+' '+(chin+depth*.45)+' '+xx+' '+(m+2)+'Z';
 return H(d)+clip('extraBeard',d,Array.from({length:10},(_,i)=>p('M'+(xx+i*(rr-xx)/9)+' '+(m+15)+' Q'+(xx+i*(rr-xx)/9)+' '+(chin+depth*.35)+' '+(160+(i-4.5)*5)+' '+(chin+depth-2),'none',hL,1.5,.55)).join(''));
 };
 const patch=(depth,width)=>H('M'+(160-width)+' '+(m+23)+' Q160 '+(m+28)+' '+(160+width)+' '+(m+23)+' Q'+(160+width+3)+' '+(chin+depth*.45)+' 160 '+(chin+depth)+' Q'+(160-width-3)+' '+(chin+depth*.45)+' '+(160-width)+' '+(m+23)+'Z');
 if(a===5)facialHair=trimmed(7)+moustache(1);
 if(a===6)facialHair=trimmed(15,.72)+moustache(1);
 if(a===7)facialHair=patch(22,11)+moustache(0);
 if(a>=8&&a<=11)facialHair=moustache(a-8);
 if(a===12)facialHair=H('M153 '+(m+24)+' Q160 '+(m+26)+' 167 '+(m+24)+' L164 '+(m+31)+' Q160 '+(m+34)+' 156 '+(m+31)+'Z');
 if(a===13){const d='M'+x+' '+(m-8)+' Q'+(x-1)+' '+(chin-8)+' 160 '+(chin+3)+' Q'+(R+1)+' '+(chin-8)+' '+R+' '+(m-8)+' L'+(R-6)+' '+(m-7)+' Q'+(R-7)+' '+(chin-14)+' 160 '+(chin-4)+' Q'+(x+7)+' '+(chin-14)+' '+(x+6)+' '+(m-7)+'Z';facialHair=H(d)}
 if(a===14){const d='M'+(x-3)+' '+(m-22)+' Q'+(x+7)+' '+(m-15)+' '+(x+10)+' '+(m+4)+' L'+(160-jaw*.45)+' '+(chin-5)+' Q'+(x-1)+' '+(chin+2)+' '+(x-5)+' '+(m+5)+'Z';facialHair=H(d)+mirror(H(d))}
 if(a===15)facialHair=trimmed(49,1,true)+moustache(1);
 if(a===16)facialHair=trimmed(32,.88,true)+moustache(1);
 if(a===17){const d='M'+(x-2)+' '+(m-11)+' Q'+(x+7)+' '+(m+13)+' 160 '+(m+22)+' Q'+(R-7)+' '+(m+13)+' '+(R+2)+' '+(m-11)+' Q'+(R+14)+' '+(chin+23)+' 190 '+(chin+42)+' Q181 '+(chin+48)+' 172 '+(chin+44)+' Q160 '+(chin+58)+' 148 '+(chin+44)+' Q139 '+(chin+48)+' 130 '+(chin+42)+' Q'+(x-14)+' '+(chin+23)+' '+(x-2)+' '+(m-11)+'Z';facialHair=H(d)+clip('santaExtra',d,Array.from({length:9},(_,i)=>p('M'+(x+5+i*(R-x-10)/8)+' '+(m+20)+' Q'+(130+i*7)+' '+(chin+22)+' '+(136+i*6)+' '+(chin+48),'none',hL,2,.66)).join(''))+moustache(0)}
 if(a===18){facialHair=trimmed(16,.83)+moustache(1);for(const xx of [148,172]){for(let n=0;n<4;n++)facialHair+=e(xx+(n%2?2:-2),chin+11+n*9,8-n*.8,7,hair,hl,1.4);facialHair+=rect(xx-6,chin+40,12,5,2,gold,'#94682d',1)+p('M'+(xx-5)+' '+(chin+45)+' Q'+xx+' '+(chin+58)+' '+(xx+5)+' '+(chin+45)+'Z',hair,hl,1)}}
 if(a===19){let dots='';for(let j=0;j<240;j++){const xx=160-cheek+((j*37)%Math.round(cheek*2)),yy=m-10+((j*23)%Math.max(5,Math.round(chin-m+8)));if(yy>m+21||Math.abs(xx-160)>25||yy<m-4)dots+=c(xx,yy,.72+(j%3)*.17,hl)}facialHair=clip('heavyStubble',headD,dots)}
}

if(s.earrings){
 // Attach to the middle of the lower outer ear edge, not the cheek or ear root.
 const q=.42,u=1-q;
 const ex=u*u*tip+2*u*q*(tip+4*es)+q*q*(earRoot+3);
 const ey=u*u*(earY-12)+2*u*q*(earY+32*es)+q*q*181;
 const studX=ex+1.6,studY=ey-2.2;
 const dropX=studX-2.5, dropY=studY+9;
 let left='';
 if(s.earrings===1)left=e(dropX,dropY,5,7.6,'none','#855c2a',3.3)+e(dropX,dropY-.5,5,7.6,'none','#f6d07f',1.5)+c(studX,studY,2.7,gold,'#926026',1);
 if(s.earrings===2)left=c(studX,studY,3.9,'#e9f4fa','#657c89',1.3)+c(studX-1.2,studY-1.2,1.35,'#fff');
 if(s.earrings===3)left=p(`M${studX} ${studY} L${dropX} ${dropY}`,'none','#95672c',2)+star(dropX,dropY+4,6.3,gold,'#95672c')+c(studX,studY,2.5,gold,'#926026',.9);
 if(s.earrings===4)left=p(`M${studX} ${studY} L${dropX} ${dropY}`,'none','#95672c',2)+c(dropX,dropY+3.5,6,'#c93a4c','#8e303d',1.4)+c(dropX-1.7,dropY+1.6,1.6,'#f6b7b6')+c(studX,studY,2.5,gold,'#926026',.9);

 if(s.earrings>=5){
  const k=s.earrings,chain=p('M'+studX+' '+studY+' L'+dropX+' '+dropY,'none','#a57a42',1.8),stud=c(studX,studY,2.4,gold,'#926026',.9);
  if(k===5)left=c(studX,studY,4.4,fur,'#9b9eaa',1)+c(studX-1.2,studY-1.4,1.7,'#fff');
  if(k===6||k===7){const gem=k===6?'#ce3758':'#22a66b';left=p('M'+studX+' '+(studY-5)+' l5 4 -2 5 h-6 l-2 -5Z',gem,'#e6bf77',1.4)+c(studX-1,studY-1.7,1.3,'#fff')}
  if(k===8)left=e(dropX,dropY,6,8,'none','#657d90',3.4)+e(dropX,dropY-.6,6,8,'none','#e8f6ff',1.5)+c(studX,studY,2.6,'#d5e3ee');
  if(k===9){left=chain+stud;for(let j=0;j<6;j++){const a=j*Math.PI/3;left+=p('M'+dropX+' '+(dropY+4)+' l'+Math.cos(a)*7+' '+Math.sin(a)*7,'none','#effbff',2.4)}left+=c(dropX,dropY+4,2,'#80c7e9')}
  if(k===10)left=chain+stud+p('M'+(dropX-2)+' '+(dropY+10)+' v-10 q0 -5 5 -5 q4 0 4 4','none','#fff0dd',4)+p('M'+(dropX-4)+' '+(dropY+5)+' l4 2 M'+(dropX-4)+' '+dropY+' l4 2','none','#bd3147',2.2);
  if(k===11)left=chain+stud+p('M'+dropX+' '+(dropY+3)+' q-9 -8 -9 1 q5 4 9 -1 q9 -8 9 1 q-5 4 -9 -1Z','#25884e','#165c34',1)+c(dropX-2,dropY+5,2.6,'#d23846')+c(dropX+2,dropY+5,2.6,'#d23846');
  if(k===12)left=p('M'+(studX-4)+' '+(studY-5)+' q-4 4 1 8','none','#95672c',5)+p('M'+(studX-4)+' '+(studY-5)+' q-4 4 1 8','none','#f9d589',2.6);
 }

 jewellery='<g data-part="mid-ear-jewellery">'+left+mirror(left)+'</g>';
}

const brimL=L-4,brimR=R+4,brimY=111;
const band=`M${brimL} 104 Q160 88 ${brimR} 104 L${brimR-2} 120 Q160 107 ${brimL+2} 120Z`;
let cap='', capD='',capTrim='',capDec='';
switch(s.hat){
case 0:capD=`M${brimL+3} 109 Q${brimL+5} 62 132 43 Q156 25 182 34 Q209 43 224 65 Q243 91 260 73 C263 94 249 107 233 103 Q218 99 210 84 Q206 94 ${brimR-3} 109Z`;capTrim=p(band,gold,'#9e7032',1.5)+star(160,104,8,'#fff1be');capDec=c(260,75,8,gold,'#96682d')+p('M256 76 q4 -7 8 0','none','#fff1b7',1.5);break;
case 1:capD=`M${brimL+2} 108 Q${brimL} 63 132 46 Q175 19 209 53 Q229 71 244 87 L230 101 Q208 80 197 80 L${brimR-4} 108Z`;capTrim=p(band,fur,'#b4b8b3',1.5);capDec=c(244,87,12,fur,'#b4b8b3');break;
case 2:capD=`M${brimL} 109 Q80 76 59 49 Q110 47 141 84 Q145 44 160 29 Q175 44 179 84 Q210 47 261 49 Q240 76 ${brimR} 109Z`;capTrim=p(band,gold,'#9e7032',1.5);capDec=c(59,49,7,gold)+c(160,29,7,gold)+c(261,49,7,gold);break;
case 3:capD=`M${brimL} 109 Q${brimL} 49 160 49 Q${brimR} 49 ${brimR} 109Z`;capTrim=p(band,hat,tl,1.5)+clip('knit',band,Array.from({length:12},(_,i)=>p(`M${brimL+5+i*(brimR-brimL-10)/11} 96 v25`,'none',shade(ht,46),1.7,.8)).join(''));capDec=c(160,44,13,fur,'#c5c7ba');break;
case 4:capD=`M${brimL} 110 L${brimL-8} 61 L125 82 L140 54 L160 79 L180 54 L195 82 L${brimR+8} 61 L${brimR} 110Z`;capTrim=p(band,gold,'#9e7032',1.5);capDec=star(160,96,9,'#fff2bf');break;
case 5:capD=`M${brimL} 109 Q${brimL} 71 160 68 Q${brimR} 71 ${brimR} 109Z`;capTrim=p(band,hat,tl,1.5);capDec=c(160,99,7,'#bb3c42','#8f3038');break;
case 6:capD=`M${brimL+16} 108 L${brimL+10} 43 Q160 33 ${brimR-10} 43 L${brimR-16} 108Z`;capTrim=p(`M${brimL-5} 104 Q160 93 ${brimR+5} 104 Q${brimR+8} 116 ${brimR} 119 Q160 110 ${brimL} 119 Q${brimL-8} 116 ${brimL-5} 104Z`,hat,tl,1.5);break;
case 7:capD=`M${brimL} 107 Q${brimL} 59 150 47 Q192 41 ${brimR} 107Z`;capTrim=p(band,fur,'#b4b8b3',1.5);capDec=star(160,75,13,'#f7faff');break;
}
if(s.hat===9){
 // One continuous trapper-hat shell, with integral fabric earflaps and
 // a continuous fleece lining around the face opening. No separate cups.
 const outer=brimL-10-3*es,inner=brimL+9,tipY=177+2*es,lining=outer+9;
 const ro=320-outer,ri=320-inner,rl=320-lining;
 capD=`M${outer} 121 C${outer-3} 74 127 43 160 43 C193 43 ${ro+3} 74 ${ro} 121 L${ro+2} ${tipY-19} Q${ro+3} ${tipY} ${ro-12} ${tipY} Q${ri-3} ${tipY} ${ri} ${tipY-15} L${ri} 119 Q160 105 ${inner} 119 L${inner} ${tipY-15} Q${inner+3} ${tipY} ${outer+12} ${tipY} Q${outer-3} ${tipY} ${outer-2} ${tipY-19}Z`;
 const fleece=`M${lining} 105 Q160 88 ${rl} 105 L${rl+2} ${tipY-20} Q${rl+5} ${tipY-2} ${ro-12} ${tipY-2} Q${ri-3} ${tipY-2} ${ri-1} ${tipY-15} L${ri-1} 119 Q160 105 ${inner+1} 119 L${inner+1} ${tipY-15} Q${inner+3} ${tipY-2} ${outer+12} ${tipY-2} Q${lining-5} ${tipY-2} ${lining-2} ${tipY-20}Z`;
 capTrim='<g data-part="aurora-integrated-lining">'+clip('auroraFleece',capD,p(fleece,fur,'#bac6c2',1.25)+p(`M${lining+3} 112 Q160 95 ${rl-3} 112`,'none','#fffdf5',1.7,.8))+'</g>';
 const seam=p(`M${outer+4} 115 Q${outer+2} 143 ${outer+4} ${tipY-20}`,'none',shade(ht,-30),1.4,.8);
 capDec=clip('auroraShellDetails',capD,p(`M${brimL+3} 94 Q160 78 ${brimR-3} 94`,'none','#8de3cc',7)+seam+mirror(seam)+star(160,70,11,'#d7fff0',tl));
}
if(s.hat===10){
 defs+=radial('awardBeanie','#315d4e')+grad('awardBrim','#284d42',34,-33)+radial('awardPom','#d4ad58');
 const shape=`M${brimL-1} 108 C${brimL-8} 70 ${brimL+14} 47 143 43 Q160 38 178 43 C${brimR-14} 47 ${brimR+8} 70 ${brimR+1} 108 Q160 101 ${brimL-1} 108Z`;
 const cuff=`M${brimL-3} 92 Q160 84 ${brimR+3} 92 Q${brimR+8} 104 ${brimR+2} 121 Q160 108 ${brimL-2} 121 Q${brimL-8} 104 ${brimL-3} 92Z`;
 let knit='';for(let row=0;row<11;row++){const y=44+row*6.7,w=20+row*5.5;for(let j=-11;j<=11;j++){let x=160+j*5.3;if(Math.abs(x-160)>w)continue;knit+=p(`M${x-2.1} ${y-3} Q${x-3.3} ${y+1} ${x} ${y+3} Q${x+3.3} ${y+1} ${x+2.1} ${y-3}`,'none',row%2?'#6c9b80':'#89b19a',1.2,.42)+p(`M${x} ${y+2} L${x} ${y+4.1}`,'none','#132e28',.8,.38);}}
 let rib='';for(let j=0;j<32;j++){let x=brimL+j*(brimR-brimL)/31;rib+=p(`M${x} 90 Q${x-1.5} 106 ${x} 122`,'none','#82a58c',1.55,.51)+p(`M${x+1.5} 90 Q${x} 106 ${x+1.5} 122`,'none','#142f29',.7,.6);}
 let pom='';for(let j=0;j<30;j++){const a=j*2.39996,rad=3+(j%7)*1.4,x=160+Math.cos(a)*rad,y=41+Math.sin(a)*rad*.88;pom+=p(`M${x} ${y} q${Math.cos(a)*3} ${Math.sin(a)*3} ${Math.cos(a)*5} ${Math.sin(a)*4}`,'none',j%3===0?'#9b7132':'#f6d992',1.4,.85);}
 const stripe=p(`M${brimL-2} 80 Q160 69 ${brimR+2} 80`,'none','#d5a54b',5)+p(`M${brimL-2} 79 Q160 68 ${brimR+2} 79`,'none','#f5d790',1.4)+p(`M${brimL-2} 86 Q160 75 ${brimR+2} 86`,'none','#e7c679',1.5);
 const label=`M124 94 Q160 88 196 94 L196 113 Q160 108 124 115Z`;
 const embroidery=p(label,'#204638','#122c25',.85)+`<path d="M126 95 Q160 91 194 95 V111 Q160 106 126 113Z" stroke="#e1bd72" stroke-width=".8" stroke-dasharray="1.5 1.5" fill="none"/><text x="160" y="101" fill="#fae7b3" font-family="Arial,sans-serif" font-size="8.8" font-weight="900" text-anchor="middle" letter-spacing=".18">ELFLYMPICS</text><text x="160" y="111.5" fill="#fff0c8" font-family="Arial,sans-serif" font-size="10" font-weight="900" text-anchor="middle">2026</text>`;
 cap='<g data-part="elflympics-2026-beanie">'+p(shape,g('awardBeanie'),'#203f35',1.7)+clip('award-knit',shape,knit+stripe+p(`M${brimL+9} 70 Q${brimL+20} 49 145 47`,'none','#c2d6a7',3.6,.3))+e(160,41,13.5,11.8,g('awardPom'),'#89632e',1)+pom+p(cuff,g('awardBrim'),'#203e32',1.25)+clip('award-rib',cuff,rib+p(`M${brimL-1} 96 Q160 88 ${brimR+1} 96`,'none','#a2bfa0',1.5,.5)+p(`M${brimL-1} 119 Q160 106 ${brimR+1} 119`,'none','#132d28',1.6,.65))+embroidery+'</g>';
}
if(capD){let capPattern=p(`M${brimL+12} 102 Q${brimL+15} 63 153 49`,'none',shade(ht,68),4,.65)+p(`M${brimL+19} 104 Q160 93 ${brimR-7} 104`,'none',shade(ht,-40),3,.65);if(s.hat===2)capPattern+=p('M141 84 Q145 44 160 29 Q175 44 179 84 L180 111 H140Z',gold);if(s.hat===6)capPattern+=rect(brimL,85,brimR-brimL,15,0,'#bf3e4a');if(s.hat===5){const ant=p('M116 91 Q91 73 92 45 M92 67 L75 51 M92 58 L108 36','none','#855335',7);cap=ant+mirror(ant)}cap+=p(capD,s.hat===4?gold:hat,s.hat===4?'#906127':tl,2)+clip('cap',capD,capPattern)+capTrim+capDec}


if(productPart&&productPart!=='held'){const item=productPart==='outerwear'?robeProductBack+armR+mirror(armR)+robeBody:productPart==='hat'?cap:productPart==='boots'?shoes:productPart==='trousers'?legs+(s.trousers>=18?skirt:''):(productPart==='fullOutfit'?legs:'')+armR+mirror(armR)+p(torsoD,coat,cl,pjTop?1.05:2)+clip('productTorso',torsoD,deco)+front;const view=productPart==='outerwear'?'35 '+(chin-14)+' 250 '+(knee-chin+40):productPart==='hat'?(s.hat===9?'35 15 250 175':'45 15 230 125'):productPart==='boots'?'60 '+(ankle-40)+' 200 78':productPart==='trousers'?'50 '+(waist-5)+' 220 '+(ankle-waist+14):productPart==='fullOutfit'?'35 '+(chin-14)+' 250 '+(ankle-chin+30):'35 '+(chin-14)+' 250 '+(hem-chin+38);return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+view+'" role="img" aria-label="Clothing item"><defs>'+defs+'</defs><g class="shop-garment">'+item+'</g></svg>';}
const head=rearArms+(s.hat===9?'':ears)+faceArt+freckles+facial+nose+mouth+facialHair+glassArms+hd+eyewear+(s.hat===9?'':jewellery)+cap;

let heldArt='',grip='',posedArm='';
if(s.held){
 const bag=s.held===2;
 const gx=Math.min(267,Math.max(160+belly+30,shoulderX+36));
 const gy=shoulderY+(bag?73:41)+h*3;
 const ex=Math.min(gx-17,shoulderX+14),ey=shoulderY+56+h*4;
 const dx=gx-ex,dy=gy-ey,len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len,nxA=-uy,nyA=ux;
 const handSize=Math.max(8,fore*.9);
 const wx=gx-ux*(handSize+1),wy=gy-uy*(handSize+1);
 const ax=shoulderX,ay=shoulderY+7, sw=upper*.95,fw=fore*.83;
 const endA=[wx+nxA*fw,wy+nyA*fw],endB=[wx-nxA*fw,wy-nyA*fw];
 const elA=[ex-sw,ey+sw*.6],elB=[ex+sw,ey+sw*.6];
 const armPoseD=`M${ax-sw*.6} ${ay-4} Q${ax+sw*.6} ${ay-11} ${ax+sw} ${ay+4} Q${ex+sw+5} ${ey-16} ${ex+sw} ${ey-9} Q${endB[0]-4} ${endB[1]-7} ${endB[0]} ${endB[1]} L${endA[0]} ${endA[1]} C${elB[0]+1} ${elB[1]} ${ex+sw*.55} ${ey+sw*.85} ${ex} ${ey+sw*.85} C${ex-sw*.55} ${ey+sw*.85} ${elA[0]-1} ${elA[1]} ${ex-sw} ${ey-3} Q${ax-sw-5} ${ay+14} ${ax-sw*.6} ${ay-4}Z`;
 const cuffD=`M${endB[0]-ux*7} ${endB[1]-uy*7} L${endB[0]+ux*2} ${endB[1]+uy*2} L${endA[0]+ux*2} ${endA[1]+uy*2} L${endA[0]-ux*7} ${endA[1]-uy*7}Z`;
 if([8,9].includes(top)){
  const sy=ay+18, sleeveD=`M${ax-sw*.6} ${ay-4} Q${ax+sw*.6} ${ay-11} ${ax+sw+(top===9?4:0)} ${ay+4} Q${ax+sw+5} ${sy-4} ${ex+sw} ${sy+7} Q${ex} ${sy+11} ${ex-sw} ${sy+6} Q${ax-sw-6} ${ay+14} ${ax-sw*.6} ${ay-4}Z`;
  posedArm=p(armPoseD,handSkin,sl,1.6)+p(sleeveD,coat,cl,1.7);
 }else posedArm=p(armPoseD,coat,cl,1.8)+clip('posedSleeve',armPoseD,p(`M${ax+sw*.3} ${ay+1} Q${ex+sw*.65} ${ey-9} ${wx-ux*6} ${wy-uy*6}`,'none',shade(co,51),2.2,.64)+p(cuffD,pjTop?g('pile'):top===1?fur:hat,cl,pjTop?.8:1.4));
 if(robeOn)posedArm=p(armPoseD,robeFill,robeLine,1.3)+clip('robe-posed-sleeve',armPoseD,p(cuffD,robeTrim,robeLine,.8));if(champRank)posedArm=p(armPoseD,champSleeve,champShade,1.4)+clip('champ-posed-sleeve',armPoseD,p(armPoseD,champWeave)+p(cuffD,champKnit,champShade,.8)+p(cuffD,champRib));
 // The raised hand replaces the resting hand. There is one skin silhouette, with finger detail clipped to it.
 const local=art=>`<g transform="translate(${gx} ${gy})">${art}</g>`;
 const shaft=(d,col,width=8)=>p(d,'none',shade(col,-58),width+2)+p(d,'none',col,width)+p(d,'none',shade(col,55),1.6,.65);
 if(s.held===1){const cd='M0 24 L0 -36 C0 -52 21 -52 21 -36 Q21 -30 16 -29';const maskId=id+'-caneMask';defs+=`<mask id="${maskId}" maskUnits="userSpaceOnUse" x="-18" y="-65" width="55" height="100"><path d="${cd}" stroke="white" stroke-width="8" stroke-linecap="round" fill="none"/></mask>`;let stripes='';for(let y=-58;y<29;y+=11)stripes+=p(`M-16 ${y-8} l54 24`,'none','#c93a4c',4);heldArt=local(shaft(cd,'#fff1d7')+`<g mask="url(#${maskId})">${stripes}${p(cd,'none','#fff',1.7,.5)}</g>`)}
 if(s.held===2)heldArt=local(p('M-3 6 Q-14 0 -17 14 L-21 39 Q-15 47 4 47 Q26 47 27 39 L20 14 Q15 0 4 6Z','#be4955','#783743',1.8)+p('M-7 12 Q0 21 10 12 M-7 7 Q-8 -5 2 -5 Q12 -5 12 7','none',gold,2.8)+star(4,30,8,gold));
 if(s.held===3){const shared=teamFlag?window.ElfTeamFlag?.handheld(teamFlag,310-gx-2):'';heldArt=local(shaft('M0 25 V-56','#d5b375',5)+(shared||p('M2 -54 Q14 -60 30 -51 L30 -29 Q14 -38 2 -32Z','#bd3d4a','#7d303b',1.6)+star(16,-44,6,gold)));}
 if(s.held===4)heldArt=local(shaft('M0 22 V-33','#f2dbb3',6)+c(0,-46,15,'#d85169','#8d354b',1.8)+p('M-11 -46 Q-11 -58 1 -57 Q12 -55 10 -44 Q7 -35 -2 -38 Q-8 -42 -3 -48 Q1 -51 4 -46','none','#ffe8d8',3));
 if(s.held===5)heldArt=local(shaft('M0 17 V-20','#a67b42',6)+p('M-12 -22 Q-8 -35 0 -35 Q8 -35 12 -22 L16 -15 Q0 -8 -16 -15Z',gold,'#9c682b',1.8)+e(0,-15,16,4,gold,'#9c682b')+c(0,-10,3.5,gold,'#8d612d')+p('M-7 -24 Q-5 -30 -1 -31','none','#fff3ba',1.8));

 if(s.held===6)heldArt=local(p('M-13 -26 H10 L8 6 Q0 11 -11 6Z','#c73b4f','#74313d',1.7)+e(-1,-26,12,4,'#57362e','#e7c9a8',1.5)+p('M10 -20 Q28 -24 22 -7 Q17 0 8 -2','none','#9a3445',5)+star(-1,-9,6,'#fff1d7')+p('M-7 -33 Q-13 -42 -5 -49 M4 -33 Q11 -40 4 -47','none','#fff7e1',2.1,.8));
 if(s.held===7)heldArt=local(rect(-18,-32,36,39,3,'#ca3d51','#813243',1.7)+rect(-21,-34,42,9,2,'#d8525e','#813243',1.4)+rect(-4,-34,8,41,1,gold)+p('M0 -33 Q-21 -53 -16 -39 Q-14 -31 0 -33 Q21 -53 16 -39 Q14 -31 0 -33Z',gold,'#9e7032',1.5));
 if(s.held===8)heldArt=local(c(0,-12,19,'#edfaff','#84b8cf',1.7)+e(-6,-20,7,4,'#fff')+c(7,-5,2,'#c6e2ef')+c(-8,-4,1.7,'#b7d9e8'));
 if(s.held===9)heldArt=local(p('M-16 -43 H16 Q16 -21 4 -17 L4 -8 H11 V-2 H-11 V-8 H-4 V-17 Q-16 -21 -16 -43Z',gold,'#946526',1.8)+p('M-16 -38 Q-31 -41 -23 -26 Q-19 -21 -10 -24 M16 -38 Q31 -41 23 -26 Q19 -21 10 -24','none','#bc8a35',4)+star(0,-31,8,'#fff1b7')+rect(-13,-3,26,6,2,'#724b38'));
 if(s.held===10)heldArt=local(c(0,-17,18,'#b97643','#714629',2)+c(0,-17,14,'none','#fff1d7',2)+p('M-10 -21 Q0 -9 10 -21 M-7 -27 l0 2 M7 -27 l0 2','none','#fff1d7',2.5)+c(0,-6,1.8,'#c43e4f'));
 if(s.held===11)heldArt=local(p('M-11 -28 Q-12 -42 0 -42 Q12 -42 11 -28','none','#815833',3)+rect(-14,-30,28,35,4,gold,'#825a2f',1.5)+rect(-10,-25,20,24,2,'#ffd87c','#916129',1.2)+p('M-10 -25 L10 -1 M10 -25 L-10 -1','none','#936b37',1.7)+rect(-17,3,34,5,2,'#986334'));
 if(s.held===12)heldArt=local(shaft('M0 -39 V78','#97c6dc',5)+rect(-5,-42,10,17,3,'#b4384b','#772d3e',1)+e(0,62,13,3,'#4e6374','#2d4558',1.4));
 if(s.held===13){let flake='';for(let n=0;n<6;n++){let a=n*Math.PI/3,xx=Math.cos(a),yy=Math.sin(a);flake+=p('M0 -42 l'+xx*18+' '+yy*18,'none','#eefaff',3.5)+c(xx*17,-42+yy*17,2.5,'#73c5e2','#d9f6ff',1)}heldArt=local(shaft('M0 25 V-42','#8ccce4',5)+c(0,-42,19,'#79bedb44','#559ebc',1.5)+flake+c(0,-42,4,'#fff'))}
 if(s.held===14)heldArt=local(p('M-12 -30 H11 V-5 Q22 -4 23 6 Q23 18 7 19 L-9 16 Q-14 13 -12 0Z','#c0384d','#81313f',1.8)+rect(-15,-35,29,12,3,fur,'#aaa9a0',1.3)+star(-1,-8,5,gold));
 if(s.held===15)heldArt=local(rect(-9,-4,18,12,2,'#916037','#62452d',1.5)+p('M0 -48 L-17 -25 H-9 L-24 -6 Q0 4 24 -6 L9 -25 H17Z','#25845b','#165640',1.6)+star(0,-48,6,gold)+c(-6,-25,3,'#dd4858')+c(8,-12,3,'#ffda7c')+c(-11,-10,2.7,'#dceef8'));


 if(s.held>=16&&s.held<=38)heldArt=local('<g transform="translate(0 -16) scale(.86)">'+premiumMerchSVG(["globe","drum","bear","cracker","book","lolly","mistletoe","basket","nutcracker","bauble","gingerhouse","peppermint","wreath","train","snowman","penguin","letter","pudding","bells","skates","bouquet","rocket","lantern"][s.held-16])+'</g>');
 if(productPart==='held')return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+(gx-35)+' '+(gy-60)+' 70 100" role="img" aria-label="Held item"><defs>'+defs+'</defs>'+heldArt+'</svg>';
 const wristLX=endB[0]-gx,wristLY=endB[1]-gy,wristRX=endA[0]-gx,wristRY=endA[1]-gy;
 const scale=handSize/9;
 // Closed fist seen from the side, thumb folded on top, no second palm or floating thumb.
 const gripD=`M${wristLX} ${wristLY} Q${-9*scale} ${-8*scale} ${-4*scale} ${-9*scale} Q${1*scale} ${-11*scale} ${5*scale} ${-7*scale} Q${10*scale} ${-6*scale} ${10*scale} ${-1*scale} L${10*scale} ${5*scale} Q${9*scale} ${10*scale} ${4*scale} ${11*scale} Q${-4*scale} ${12*scale} ${-8*scale} ${7*scale} L${wristRX} ${wristRY}Z`;
 const lines=p(`M${-5*scale} ${-6*scale} Q${-1*scale} ${-8*scale} ${3*scale} ${-5*scale} Q${5*scale} ${-2*scale} ${1*scale} ${-1*scale} L${-3*scale} ${-1*scale}`,'none',shade(sk,-39),1.2)+p(`M${3*scale} ${2*scale} Q${6*scale} ${2.5*scale} ${9*scale} ${1*scale} M${3*scale} ${6*scale} Q${6*scale} ${6.5*scale} ${9*scale} ${5*scale}`,'none',shade(sk,-35),.95);
 grip=local(p(gripD,handSkin,sl,1.45)+clip('grip',gripD,lines));
}

defs+=`<clipPath id="${id}-portrait"><circle cx="160" cy="160" r="153"/></clipPath><clipPath id="${id}-frame"><rect x="4" y="4" width="312" height="522" rx="24"/></clipPath>`;
const backdrop=full?rect(4,4,312,522,24,g('bg'),'#f6d38a',2.6):c(160,160,156,g('bg'),'#f6d38a',4);

const yBase=full?sole+5:280;
const pine=(x,y,z,col)=>{let d='';d+=rect(x-2*z,y-8*z,4*z,13*z,1,'#72594b');for(let j=0;j<3;j++){let top=y-(34-j*8)*z,wide=(11+j*4)*z;d+=p(`M${x} ${top} L${x-wide} ${top+21*z} Q${x} ${top+18*z} ${x+wide} ${top+21*z}Z`,col)+p(`M${x} ${top} L${x-wide*.48} ${top+10*z} Q${x} ${top+8*z} ${x+wide*.48} ${top+10*z}Z`,'#f4fbf4')}return d};
const house=(x,y,z,col)=>{let wd=32*z,ht=26*z;return rect(x-wd/2,y-ht,wd,ht,2,col)+p(`M${x-wd*.65} ${y-ht} L${x} ${y-ht-20*z} L${x+wd*.65} ${y-ht}Z`,'#6a535c')+p(`M${x-wd*.65} ${y-ht} L${x} ${y-ht-20*z} L${x+wd*.65} ${y-ht}`,'none','#f5f4e8',4*z)+rect(x-9*z,y-17*z,6*z,7*z,1,'#ffdd85')+rect(x+3*z,y-17*z,6*z,7*z,1,'#ffdd85')+rect(x-3*z,y-9*z,6*z,9*z,1,'#68434a')};
let scene='',snow='';
switch(s.bg){
case 0: scene=p('M0 193 L50 109 97 170 161 86 239 185 285 121 320 181 V530 H0Z','#81a6bd')+p('M18 161 L50 109 82 151 65 145 54 154 44 140 35 154Z M122 136 L161 86 203 143 181 132 161 141 150 120 139 143Z M262 153 L285 121 309 153 288 145 278 149Z','#edf7fb')+p(`M0 253 Q88 222 160 253 T320 253 V530 H0Z`,'#d9edf2')+p(`M0 ${yBase-24} Q100 ${yBase-54} 190 ${yBase-18} T320 ${yBase-32} V530 H0Z`,'#ecf8fa');break;
case 1:scene=p('M0 226 Q90 182 160 213 T320 199 V530 H0Z','#b5d0cc');for(let i=0;i<9;i++)scene+=pine(7+i*39,235+(i%3)*15,1.7+(i%2)*.3,'#285e54');scene+=p(`M0 ${yBase-30} Q95 ${yBase-48} 185 ${yBase-20} T320 ${yBase-32} V530 H0Z`,'#e8f3ef');break;
case 2:scene=p('M0 233 H320 V530 H0Z','#d6b3ad');for(let i=0;i<6;i++)scene+=house(14+i*60,245,1.2,['#aa4f51','#688270','#9c7357'][i%3]);scene+=p('M0 82 Q160 166 320 82','none','#534654',2);for(let i=0;i<12;i++){let x=9+i*27,y=82+40*Math.sin(x*Math.PI/320);scene+=c(x,y+8,3.3,'#ffe5a1')}scene+=p(`M0 ${yBase-28} Q160 ${yBase-45} 320 ${yBase-28} V530 H0Z`,'#f3e8df');break;
case 3:scene=rect(0,65,320,465,0,'#bc8758')+p('M0 65 H320 V75 H0Z M0 205 H320 V215 H0Z','#926442')+rect(24,95,65,98,8,'#765b50')+rect(30,102,53,84,4,'#f3c97c')+p('M56 102 V186 M30 143 H83','none','#86684f',3)+rect(232,95,65,98,8,'#765b50')+rect(238,102,53,84,4,'#f3c97c')+p('M264 102 V186 M238 143 H291','none','#86684f',3)+p(`M0 ${yBase-34} H320 V530 H0Z`,'#ad7d5d');for(let i=0;i<8;i++)scene+=p(`M${i*47} ${yBase-34} L${i*47-45} 530`,'none','#8e674f',1.4);break;
case 4:scene=p('M-40 109 C63 27 170 189 355 29 C197 143 113 67 -40 150Z','#5dcf9c','none',1,.48)+p('M-20 65 C96 11 197 140 355 3 C203 107 118 35 -20 100Z','#b8f0be','none',1,.28)+p('M0 242 L64 151 123 210 178 151 248 219 320 155 V530 H0Z','#435c86')+p(`M0 ${yBase-25} Q160 ${yBase-42} 320 ${yBase-25} V530 H0Z`,'#c2dce8');break;
case 5:scene=p('M0 253 L22 124 54 172 89 91 125 182 160 66 195 182 231 91 266 172 298 124 320 253 V530 H0Z','#8faed8')+p('M89 91 L94 223 125 182 M160 66 L166 226 195 182 M231 91 L237 223 266 172','none','#e4f4fb',3,.72)+p(`M0 ${yBase-28} Q160 ${yBase-42} 320 ${yBase-28} V530 H0Z`,'#dceaf7');break;
case 6:scene=p('M0 214 Q80 182 160 208 T320 202 V530 H0Z','#9cbec0');for(let i=0;i<5;i++){scene+=pine(16+i*74,229,1.35,'#527e73');scene+=house(45+i*67,260,1.0,['#ae7168','#7d8797','#ac916f'][i%3])}scene+=p(`M0 ${yBase-28} Q160 ${yBase-45} 320 ${yBase-28} V530 H0Z`,'#ecf4ee');break;
case 7:scene=p('M0 249 Q82 216 160 248 T320 235 V530 H0Z','#edf6fa');for(let i=0;i<5;i++)scene+=pine(12+i*75,258,1.1,'#6a9a91');scene+=p(`M0 ${yBase-24} Q160 ${yBase-40} 320 ${yBase-24} V530 H0Z`,'#fffaf3');break;
}
for(let i=0;i<(s.bg===3?8:24);i++){let x=19+((i*71+33)%281),y=20+((i*61+17)%(full?484:280));snow+=i%4===0?star(x,y,3.2,'#f8ffff'):c(x,y,1.5+(i%3)*.4,'#f5ffff')}
const headMotion=art=>preview?motionLayer('elf-head-motion',160,chin-3,withHitSnow(art,'head')):withHitSnow(art,'head');

// Ceremony-only award rig uses this avatar's own torso dimensions, skin,
// sleeve material, outline and cuff. Ordinary portraits/podiums are untouched.
let ceremonyRig='';
if([1,2,3].includes(ceremonyRank)){
 const palette={1:['#fff9c6','#e9b942','#a36412','#69460c'],2:['#f6fcff','#b7c9da','#71879d','#445a70'],3:['#fff1d4','#da955d','#995125','#663819']}[ceremonyRank];
 const [shine,metal,shadow,edge]=palette;
 defs+=`<linearGradient id="${id}-ceremony-metal" x1="0%" y1="0%" x2="100%" y2="25%"><stop stop-color="${shadow}"/><stop offset=".22" stop-color="${metal}"/><stop offset=".40" stop-color="${shine}"/><stop offset=".57" stop-color="${metal}"/><stop offset=".86" stop-color="${shadow}"/><stop offset="1" stop-color="${metal}"/></linearGradient>`;
 const cupMetal=g('ceremony-metal'),sleeve=champRank?champSleeve:robeOn?robeFill:coat,sleeveLine=champRank?champShade:robeOn?robeLine:cl,cuff=champRank?champKnit:robeOn?robeTrim:pjTop?g('pile'):top===1?fur:shade(co,24),short=!champRank&&!robeOn&&[8,9].includes(top);
 const cup=p('M-28 -70H-40Q-52 -69 -50 -54Q-48 -36 -30 -37 M28 -70H40Q52 -69 50 -54Q48 -36 30 -37','none',edge,7)+p('M-28 -70H-40Q-52 -69 -50 -54Q-48 -36 -30 -37 M28 -70H40Q52 -69 50 -54Q48 -36 30 -37','none',cupMetal,4.8)+p('M-33 -78H33L29 -50Q26 -35 7 -26L5 -17 17 -10H-17L-5 -17 -7 -26Q-26 -35 -29 -50Z',cupMetal,edge,1.8)+p('M-37 -80Q0 -87 37 -80V-73Q0 -68 -37 -73Z',cupMetal,edge,1.8)+p('M-24 -70L-21 -50Q-18 -40 -9 -35','none',shine,2.6,.85)+star(0,-54,10,shine,edge)+p('M-17 -11H17L25 -6H-25Z',cupMetal,edge,1.6)+rect(-27,-7,54,12,2,'#483b30',edge,1.4)+rect(-12,-4,24,5,1,metal);
 // Every hand is drawn directly around a cup handle, in the SAME transformed
 // group as the cup. Each sleeve endpoint is solved to that wrist coordinate.
 const gripR=ceremonyRank===1?
  p('M30 10Q20 9 20 3L22 -3Q23 -7 27 -5L30 -1Q34 -4 37 -1Q40 3 37 8Q35 12 30 10Z',handSkin,sl,1.5)+p('M27 -2Q30 3 27 5M33 -1Q36 3 33 6','none',shade(sk,-32),1.1):
  p('M46 -44Q37 -43 36 -49L37 -57Q38 -64 42 -62L46 -58Q48 -64 53 -61Q58 -56 56 -49Q53 -43 50 -40Z',handSkin,sl,1.5)+p('M43 -57Q46 -51 43 -48M49 -57Q52 -53 50 -50','none',shade(sk,-32),1.1);
 const gripL='<g transform="translate(0 0) scale(-1 1)">'+gripR+'</g>';
 const arm=(side)=>`<g data-ceremony-arm="${side}"><path data-arm-shape fill="${short?skin:sleeve}" stroke="none"/><path data-arm-outline fill="none" stroke="${short?sl:sleeveLine}" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/><path data-arm-seam fill="none" stroke="${shade(co,48)}" stroke-width="1.35" opacity=".36" stroke-linecap="round"/>${short?`<path data-arm-short fill="${sleeve}" stroke="none"/><path data-arm-short-outline fill="none" stroke="${sleeveLine}" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>`:`<path data-arm-cuff fill="${cuff}" stroke="${sleeveLine}" stroke-width=".85" stroke-linejoin="round"/>`}</g>`;
 ceremonyRig=`<g class="elf-ceremony-rig" data-ceremony-rank="${ceremonyRank}" data-shoulder="${shoulder}" data-shoulder-y="${shoulderY+8}" data-upper="${upper}" data-fore="${fore}" data-hem="${hem}" data-y0="${sole-488}" style="display:none" aria-hidden="true">${arm(-1)}${arm(1)}<g data-ceremony-cup><g data-ceremony-trophy>${cup}</g><g data-ceremony-grip="-1">${gripL}</g><g data-ceremony-grip="1">${gripR}</g></g></g>`;
}
const originalHands=s.held?(preview?freeArm(handR):withHitSnow(mirror(handR),'left'))+withHitSnow(posedArm+heldArt+grip,'body'):hands;
const silhouetteArt=headMotion(back)+body+(ceremonyRank?'<g class="elf-ceremony-arrival">'+originalHands+'</g>':originalHands)+headMotion(head)+ceremonyRig;
if(preview)return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ${sole-488} 320 492" class="podium-elf-svg" aria-hidden="true" data-held="${s.held}" data-sole="${sole}" data-eye-gap="${eyeGap}" data-eye-y="${eyeY}" data-eyewear="${s.eyewear}" data-snow-eyes="${snowInEyes}"><defs>${defs}</defs><ellipse class="elf-podium-contact" cx="160" cy="${sole+1}" rx="${52+Math.max(0,b)*4}" ry="5.5" fill="#263226" opacity=".55"/>${motionLayer('elf-motion',160,sole,motionLayer('elf-reaction',160,waist,silhouetteArt))}</svg>`;

return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${full?'0 0 320 530':'0 0 320 320'}" role="img" aria-label="Custom elf portrait" data-build="${s.build}" data-hair="${s.hair}" data-boots="${s.boots}" data-backdrop="${s.bg}" data-eyewear="${s.eyewear}" data-facial-hair="${s.facialHair}" data-freckles="${s.freckles}" data-earrings="${s.earrings}" data-held="${s.held}" data-top="${s.outfit}" data-bottom="${s.trousers}" data-top-colour="${s.outfitColor}" data-bottom-colour="${s.bottomColor}" data-full-outfit="${s.fullOutfit}" data-full-colour="${s.fullColor}" data-silhouette="${s.silhouette}" data-height="${s.height}" data-cheek="${cheek}" data-belly="${belly}" data-thigh="${thigh}" data-arm="${upper}" data-ankle="${ankleW}" data-sole="${sole}" data-eye-gap="${eyeGap}"><defs>${defs}</defs>${backdrop}<g clip-path="${g(full?'frame':'portrait')}">${scene}${snow}${window.ElfTeamFlag?.pole(teamFlag,full,false,sole)||""}${full?e(160,sole+7,65+Math.max(0,b)*6,8,shade(bg,-55)) : ''}${silhouetteArt}</g>${full?'':c(160,160,153,'none','#fff4dc',1.3)}</svg>`;
}

window.ElfAvatar=Object.freeze({normalize,clothingItem:(v,field)=>['hat','outfit','boots','trousers','held','fullOutfit','outerwear'].includes(field)?avatar(normalize({...v,held:field==='held'?v.held:0,fullOutfit:field==='fullOutfit'?v.fullOutfit:0,outerwear:field==='outerwear'?v.outerwear:0}),true,null,false,[],false,field):'',defaults:()=>({...initial}),snowCoverageSample:(v,flag)=>avatar(normalize(v),true,flag,true,[],true),portrait:(v,flag,hits)=>avatar(normalize(v),false,flag,false,hits),full:(v,flag,hits)=>avatar(normalize(v),true,flag,false,hits),gymPose:(v,expression=1,lift=false)=>avatar(normalize({...v,held:0,mouth:expression}),true,null,true,[],false,null,0,lift==='run'?'run':lift?'lift':true),playtestPose:(v,expression=1,eyes=0,flag=null,hits=[])=>{const s=normalize({...v,mouth:expression,eyes});return avatar(s,true,flag,true,hits);},celebration:(v,flag,variation=0,hits,ceremonyRank=0)=>{const s=normalize(v);s.mouth=[2,1,8,16][((variation%4)+4)%4];s.eyes=variation%3===0?4:0;if(flag?.design&&window.ElfTeamFlag?.normalize(flag.design))s.held=3;return avatar(s,true,flag,true,hits,false,null,ceremonyRank);}});})();
