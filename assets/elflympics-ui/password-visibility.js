(()=>{"use strict";
const bound=new WeakMap();
function attach(form){
 if(!form||bound.has(form))return;
 const fields=[...form.querySelectorAll(".password-visibility")].map(box=>{
  const input=box.querySelector("input"),button=box.querySelector("button"),label=button.dataset.passwordLabel;
  const setVisible=visible=>{
   input.type=visible?"text":"password";button.setAttribute("aria-pressed",String(visible));
   button.setAttribute("aria-label",(visible?"Hide ":"Show ")+label);
  };
  button.addEventListener("mousedown",e=>{if(document.activeElement===input)e.preventDefault();});
  button.addEventListener("click",()=>{setVisible(input.type==="password");});
  return ()=>setVisible(false);
 });
 const mask=()=>fields.forEach(hide=>hide());
 bound.set(form,mask);
 form.addEventListener("reset",mask);
 form.closest("dialog")?.addEventListener("close",e=>{if(!e.currentTarget.open)mask();},{once:form.id.startsWith("family")});
 mask();
}
window.elfAttachPasswordVisibility=attach;
window.elfMaskPasswords=form=>bound.get(form)?.();
for(const id of ["authForm","recoveryForm","changePasswordForm","familyManageForm","familyResetForm"])attach(document.getElementById(id));
})();