// Run with the local app on port 3000. Only external account services are mocked.
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const {chromium}=await import(process.env.REPOSHELF_PLAYWRIGHT_MODULE || 'playwright');
const browser=await chromium.launch({headless:true,executablePath:process.env.REPOSHELF_CHROMIUM_PATH,args:['--no-sandbox']});
const base=process.env.REPOSHELF_STUDIO_TEST_URL || 'http://127.0.0.1:3000';
const out=process.env.REPOSHELF_GAMEDEV_SCREENSHOTS;
try {
 const context=await browser.newContext({viewport:{width:1280,height:960},serviceWorkers:'block',permissions:['clipboard-read','clipboard-write']});
 await context.route('**/api/**',r=>r.fulfill({json:{enabled:false,user:null,items:[]}}));
 await context.addInitScript(()=>localStorage.setItem('reposhelf.analytics.consent.v2','no'));
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'/studio.html#gamedev');
 await page.locator('.gamedev-card').last().waitFor();
 assert.equal(await page.locator('.gamedev-card').count(),34);
 assert.equal(await page.locator('.gamedev-preview figcaption').count(),34);
 // Every canvas actually draws and advances, including entries reached by scrolling.
 if(out)await mkdir(out,{recursive:true});
 const canvases=await page.locator('[data-demo]').all();
 for(const canvas of canvases){
  await canvas.scrollIntoViewIfNeeded();await page.waitForTimeout(180);
  const before=await canvas.evaluate(c=>c.toDataURL());
  const key=await canvas.getAttribute('data-demo');
  await page.waitForTimeout(key==='pool'?1100:key==='fsm'?1700:key==='zfight'?800:550);
  let after=await canvas.evaluate(c=>c.toDataURL());
  // Discrete teaching stages deliberately hold still long enough to read.
  for(let attempt=0;after===before&&attempt<6;attempt++){await page.waitForTimeout(400);after=await canvas.evaluate(c=>c.toDataURL())}
  assert.ok(before!==after,`${key} animates in view`);
  assert.ok(await canvas.evaluate(c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v>0)),`${key} is not blank`);
  if(out)await canvas.screenshot({path:`${out}/${key}.png`});
 }
 const offscreen=await canvases[0].evaluate(c=>c.toDataURL());await page.waitForTimeout(250);
 assert.equal(await canvases[0].evaluate(c=>c.toDataURL()),offscreen,'offscreen previews suspend');
 await page.locator('#gamedev-playback').click();
 const first=page.locator('[data-demo=raycasting]');await first.scrollIntoViewIfNeeded();
 const paused=await first.evaluate(c=>c.toDataURL());await page.waitForTimeout(250);
 assert.equal(await first.evaluate(c=>c.toDataURL()),paused,'pause holds the current frame');
 await page.locator('[data-replay=raycasting]').click();
 const reset=await first.evaluate(c=>c.toDataURL());await page.waitForTimeout(200);
 assert.equal(await first.evaluate(c=>c.toDataURL()),reset,'replay while paused resets without restarting motion');
 await page.locator('#gamedev-playback').click();await first.scrollIntoViewIfNeeded();await page.waitForTimeout(250);
 assert.notEqual(await first.evaluate(c=>c.toDataURL()),reset,'play resumes');
 const prompt=page.locator('#term-raycasting .gamedev-prompt code');
 await page.locator('#term-raycasting [data-copy]').click();
 assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),await prompt.textContent());
 await page.locator('#gamedev-tab-sound').click();assert.equal(await page.locator('#gamedev-controls').isVisible(),false);
 const hidden=await first.evaluate(c=>c.toDataURL());await page.waitForTimeout(250);
 assert.equal(await first.evaluate(c=>c.toDataURL()),hidden,'Sound subtab suspends previews');
 await page.locator('#gamedev-tab-sound').press('Home');assert.equal(await page.locator('#gamedev-tab-terms').getAttribute('aria-selected'),'true');
 await page.emulateMedia({reducedMotion:'reduce'});await first.scrollIntoViewIfNeeded();
 const still=await first.evaluate(c=>c.toDataURL());await page.waitForTimeout(250);
 assert.equal(await first.evaluate(c=>c.toDataURL()),still,'reduced motion stays still');
 assert.equal(await page.locator('#gamedev-playback').isDisabled(),true);
 await page.emulateMedia({reducedMotion:'no-preference'});await page.waitForTimeout(250);
 assert.notEqual(await first.evaluate(c=>c.toDataURL()),still,'motion preference changes are handled live');
 for(const width of [320,390,768,1440]){
  await page.setViewportSize({width,height:900});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`no horizontal overflow at ${width}px`);
 }
 await page.emulateMedia({reducedMotion:'reduce'});
 for(const canvas of canvases){await canvas.scrollIntoViewIfNeeded();if(out)await canvas.screenshot({path:`${out}/still-${await canvas.getAttribute('data-demo')}.png`})}
 if(out){await page.setViewportSize({width:1280,height:960});await page.locator('#studio-gamedev').screenshot({path:`${out}/desktop.png`});await page.setViewportSize({width:390,height:844});await page.locator('#term-raycasting').screenshot({path:`${out}/mobile-card.png`})}
 assert.deepEqual(errors,[],'no browser errors');
 console.log('PASS: 34 animated previews, captions, pause/replay, copy, keyboard tabs, live reduced motion and responsive layouts.');
} finally {await browser.close()}
