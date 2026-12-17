/* Shared artwork for shop, wardrobe and the unchanged companion play trajectories. */
(function(){
'use strict';
const balls=[
 ['classic','Classic Ball',0],['tennis','Tennis Ball',3],['football','Football',5],['candy','Candy Cane Ball',5],['basketball','Basketball',5],['pudding','Festive Pudding Ball',8],['gold','Golden Ball',10],['championship','Elflympics Championship Ball',15]
].map(([key,name,price])=>Object.freeze({key,name,price,id:'toy:'+key+':fixed'}));
const byKey=Object.fromEntries(balls.map(b=>[b.key,b]));
function draw(ctx,key){
 if(!byKey[key])key='classic';
 const palettes={classic:['#ffad78','#e96a4d','#ba3c43'],tennis:['#eafb9a','#bfd947','#708c27'],football:['#fffdf0','#e5ebea','#8ca0a9'],candy:['#fffdf2','#f4e6d1','#b6a4aa'],basketball:['#ffc27d','#e88a3d','#a44127'],pudding:['#c99164','#79523b','#3b2627'],gold:['#fff5b5','#dcad3e','#88571a'],championship:['#b8eff6','#267e9a','#133e65']};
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
 }
 shade();ctx.globalAlpha=.55;ctx.save();ctx.translate(-3.4,-5.1);ctx.rotate(-.45);ctx.beginPath();ctx.ellipse(0,0,2.5,1,0,0,Math.PI*2);ctx.fillStyle='#fff9e8';ctx.fill();ctx.restore();ctx.globalAlpha=1;ctx.restore();circle(0,0,10,null,key==='classic'?'#853746':p[2],.65);
 }
 function art(host,key){const c=document.createElement('canvas');c.width=c.height=160;c.setAttribute('aria-hidden','true');c.style.cssText='width:100%;height:100%;max-width:100%;max-height:100%;object-fit:contain';const ctx=c.getContext('2d');if(ctx){ctx.translate(80,80);ctx.scale(6.5,6.5);draw(ctx,key)}host.append(c);return c;}
 window.ElfToyBalls=Object.freeze({balls:Object.freeze(balls),draw,art,byKey});
})();
