/* Shared artwork for shop, wardrobe and the unchanged companion play trajectories. */
(function(){
'use strict';
const balls=[
 ['classic','Classic Ball',0],['tennis','Tennis Ball',3],['football','Football',5],['candy','Candy Cane Ball',5],['basketball','Basketball',5],['pudding','Festive Pudding Ball',8],['gold','Golden Ball',10],['championship','Elflympics Championship Ball',15],
 ["snow","Snowball",2],
 ["beach","Beach Ball",4],
 ["golf","Golf Ball",4],
 ["eight","Pool 8 Ball",5],
 ["rainbow","Rainbow Ball",5],
 ["watermelon","Watermelon Ball",5],
 ["ladybird","Ladybird Ball",5],
 ["ginger","Gingerbread Ball",6],
 ["flake","Snowflake Ball",6],
 ["bauble","Christmas Bauble Ball",7],
 ["present","Christmas Present Ball",7],
 ["disco","Disco Ball",8],
 ["earth","Planet Earth Ball",8],
 ["moon","Moon Ball",8],
 ["crystal","Ice Crystal Ball",10],
 ["galaxy","Galaxy Ball",12]
].map(([key,name,price])=>Object.freeze({key,name,price,id:'toy:'+key+':fixed'}));
const byKey=Object.fromEntries(balls.map(b=>[b.key,b]));
function draw(ctx,key){
 if(!byKey[key])key='classic';
 const palettes={classic:['#ffad78','#e96a4d','#ba3c43'],tennis:['#eafb9a','#bfd947','#708c27'],football:['#fffdf0','#e5ebea','#8ca0a9'],candy:['#fffdf2','#f4e6d1','#b6a4aa'],basketball:['#ffc27d','#e88a3d','#a44127'],pudding:['#c99164','#79523b','#3b2627'],gold:['#fff5b5','#dcad3e','#88571a'],championship:['#b8eff6','#267e9a','#133e65'],snow:["#fff","#e6f1f7","#99b9cd"],beach:["#fff","#f8e9cf","#ba9e76"],golf:["#fff","#e4ebeb","#a5b3bd"],eight:["#646b80","#242b3a","#080e1a"],rainbow:["#fff","#f2e1dd","#a497a4"],watermelon:["#9ed878","#51a35a","#20563c"],ladybird:["#ff8576","#d33e40","#842735"],ginger:["#f2bf83","#bb793f","#744127"],flake:["#c6f5ff","#5dbbd8","#245a9b"],bauble:["#ff9394","#bd294b","#741c3f"],present:["#7ac591","#277d51","#154f3c"],disco:["#fff","#bbc8d6","#56617d"],earth:["#8cdefb","#3678bf","#153e7d"],moon:["#f0f0ec","#bbc0cb","#76798a"],crystal:["#d4ffff","#67d4ed","#377cad"],galaxy:["#9b83d9","#42337e","#171c42"]};
 const p=palettes[key],g=ctx.createRadialGradient(-3.8,-4.8,.5,1,2,13);g.addColorStop(0,p[0]);g.addColorStop(.55,p[1]);g.addColorStop(1,p[2]);
 function circle(x,y,r,fill,stroke,width=.55){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}}
 function path(d,fill,stroke,width=.7){const q=new Path2D(d);if(fill){ctx.fillStyle=fill;ctx.fill(q)}if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke(q)}}
 function shade(){const z=ctx.createRadialGradient(-3,-4,2,0,0,10.2);z.addColorStop(0,'#ffffff00');z.addColorStop(.6,'#ffffff00');z.addColorStop(1,'#10162939');circle(0,0,10,z);}
 ctx.save();circle(0,0,10,g);ctx.beginPath();ctx.arc(0,0,9.95,0,Math.PI*2);ctx.clip();
 switch(key){
 case 'classic':path('M-9 -3 Q-1 -8 8 -5 Q11 0 8 4 Q0 -1 -9 4Z','#f9e1a2','#cba451',.55);break;
 case 'tennis':path('M-8 -9 C1 -8 5 -4 2 0 S-1 7 7 10',null,'#728c28',1.9);path('M-8 -9 C1 -8 5 -4 2 0 S-1 7 7 10',null,'#f7ffe5',1.25);for(let i=0;i<36;i++){let a=i*2.4,r=Math.sqrt(i/36)*8.7;circle(Math.cos(a)*r,Math.sin(a)*r,.18,i%2?'#fff7':'#657b2440')}break;
 case 'football':{const panels=['M-2 -3 L2.3 -4.3 5 -1.1 2.7 3 -2 2.4Z','M-10 -5 L-6.6 -6.7 -5 -3.5 -7.2 -.2 -10 .8Z','M4.7 -9 L9.3 -6.1 8 -2.8 5 -1.1 2.3 -4.3Z','M-7.5 8 L-3.1 5.5 .9 8.9 .1 12Z','M9.6 5.4 L5.3 4.4 2.7 3 1.2 7.7 5.9 10Z'];for(const d of panels)path(d,'#243449','#52616b',.38);path('M-2 -3 L-5 -3.5 M-2 2.4 L-3.1 5.5 M5 -1.1 L8 -2.8 M-7.2 -.2 L-6.3 4.8 M2.7 3 L5.3 4.4 M.9 8.9 L1.2 7.7',null,'#77888c',.5);break;}
 case 'candy':for(let i=-2;i<=2;i++){let x=i*8;path('M'+(x-8)+' -12 Q'+(x+1)+' -7 '+(x+1)+' 0 T'+(x+10)+' 12 L'+(x+5)+' 12 Q'+(x-3)+' 7 '+(x-4)+' 0 T'+(x-13)+' -12Z','#c72c46');path('M'+(x-7)+' -12 Q'+(x+2)+' -7 '+(x+2)+' 0 T'+(x+11)+' 12',null,'#f3a19a',.45);}break;
 case 'basketball':for(let i=0;i<52;i++){let a=i*2.399,r=Math.sqrt(i/52)*9;circle(Math.cos(a)*r,Math.sin(a)*r,.22,i%2?'#743b3266':'#ffd0a088')}path('M-10 0 Q0 -2 10 0 M0 -10 Q2 0 0 10 M-8 -7 Q-2 0 -8 7 M8 -7 Q2 0 8 7',null,'#5a302a',.85);break;
 case 'pudding':for(let i=0;i<18;i++){let a=i*2.4,r=Math.sqrt(i/18)*8.4;circle(Math.cos(a)*r,Math.sin(a)*r,.43,i%3===0?'#db9f69':'#482b2a')}path('M-11 -4 L-11 -11 H11 V-5 Q8 -2 6 -4 Q4 1 2 -2 Q0 -5 -2 -1 Q-4 2 -6 -2 Q-9 0 -11 -4Z','#fff4df','#d9bba0',.35);path('M0 -7 Q-6 -11 -7 -6 L-4 -5 -1 -6 M0 -7 Q5 -11 7 -7 L5 -4 1 -6','#307a47','#245338',.4);circle(-1,-6.7,1.15,'#d43b42','#8b3035',.3);circle(1,-6.6,1,'#df5251');break;
 case 'gold':path('M-10 -1 Q0 -8 10 -1 Q0 5 -10 -1 M-8 6 Q0 2 8 6',null,'#fff0a1',.75);path('M0 -6 L1.5 -1.8 6 -1.5 2.5 1.3 3.5 5.5 0 3 -3.5 5.5 -2.5 1.3 -6 -1.5 -1.5 -1.8Z','#fff0a6','#9c6423',.45);break;
 case 'championship':path('M-11 -5 Q0 -8 11 -5 L11 5 Q0 8 -11 5Z','#f1e9c9','#cfa953',.45);circle(0,0,5.5,'#18466a','#d5b462',.6);path('M0 -4 L1.1 -1.4 4 -1.1 1.7 .7 2.4 3.5 0 1.9 -2.4 3.5 -1.7 .7 -4 -1.1 -1.1 -1.4Z','#f6d67c');path('M-9 -8 L-6 -6 M6 6 L9 8',null,'#f8f5df',.7);break;
 case 'snow':for(let i=0;i<45;i++){let t=i*2.399,r=Math.sqrt(i/45)*9;circle(Math.cos(t)*r,Math.sin(t)*r,.2+i%4*.1,i%3?'#ffffff9c':'#a9c6d74d')}break;
 case 'beach':for(let i=0;i<6;i++){ctx.save();ctx.rotate(i*Math.PI/3);path('M0 -4 Q7 -7 12 -1 L10 10 Q2 4 0 -4Z',['#e84351','#fff4de','#f2c84c','#fff4de','#347bc1','#fff4de'][i]);ctx.restore()}circle(0,-4,1.9,'#fff5db','#c7c4b7');break;
 case 'golf':for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){let u=i*2.1+(j%2)*1,v=j*2.1;if(u*u+v*v<89){circle(u,v,.65,'#abbec842','#a5b2bd',.18);path('M'+(u-.4)+' '+(v+.3)+'q.4 .5 .8 0',null,'#fff',.23)}}break;
 case 'eight':circle(0,0,5.2,'#fffdf0','#bbc6cc');ctx.fillStyle='#18202c';ctx.font='bold 8px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('8',0,.4);break;
 case 'rainbow':for(let i=0;i<7;i++){let y=i*3.2-13;path('M-12 '+y+' Q0 '+(y-6)+' 12 '+y+' L12 '+(y+3.3)+' Q0 '+(y-2.7)+' -12 '+(y+3.3)+'Z',['#dd4358','#f29541','#f1cc51','#62b77d','#4ca3dc','#5555b2','#aa6bce'][i])}break;
 case 'watermelon':for(let i=-2;i<=2;i++){let u=i*6;path('M'+(u-1)+' -12 Q'+(u+5)+' -5 '+(u+2)+' 0 T'+(u-1)+' 12',null,'#245e3d',1.8);path('M'+(u+1)+' -12 Q'+(u+6)+' -5 '+(u+4)+' 0 T'+(u+1)+' 12',null,'#a1cc69',.4)}break;
 case 'ladybird':path('M-10 -6 Q0 -12 10 -6 L7 -3 Q0 -5 -7 -3Z','#252c34');path('M0 -6 Q1 0 0 10',null,'#35252d',.65);for(const [u,v,r] of [[-5,-2,1.5],[4,-1,1.6],[-3,4,1.7],[5,5,1.3]])circle(u,v,r,'#292834');break;
 case 'ginger':for(let i=0;i<18;i++){let t=i*2.4,r=Math.sqrt(i/18)*9;circle(Math.cos(t)*r,Math.sin(t)*r,.25,'#78402166')}circle(-3,-2,.8,'#fff1df');circle(3,-2,.8,'#fff1df');path('M-4 2 Q0 6 4 2 M-10 -6 Q-8 -8 -6 -6 T-2 -6 T2 -6 T6 -6 T10 -6',null,'#fff2df',.7);break;
 case 'flake':for(let i=0;i<6;i++){ctx.save();ctx.rotate(i*Math.PI/3);path('M0 0V-8 M-2 -5L0 -3 2 -5 M-1.4 -7L0 -5.6 1.4 -7',null,'#ecfdff',.65);ctx.restore()}break;
 case 'bauble':path('M-11 -3 Q0 0 11 -3 M-11 3 Q0 6 11 3',null,'#f8d485',1.2);for(let i=-2;i<=2;i++){let u=i*4;path('M'+u+' -2l1 2 -1 2 -1 -2Z','#ffe8aa')}break;
 case 'present':path('M-2 -12 Q1 0 -2 12 L2 12 Q5 0 2 -12Z','#e7bf55');path('M-12 -2Q0 1 12 -2V2Q0 5 -12 2Z','#e7bf55');path('M0 0Q-7 -6 -6 -1Q-5 2 0 0Q7 -6 6 -1Q5 2 0 0Z','#f8dd89','#a87824',.5);break;
 case 'disco':for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){let u=i*2.5,v=j*2.5;if(u*u+v*v<120){ctx.fillStyle=['#eef6fb','#b7c8dd','#7286a3','#fff','#9ba7c4'][Math.abs(i*13+j*19)%5];ctx.fillRect(u-1.15,v-1.15,2.3,2.3);}}path('M-5 -9l.5 2 2 .5 -2 .5 -.5 2 -.5 -2 -2 -.5 2 -.5Z','#fff');break;
 case 'earth':path('M-8 -7L-4 -9 -1 -6 -3 -4 -2 -2 -5 -1 -6 1 -8 -3Z M-4 1L0 1 2 4 -1 8 -3 9 -2 5Z M3 -7L8 -7 10 -3 7 1 4 -2 1 -3Z M5 4L9 3 10 7 6 8Z','#78b96d','#397849',.35);path('M-10 -9Q-3 -7 5 -9 M1 9Q5 7 10 8',null,'#f9ffff',.85);break;
 case 'moon':for(const [u,v,r] of [[-5,-4,2.5],[3,-5,1.6],[5,2,2.3],[-2,3,2.7],[-6,5,1.2],[3,7,1]]){circle(u,v,r,'#8a94a4','#e0e3e9',.45);circle(u+.4,v+.4,r*.73,'#a5adb9')}break;
 case 'crystal':for(const [p,f] of [['M-11 -5L-4 -10 0 -4 -5 1Z','#d4fcff'],['M0 -4L8 -7 10 2 2 4Z','#63cce8'],['M-5 1L0 -4 2 4 -4 9Z','#97edf4'],['M2 4L10 2 6 10 -4 9Z','#397cb4']])path(p,f,'#c8f5ff',.35);break;
 case 'galaxy':path('M-10 5Q-7 -8 0 -2T10 -5',null,'#c06ed8',3);path('M-10 4Q-7 -5 0 -1T10 -4',null,'#7fa4e9',1.1);for(let i=0;i<30;i++){let t=i*2.4,r=Math.sqrt(i/30)*9.2;circle(Math.cos(t)*r,Math.sin(t)*r,i%7===0?.45:.17,i%3===0?'#ffe8bd':'#fff')}break;

 }
 shade();ctx.globalAlpha=.55;ctx.save();ctx.translate(-3.4,-5.1);ctx.rotate(-.45);ctx.beginPath();ctx.ellipse(0,0,2.5,1,0,0,Math.PI*2);ctx.fillStyle='#fff9e8';ctx.fill();ctx.restore();ctx.globalAlpha=1;ctx.restore();circle(0,0,10,null,key==='classic'?'#853746':p[2],.65);
 }
 function art(host,key){const c=document.createElement('canvas');c.width=c.height=160;c.setAttribute('aria-hidden','true');c.style.cssText='width:100%;height:100%;max-width:100%;max-height:100%;object-fit:contain';const ctx=c.getContext('2d');if(ctx){ctx.translate(80,80);ctx.scale(6.5,6.5);draw(ctx,key)}host.append(c);return c;}
 window.ElfToyBalls=Object.freeze({balls:Object.freeze(balls),draw,art,byKey});
})();
