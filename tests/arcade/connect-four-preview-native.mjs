import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { replay, RULE_VERSION, result, newBoard, drop, opponentColumn, FORGIVING_EASY } from '../../games/arcade-connect-four/rules.mjs';
const { chromium,webkit }=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.CONNECT_FOUR_URL||'http://127.0.0.1:18766/games/arcade-connect-four/';
const out=process.env.CONNECT_FOUR_SCREENSHOTS||'/tmp/elfington-connect-four-proof';await mkdir(out,{recursive:true});
const fixtures=[
 {winner:2,columns:[4,0,1,4,6,6,0,3,4,1,0,3,6,6,2,5],text:'Computer wins'},
 {winner:1,columns:[1,2,6,4,4,1,4,4],text:'You win!'},
 {winner:0,columns:[3,6,0,0,4,5,3,5,1,2,2,2,0,5,4,6,3,5,1,1,4],text:'It’s a draw!'}
];
function proof(columns,level='easy'){return {version:RULE_VERSION,level,columns,ai_rules:FORGIVING_EASY};}
for(const f of fixtures){const p=replay(proof(f.columns));assert.equal(p.result.winner,f.winner);assert.deepEqual(p,replay(proof(f.columns)));assert.throws(()=>replay(proof([...f.columns,3])),/ended|Invalid proof/);}
assert.throws(()=>replay(proof([-1])),/Illegal/);assert.throws(()=>replay(proof([3,3,3,3,3,3,3])),/Illegal|ended/);
for(const [dr,dc,r,c] of [[0,1,0,0],[1,0,0,0],[1,1,0,0],[1,-1,0,6]]){const b=newBoard();for(let i=0;i<4;i++)b[r+i*dr][c+i*dc]=1;assert.equal(result(b).winner,1);}
let b=newBoard();for(const c of [0,1,2])b=drop(b,c,1).board;assert.equal(opponentColumn(b),3);
for(const name of ['chromium','webkit']){
 const browser=await ({chromium,webkit}[name]).launch({...(name==='chromium'&&process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
 for(const [width,height] of [[320,568],[390,844]]){
  const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(base);
  const ready=()=>page.locator('#board[data-phase=human]').waitFor({state:'visible'});
  await ready();assert.equal(await page.locator('.cell').count(),42);
  const fit=await page.evaluate(()=>({w:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight,viewportW:innerWidth,viewportH:innerHeight,controls:document.querySelector('.controls').getBoundingClientRect().bottom}));assert.ok(fit.w<=width&&fit.controls<=height&&fit.h<=height+2,JSON.stringify(fit));
  await page.locator('#sound').tap();assert.equal(await page.locator('#sound').getAttribute('aria-pressed'),'false');
  await page.locator('#help').tap();await page.locator('#helpClose').tap();assert.equal(await page.locator('dialog[open]').count(),0);
  await page.locator('#level').selectOption('easy');
  await page.keyboard.press('1');await ready();assert.equal(await page.locator('#board').getAttribute('data-moves'),'2');
  await page.locator('#new').tap();await page.locator('#resetCancel').tap();assert.equal(await page.locator('#board').getAttribute('data-moves'),'2');
  await page.locator('#new').tap();await page.locator('#resetConfirm').tap();assert.equal(await page.locator('#board').getAttribute('data-moves'),'0');
  await page.screenshot({path:out+`/${name}-${width}-empty.png`});
  for(const f of fixtures){
   for(const col of f.columns){await ready();await page.locator('#columns button').nth(col).tap();await page.waitForFunction(()=>['human','done'].includes(document.querySelector('#board').dataset.phase));}
   await page.locator('#resultDialog[open]').waitFor({state:'visible'});assert.equal(await page.locator('#resultTitle').textContent(),f.text);
   const expected=replay(proof(f.columns)),values=await page.locator('.cell').evaluateAll(els=>els.map(e=>Number(e.dataset.value)));assert.deepEqual(values,expected.board.flat());
   if(f.winner)assert.equal(await page.locator('.winner').count(),4);else assert.equal(values.filter(Boolean).length,42);
   await page.screenshot({path:out+`/${name}-${width}-result-${f.winner}.png`});await page.locator('#viewBoard').tap();
   await page.screenshot({path:out+`/${name}-${width}-board-${f.winner}.png`});await page.locator('#new').tap();
  }
  for(const id of ['wins','losses','draws'])assert.equal(await page.locator('#'+id).textContent(),'1');
  assert.deepEqual(errors,[]);console.log('PASS',name,width,'loss/win/draw, actual touch, keyboard, help, reset, sound, exact replay, fit');await context.close();
 }
 await browser.close();
}
