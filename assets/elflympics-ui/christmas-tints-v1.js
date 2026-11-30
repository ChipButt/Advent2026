/* Christmas variants: recolour saturated face pixels only; preserve alpha and neutral white snow. */
(async()=>{
 const root=document.querySelector(".elf-frost-ui");if(!root)return;
 const base=new URL("./",document.currentScript.src);
 const load=async(src)=>{const img=new Image();img.src=src;await img.decode();const c=document.createElement("canvas");c.width=img.width;c.height=img.height;const x=c.getContext("2d");x.drawImage(img,0,0);return {c,x,data:x.getImageData(0,0,c.width,c.height)};};
 const css=getComputedStyle(root);
 const unwrap=v=>v.trim().slice(4,-1).replace(/^["']|["']$/g,"");
 function render(src,kind,button=false){
  const im=src.x.createImageData(src.c.width,src.c.height);im.data.set(src.data.data);
  const targets={green:[37,128,72],red:[179,48,68],gold:[191,141,51]};
  const target=targets[kind];
  for(let k=0;k<im.data.length;k+=4){
   const [r,g,b,a]=im.data.subarray(k,k+4);if(!a)continue;
   const chroma=Math.max(r,g,b)-Math.min(r,g,b);
   const weight=button?(r>g+12&&r>b+10?Math.min(1,(r-Math.max(g,b)-12)/40):0):(b>r+9&&chroma>17?Math.min(1,(b-r-9)/42)*.8:0);
   if(!weight)continue;
   const light=(r+g+b)/3;const mix=button?Math.max(.36,Math.min(1.65,light/103)):1;
   for(let i=0;i<3;i++){const desired=button?target[i]*mix:Math.min(255,target[i]+Math.max(0,light-110)*.76);im.data[k+i]=Math.round(im.data[k+i]+(desired-im.data[k+i])*weight);}
  }
  src.x.putImageData(im,0,0);return 'url("'+src.c.toDataURL()+'")';
 }
function renderPanel(src,kind){
 const im=src.x.createImageData(src.c.width,src.c.height);im.data.set(src.data.data);
 const targets={green:[119,189,136],red:[224,142,148],gold:[213,165,64]};
 const target=targets[kind],w=src.c.width,h=src.c.height,original=src.data.data;
 // Find the actual lower snow-cap outline separately for each column.
 // No rectangular exclusions: the spaces between and around icicles are face pixels.
 const cap=new Int16Array(w);
 for(let x=0;x<w;x++){
  cap[x]=Math.round(h*26/192);
  for(let y=Math.round(h*18/192);y<=Math.round(h*35/192);y++){
   const i=(y*w+x)*4;
   if(original[i+3]>150&&original[i]<135&&original[i+2]-original[i]>20){cap[x]=y;break;}
  }
 }
 for(let k=0;k<im.data.length;k+=4){
  const [r,g,b,a]=original.subarray(k,k+4);if(!a)continue;
  const x=(k/4)%w,y=Math.floor(k/4/w);
  if(y<=cap[x])continue;
  const chroma=b-r,light=(r+g+b)/3;
  // Strongly blue pixels are the original icicle outlines, icy trim and snowflakes.
  // Soft transitions preserve their antialiasing without leaving a pale square.
  const trimWeight=Math.max(0,Math.min(1,(chroma-26)/12));
  const darkWeight=Math.max(0,Math.min(1,(218-r)/45));
  const iceWeight=Math.max(trimWeight,darkWeight);
  const shade=(light-222)*.66;
  for(let j=0;j<3;j++){
   const face=Math.max(0,Math.min(255,target[j]+shade));
   im.data[k+j]=Math.round(face*(1-iceWeight)+original[k+j]*iceWeight);
  }
 }
 src.x.putImageData(im,0,0);return 'url("'+src.c.toDataURL()+'")';
}
 try{
  const jobs=["normal","hover","pressed"].map(async state=>{const src=await load(new URL("frost-red-"+state+".png",base).href);root.style.setProperty("--frost-green-"+state,render(src,"green",true));});
  const panel=await load(unwrap(css.getPropertyValue("--frost-panel")));for(const kind of ["green","red","gold"])root.style.setProperty("--frost-panel-"+kind,renderPanel(panel,kind));
  await Promise.all(jobs);root.dataset.christmasTints="ready";
 }catch(e){console.warn("Christmas variants unavailable",e);}
})();