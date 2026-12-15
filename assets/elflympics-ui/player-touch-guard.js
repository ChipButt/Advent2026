/* Player-wide touch protection. Keep one-finger scrolling, game input and editable text intact. */
(function(){
'use strict';
const root=document.documentElement;
if(!root||root.dataset.elfPlayerTouchGuard==='1')return;
root.dataset.elfPlayerTouchGuard='1';
root.dataset.elfNativeSelectionGuard='1'; // The older game-only guard must not install twice.
const editable='textarea,input:not([type]),input[type="text"],input[type="search"],input[type="email"],input[type="url"],input[type="tel"],input[type="password"],input[type="number"],[contenteditable]:not([contenteditable="false"])';
const element=n=>n?.nodeType===1?n:n?.parentElement;
const canEdit=n=>!!element(n)?.closest(editable);
const style=document.createElement('style');
style.id='elfPlayerTouchGuard';
style.textContent='html,body,body *,body *::before,body *::after{-webkit-user-select:none!important;user-select:none!important;-webkit-touch-callout:none!important;-webkit-tap-highlight-color:transparent!important;}'+
'body :is('+editable+'),body :is('+editable+') *{-webkit-user-select:text!important;user-select:text!important;-webkit-touch-callout:default!important;}'+
':where(html,body,body *){touch-action:pan-x pan-y;}'+
'html{touch-action:pan-x pan-y;}';
(document.head||root).append(style);
function clearNativeSelection(){
 const selection=window.getSelection?.();
 if(!selection||selection.isCollapsed||canEdit(selection.anchorNode)||canEdit(selection.focusNode))return;
 selection.removeAllRanges();
 document.dispatchEvent(new Event('elf-native-selection-cleared'));
}
for(const type of ['selectstart','contextmenu'])document.addEventListener(type,e=>{
 if(!canEdit(e.target)){e.preventDefault();clearNativeSelection();}
},true);
document.addEventListener('dragstart',e=>{
 const el=element(e.target);
 if(el?.matches('img,canvas,svg')&&!el.closest('[draggable="true"]')&&!canEdit(el))e.preventDefault();
},true);
document.addEventListener('selectionchange',clearNativeSelection);
// Do not stop propagation or cancel single-touch events. Simultaneous game controls
// still receive their own pointer/touch events; only the browser's zoom default is blocked.
const preventZoom=e=>{if(e.cancelable)e.preventDefault();};
for(const type of ['touchstart','touchmove'])document.addEventListener(type,e=>{
 if(e.touches.length>1||(typeof e.scale==='number'&&e.scale!==1))preventZoom(e);
},{capture:true,passive:false});
for(const type of ['gesturestart','gesturechange','gestureend'])document.addEventListener(type,preventZoom,{capture:true,passive:false});
document.addEventListener('wheel',e=>{if(e.ctrlKey)preventZoom(e);},{capture:true,passive:false});
})();
