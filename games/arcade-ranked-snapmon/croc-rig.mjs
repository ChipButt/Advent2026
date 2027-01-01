// Editable source SVGs rasterized once for small, battery-efficient Canvas sprites.
const dir='./generated-croc-v2/';
const load=async file=>{const im=new Image();im.crossOrigin="anonymous";im.src=new URL(dir+file,import.meta.url).href;await im.decode();return im;};
const designs={};
export const crocReady=Promise.all(['regular','toxic'].map(async name=>{
 const [body,tail]=await Promise.all([load(`snapman-${name}-body.svg`),load(`snapman-${name}-tail.svg`)]);
 // Normalize the generated tail's resting curvature using actual alpha bounds.
 const strip=document.createElement('canvas');strip.width=320;strip.height=Math.round(320*tail.height/tail.width);const sc=strip.getContext('2d',{willReadFrequently:true});sc.drawImage(tail,0,0,strip.width,strip.height);
 const rgba=sc.getImageData(0,0,strip.width,strip.height).data,centers=[];
 for(let x=0;x<strip.width;x++){let lo=strip.height,hi=-1;for(let y=0;y<strip.height;y++)if(rgba[(y*strip.width+x)*4+3]>120){lo=Math.min(lo,y);hi=y;}centers.push(hi>=lo?(lo+hi)/2:(centers.at(-1)??strip.height/2));}
 const b=document.createElement('canvas');b.width=480;b.height=Math.round(480*body.height/body.width);b.getContext('2d').drawImage(body,0,0,b.width,b.height);
 // The top-view olive source is retained, but use a modest green highlight lift
 // on the miniature gameplay raster so the regular croc stays distinct in dark water.
 if(name==='regular')for(const cv of [b,strip]){const cx=cv.getContext('2d');const im=cx.getImageData(0,0,cv.width,cv.height);for(let i=0;i<im.data.length;i+=4){if(im.data[i+3]){const r=im.data[i],g=im.data[i+1],bl=im.data[i+2];im.data[i]=Math.min(255,r*1.21+8);im.data[i+1]=Math.min(255,g*1.60+10);im.data[i+2]=Math.min(255,bl*1.21+5);}}cx.putImageData(im,0,0);}
 designs[name]={body:b,tail:strip,centers};
}));
const frameCache=new Map(),FRAME_COUNT=24,SS=12,OW=24*SS,OH=11*SS;
function jaw(c,mutant,x0,x1,y,bite){
 const dark=mutant?'#11141b':'#202919',rim=mutant?'#3d3b38':'#656326',ivory=mutant?'#e4bf78':'#e5ddb0';
 c.save();c.lineJoin='round';c.lineWidth=.20;c.strokeStyle='#111810';
 c.beginPath();c.moveTo(x0,-y);c.quadraticCurveTo(x1-.9,-y*.65,x1-.19,-y*.56);c.quadraticCurveTo(x1+.23,0,x1-.19,y*.56);c.quadraticCurveTo(x1-.9,y*.65,x0,y);c.closePath();c.fillStyle=rim;c.fill();c.stroke();
 c.beginPath();c.moveTo(x0,-y*.77);c.quadraticCurveTo(x1-.48,-y*.44,x1-.42,0);c.quadraticCurveTo(x1-.48,y*.44,x0,y*.77);c.closePath();c.fillStyle=dark;c.fill();
 c.fillStyle=ivory;for(const side of [-1,1])for(let i=0;i<(mutant?4:3);i++){const tx=x1-.55-i*.38,ty=side*y*(.49+i*.08);c.beginPath();c.moveTo(tx-.16,ty);c.lineTo(tx+.18,ty);c.lineTo(tx+.04,ty-side*(mutant?.42:.28));c.closePath();c.fill();}c.restore();
}
function frame(name,k,res=SS){
 const key=name+':'+k+':'+res;if(frameCache.has(key))return frameCache.get(key);const art=designs[name];if(!art)return null;
 const mutant=name==='toxic',canvas=document.createElement('canvas');canvas.width=24*res;canvas.height=11*res;const c=canvas.getContext('2d');c.scale(res,res);c.translate(12,5.5);c.imageSmoothingEnabled=true;
 const phase=k/FRAME_COUNT*Math.PI*2,bodyW=mutant?11.5:10.8,bodyH=bodyW*art.body.height/art.body.width;
 const bodyX=mutant?-4.4:-4.1,bodyY=-bodyH/2,tailLen=mutant?5.25:5.0,seam=bodyX+.50;
 // Align narrow tail root to rear of the body. Animated distal sections follow
 // a wave while the root remains locked, so there is no seam gap or detachment.
 const tail=art.tail,w=tail.width,h=tail.height,tailH=mutant?2.21:1.68,col=tailLen/w,amp=mutant?1.35:1.03;
 for(let j=0;j<w;j+=4){let count=Math.min(5,w-j),u=1-(j+count/2)/w,center=art.centers[Math.min(w-1,j+2)],y=amp*Math.pow(u,1.35)*Math.sin(phase-2.9*u);c.drawImage(tail,j,0,count,h,seam-tailLen+j*col,y-center*tailH/h,count*col+.018,tailH);}
 // A narrow wake is always behind the stable tail joint, never over its art.
 c.save();c.globalAlpha=.6;c.strokeStyle='#8fcbc2';c.lineWidth=.10;c.lineCap='round';const tipY=amp*Math.sin(phase-2.9);for(const sign of [-1,1]){c.beginPath();c.moveTo(seam-tailLen-.22,tipY+sign*.46);c.quadraticCurveTo(seam-tailLen-.65,tipY+sign*.68,seam-tailLen-.96,tipY+sign*.78);c.stroke();}c.restore();
 // From directly overhead, raising the upper jaw shortens its visible length.
 // Draw the exposed lower jaw/cavity behind it, then the exact source torso
 // and eyes, followed by the compressed snout; no sliding body or extra legs.
 const bite=Math.pow(Math.max(0,Math.sin(phase*2+.15)),1.9),split=.71,backPx=Math.round(art.body.width*split),headX=bodyX+bodyW*split,tip=bodyX+bodyW,frontW=bodyW*(1-split),retreat=(mutant?.91:.68)*bite;
 if(bite>.08)jaw(c,mutant,headX-.25,tip-.09,mutant?1.28:.9,bite);
 c.drawImage(art.body,0,0,backPx,art.body.height,bodyX,bodyY,bodyW*split+.025,bodyH);
 c.drawImage(art.body,backPx-1,0,art.body.width-backPx+1,art.body.height,headX-.025,bodyY,frontW-retreat+.025,bodyH);
 if(mutant){
  // Precomposited toxic aura: neon-lime glow and defined bright silhouette,
  // plus a green light spill over the dark armour. No per-frame blur on phone.
  const glow=document.createElement('canvas');glow.width=canvas.width;glow.height=canvas.height;const g=glow.getContext('2d');
  const tint=document.createElement('canvas');tint.width=canvas.width;tint.height=canvas.height;const tx=tint.getContext('2d');tx.drawImage(canvas,0,0);tx.globalCompositeOperation='source-in';tx.fillStyle='#8dff23';tx.fillRect(0,0,tint.width,tint.height);
  const pulse=.85+.15*Math.sin(phase);g.save();g.shadowColor='#66ff00';g.shadowBlur=res*1.05*pulse;g.globalAlpha=.94;g.drawImage(tint,0,0);g.shadowBlur=res*.32;g.shadowColor='#b5ff2f';g.drawImage(tint,0,0);g.restore();
  // Create a 0.18-unit luminous rim beneath the original silhouette.
  g.globalAlpha=.88;const offset=res*.17;for(let i=0;i<8;i++){const a=i*Math.PI/4;g.drawImage(tint,Math.cos(a)*offset,Math.sin(a)*offset);}g.globalAlpha=1;g.drawImage(canvas,0,0);
  g.globalAlpha=.18+.06*Math.sin(phase);g.drawImage(tint,0,0);g.globalAlpha=1;
  frameCache.set(key,glow);return glow;
 }
 frameCache.set(key,canvas);return canvas;
}
export function buildCrocFrames(){for(const name of ['regular','toxic'])for(let k=0;k<FRAME_COUNT;k++)frame(name,k);}
export function drawRigCroc(c,x,y,d,t,powered=false,size=1){
 const name=powered?'toxic':'regular',f=frame(name,Math.floor(t*24)%FRAME_COUNT+0,size>8?30:SS);if(!f)return;
 c.save();c.translate(x,y);c.rotate(({0:-1,1:2,2:1,3:0}[d]??0)*Math.PI/2);c.scale(size*(powered?1.055:1),size*(powered?1.28:1.62));c.imageSmoothingEnabled=true;c.drawImage(f,-12,-5.5,24,11);c.restore();
}
