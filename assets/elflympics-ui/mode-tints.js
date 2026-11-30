/* Recolour only the face of the licensed original frosted button sprites. */
(async function(){
 const root=document.querySelector(".elf-frost-ui");if(!root)return;
 const base=new URL("./",document.currentScript.src);
 const load=async(src)=>{const i=new Image();i.src=src;await i.decode();const c=document.createElement("canvas");c.width=i.width;c.height=i.height;const x=c.getContext("2d");x.drawImage(i,0,0);return {c,x,data:x.getImageData(0,0,i.width,i.height)};};
 try{
  const css=getComputedStyle(root);
  const work=[["button","normal"],["hover","hover"],["pressed","pressed"]].map(async([state,red])=>{
   const raw=css.getPropertyValue("--frost-"+state).trim(),uri=raw.slice(4,-1).replace(/^["']|["']$/g,"");
   const [src,mask]=await Promise.all([load(uri),load(new URL("frost-red-"+red+".png",base).href)]);
   if(src.c.width!==mask.c.width||src.c.height!==mask.c.height)throw Error("Button mask size mismatch");
   for(const [kind,target,amount] of [["gold",[250,225,167],.52],["blue",[188,222,250],.45]]){
    const im=src.x.createImageData(src.c.width,src.c.height);im.data.set(src.data.data);
    for(let k=0;k<im.data.length;k+=4){
     const o=src.data.data,m=mask.data.data,delta=Math.max(...[0,1,2].map(i=>Math.abs(o[k+i]-m[k+i])));
     const weight=o[k+3]&&delta>5?Math.min(1,delta/180)*amount:0;
     if(weight)for(let i=0;i<3;i++)im.data[k+i]=Math.round(o[k+i]+(target[i]-o[k+i])*weight);
    }
    src.x.putImageData(im,0,0);
    root.style.setProperty("--frost-"+kind+"-"+state,'url("'+src.c.toDataURL()+'")');
   }
  });
  await Promise.all(work);root.dataset.modeTints="ready";
 }catch(e){console.error("Mode tint preparation failed",e);root.dataset.modeTints="failed";}
})();
