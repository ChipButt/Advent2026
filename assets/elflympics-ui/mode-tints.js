/* All button tints use the original ice-blue sprite. The red reference is a
   face mask only; no red pixels are copied into other colour variants. */
(async function(){
 const root=document.querySelector(".elf-frost-ui");if(!root)return;
 const base=new URL("./",document.currentScript.src);
 const load=async(src)=>{const i=new Image();i.src=src;await i.decode();const c=document.createElement("canvas");c.width=i.width;c.height=i.height;const x=c.getContext("2d");x.drawImage(i,0,0);return {c,x,data:x.getImageData(0,0,c.width,c.height)};};
 function tintPixel(r,g,b,a,mr,mg,mb,kind){
  if(!a)return [r,g,b,a];
  const delta=Math.max(Math.abs(r-mr),Math.abs(g-mg),Math.abs(b-mb));
  if(delta<=3)return [r,g,b,a];
  const w=Math.min(1,(delta-3)/70),light=(r+g+b)/3;
  const neutral=light*.82+16;
  const target=kind==="disabled"?[neutral,neutral,neutral]:
   kind==="green"?[Math.max(24,Math.min(85,mr*.24)),Math.max(65,Math.min(178,mr*.62)),Math.max(32,Math.min(105,mr*.32))]:
   kind==="gold"?[250,225,167]:[188,222,250];
  const blend=w*(kind==="gold"?.67:kind==="blue"?.58:1);
  return [Math.round(r+(target[0]-r)*blend),Math.round(g+(target[1]-g)*blend),Math.round(b+(target[2]-b)*blend),a];
 }
 try{
  const css=getComputedStyle(root);
  const work=[["button","normal"],["hover","hover"],["pressed","pressed"]].map(async([state,red])=>{
   const raw=css.getPropertyValue("--frost-"+state).trim(),uri=raw.slice(4,-1).replace(/^["']|["']$/g,"");
   const [src,mask]=await Promise.all([load(uri),load(new URL("frost-red-"+red+".png",base).href)]);
   if(src.c.width!==mask.c.width||src.c.height!==mask.c.height)throw Error("Button mask size mismatch");
   for(const kind of ["gold","blue","green",...(state==="button"?["disabled"]:[])]){
    const im=src.x.createImageData(src.c.width,src.c.height),o=src.data.data,m=mask.data.data;
    for(let k=0;k<im.data.length;k+=4)im.data.set(tintPixel(o[k],o[k+1],o[k+2],o[k+3],m[k],m[k+1],m[k+2],kind),k);
    src.x.putImageData(im,0,0);
    const key=kind==="disabled"?"--frost-disabled":kind==="green"?"--frost-green-"+red:"--frost-"+kind+"-"+state;
    root.style.setProperty(key,'url("'+src.c.toDataURL()+'")');
   }
  });
  await Promise.all(work);root.dataset.modeTints="ready";
 }catch(e){console.error("Mode tint preparation failed",e);root.dataset.modeTints="failed";}
})();
