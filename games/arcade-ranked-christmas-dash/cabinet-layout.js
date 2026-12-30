/* Shared gesture helper supplies pointer/sound/skinning and legacy full-screen
 * inline positions. This cabinet reserves a real fixed deck. Its layout must
 * survive both the initial deferred scripts and later async asset/host boot. */
(()=>{
 if(document.documentElement.dataset.eaGame!=='christmas-dash')return;
 const shell=document.querySelector('#game');
 const props=['position','right','bottom','left','top'];
 function normalize(){
  const legend=document.querySelector('.mobileActions .ea-key-legend');
  if(legend)shell.append(legend);
  for(const button of document.querySelectorAll('.mobileActions button[data-action]')){
   for(const prop of props)if(button.style.getPropertyValue(prop))button.style.removeProperty(prop);
  }
 }
 normalize();
 const dock=document.querySelector('.mobileActions');
 if(dock)new MutationObserver(normalize).observe(dock,{subtree:true,attributes:true,attributeFilter:['style'],childList:true});
 window.addEventListener('load',normalize,{once:true});
})();
