(()=>{"use strict";
const modes=['standalone','minimal-ui','window-controls-overlay','tabbed'];
const media=modes.map(mode=>window.matchMedia('(display-mode: '+mode+')'));
const dialog=document.getElementById('elfInstallDialog'),frame=document.getElementById('elfInstallFrame'),close=document.getElementById('elfInstallClose');
if(!dialog||!frame||!close)return;
const triggers=[...document.querySelectorAll('.elf-install-trigger')];
const isApp=()=>navigator.standalone===true||media.some(q=>q.matches);
function sync(){const installed=isApp();triggers.forEach(b=>{b.hidden=installed});if(installed&&dialog.open)dialog.close();}
function open(){if(isApp()||dialog.open)return;frame.src=document.documentElement.classList.contains('elfington-world')?'./install-guide-elfington.html?embedded=1&v=1':'./install-guide.html?embedded=1&v=2.5';dialog.showModal();close.focus();}
triggers.forEach(b=>b.addEventListener('click',open));
close.addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',()=>{try{frame.contentWindow.speechSynthesis?.cancel()}catch(e){}frame.removeAttribute('src');});
window.addEventListener('message',e=>{if(e.origin===location.origin&&e.source===frame.contentWindow&&['elf-install-close','elf-install-return'].includes(e.data?.type)&&dialog.open)dialog.close();});
media.forEach(q=>{if(q.addEventListener)q.addEventListener('change',sync);else if(q.addListener)q.addListener(sync);});
window.addEventListener('pageshow',sync);document.addEventListener('visibilitychange',sync);window.addEventListener('appinstalled',sync);sync();
})();