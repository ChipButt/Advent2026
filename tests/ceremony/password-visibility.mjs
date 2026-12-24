import {chromium,webkit} from 'playwright';
import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
const root=process.cwd(),origin='https://elfington.test',raw=fs.readFileSync('index.html','utf8'),app=fs.readFileSync('app.js','utf8');
const actualOpen=app.slice(app.indexOf('function openAuth('),app.indexOf('const entryInstructions='));
assert(actualOpen.includes('form.reset()'));
const shell=raw.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,match=>match.includes('password-visibility.js')?match:'');
const mime={'.html':'text/html','.css':'text/css','.js':'application/javascript','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2'};
for(const engine of [chromium,webkit]){
 const browser=await engine.launch({headless:true});
 try{
  const page=await browser.newPage({viewport:{width:390,height:745},isMobile:true,hasTouch:true});
  await page.route('**/*',async r=>{
   const url=new URL(r.request().url());if(url.origin!==origin)return r.abort();
   if(url.pathname==='/')return r.fulfill({contentType:'text/html',body:shell});
   const file=path.resolve(root,'.'+decodeURIComponent(url.pathname));if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return r.abort();
   return r.fulfill({contentType:mime[path.extname(file)]||'application/octet-stream',body:fs.readFileSync(file)});
  });
  await page.goto(origin+'/');await page.evaluate(()=>{document.documentElement.classList.add('elf-w3','elf-frost-ui');});
  await page.evaluate(source=>{const $=id=>document.getElementById(id),ready=true,state={},icon=()=>'',updateAuthControls=()=>{},saveAuthDraft=()=>{};window.fixtureOpenAuth=eval('('+source+')');},actualOpen);
  for(const id of ['authForm','recoveryForm','changePasswordForm']){
   const form=page.locator('#'+id),dialog=page.locator('#'+id.replace('Form','Dialog'));
   await dialog.evaluate(d=>d.showModal());
   const fields=form.locator('.password-visibility');assert.equal(await fields.count(),id==='authForm'?1:id==='recoveryForm'?2:3);
   for(let i=0;i<await fields.count();i++){
    const field=fields.nth(i),input=field.locator('input'),button=field.getByRole('button');
    assert.equal(await input.getAttribute('type'),'password');assert.equal(await button.getAttribute('aria-pressed'),'false');
    const autocomplete=await input.getAttribute('autocomplete'),required=await input.getAttribute('required'),min=await input.getAttribute('minlength');
    await input.fill('DummyExample123');
    const before=await input.boundingBox(),b=await button.boundingBox();assert(b&&b.width>=44&&b.height>=44);assert(b.x>=before.x&&b.x+b.width<=before.x+before.width+1);
    await button.tap();assert.equal(await input.getAttribute('type'),'text');assert.equal(await input.inputValue(),'DummyExample123');assert.equal(await button.getAttribute('aria-pressed'),'true');assert.match(await button.getAttribute('aria-label'),/^Hide /);
    assert.equal(await input.getAttribute('autocomplete'),autocomplete);assert.equal(await input.getAttribute('required'),required);assert.equal(await input.getAttribute('minlength'),min);
    await button.press('Space');assert.equal(await input.getAttribute('type'),'password');assert.equal(await input.inputValue(),'DummyExample123');assert.match(await button.getAttribute('aria-label'),/^Show /);
    await button.tap();
   }
   if(id==='authForm'){await page.evaluate(()=>window.fixtureOpenAuth('register'));assert.equal(await form.locator('input[name=password]').getAttribute('autocomplete'),'new-password');assert.equal(await form.locator('input[name=password]').getAttribute('type'),'password');await page.evaluate(()=>window.fixtureOpenAuth('login'));assert.equal(await form.locator('input[name=password]').getAttribute('autocomplete'),'current-password');}
   else await form.evaluate(f=>f.reset());
   for(const input of await form.locator('.password-visibility input').all())assert.equal(await input.getAttribute('type'),'password');
   for(const button of await form.locator('.password-visibility button').all())await button.tap();
   await dialog.evaluate(d=>d.close());await page.waitForFunction(id=>[...document.querySelectorAll('#'+id+' .password-visibility input')].every(i=>i.type==='password'),id);
  }
  console.log('PASS '+engine.name()+': six real password fields, touch and keyboard, reset/close/mode, autofill, preserved dummy entry');
 }finally{await browser.close();}
}