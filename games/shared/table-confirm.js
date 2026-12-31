/* In-table confirmation and blank-tile picker for standalone practice games. */
(()=>{
let pending=false;
const style=document.createElement('style');style.textContent=`
.table-confirm{box-sizing:border-box;position:fixed;inset:0;margin:auto;width:min(92vw,360px);max-height:90dvh;padding:20px;border:3px solid #93744d;border-radius:12px;background:#fff3dc;color:#344e40;text-align:center;box-shadow:0 10px 30px #0008}
.table-confirm::backdrop{background:#141a22b5}
.table-confirm h2{font:700 21px/1.2 Georgia,serif;margin:0 0 12px}
.table-confirm p{font:500 14px/1.5 system-ui;margin:0 0 12px}
.table-confirm button{min-height:44px;padding:9px 12px;background:#426650;color:white;border:2px solid #274a38;border-radius:7px;font:650 14px system-ui}
.table-confirm button[data-cancel]{background:#eee0c7;color:#344e40;border-color:#987d58}
.table-confirm button:focus-visible{outline:3px solid #c98d29;outline-offset:2px}
.table-confirm-actions{display:flex;justify-content:center;gap:8px}
.table-letter-grid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:5px;margin:0 0 12px}
.table-letter-grid button{padding:3px;background:linear-gradient(#fff3d0,#d8b784);color:#4c3526;border-color:#ae9366;font-family:Georgia,serif;font-size:17px}`;
document.head.append(style);
function show(title,question,accept,letters=false){
 if(pending)return Promise.resolve(letters?null:false);pending=true;
 const previous=document.activeElement,d=document.createElement('dialog');d.className='table-confirm';d.setAttribute('aria-labelledby','table-confirm-heading');d.innerHTML='<h2 id="table-confirm-heading"></h2><p></p><div class="table-letter-grid"></div><div class="table-confirm-actions"></div>';
 d.querySelector('h2').textContent=title;d.querySelector('p').textContent=question;const actions=d.querySelector('.table-confirm-actions'),grid=d.querySelector('.table-letter-grid');if(!letters)grid.remove();
 return new Promise(resolve=>{
  const finish=v=>{if(!pending||!d.isConnected)return;pending=false;d.remove();previous?.focus({preventScroll:true});resolve(v)};
  const make=(where,label,value,cancel=false)=>{const b=document.createElement('button');b.type='button';b.textContent=label;if(cancel)b.dataset.cancel='';b.onclick=()=>finish(value);where.append(b);return b};
  if(letters)for(const l of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ')make(grid,l,l);
  const no=make(actions,'Cancel',letters?null:false,true);if(!letters)make(actions,accept,true);
  d.addEventListener('cancel',e=>{e.preventDefault();finish(letters?null:false)});document.body.append(d);d.showModal();no.focus();
 });
}
window.TableConfirm={ask:(title,question,accept)=>show(title,question,accept),letter:()=>show('Blank tile','Choose a letter for this tile.','',true)};
})();
