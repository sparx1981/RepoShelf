// Browser integration: real Studio and collection controllers, fixture account/storage.
import assert from 'node:assert/strict';
import {mkdir,readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.REPOSHELF_PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({headless:true,executablePath:process.env.REPOSHELF_CHROMIUM_PATH,args:['--no-sandbox']});
const base=process.env.REPOSHELF_STUDIO_TEST_URL||'http://127.0.0.1:3000',out=process.env.REPOSHELF_STYLES_SCREENSHOTS;
const user={id:'00000000-0000-0000-0000-000000000002',name:'Style tester',githubConnected:true,providers:['github']};
const saves=new Map(),boards=[{id:'00000000-0000-4000-8000-000000000001',name:'Website',description:'Style references',items:[]}];
let signedIn=true,failSave=false,failList=false,saveWrites=0,paged=false;
const snapshot=id=>({id,repo:{name:id==='ss:styles/stripe'?'Stripe':'GitHub',category:'Style',source:'styles'}});
try{
 const context=await browser.newContext({viewport:{width:1280,height:960},serviceWorkers:'block'});
 for(const file of ['collection-prompts.js','collection-boards.js','collection-prompts.css','collection-boards.css'])await context.route('**/'+file,async r=>r.fulfill({contentType:file.endsWith('.css')?'text/css':'text/javascript',body:await readFile(new URL('../dist/'+file,import.meta.url),'utf8')}));
 await context.addInitScript(()=>localStorage.setItem('reposhelf.analytics.consent.v2','no'));
 await context.route('**/api/**',async route=>{
  const req=route.request(),url=new URL(req.url()),body=req.postDataJSON(),method=req.method();
  const ok=data=>route.fulfill({json:data});
  if(url.pathname==='/api/auth')return ok({enabled:true,user:signedIn?user:null,legal:{active:false,required:false}});
  if(url.pathname==='/api/prompts')return ok({allowed:true});
  if(url.pathname!=='/api/collection')return ok({items:[]});
  if(!signedIn)return route.fulfill({status:401,json:{error:{message:'Sign in required.'}}});
  if(url.searchParams.get('action')==='boards'){
   if(method==='PUT'){const b={id:'00000000-0000-4000-8000-000000000002',name:body.name,description:'',items:[]};boards.push(b);return ok({id:b.id})}
   const id=url.searchParams.get('board');return ok(id?{board:{...boards.find(b=>b.id===id),items:boards.find(b=>b.id===id).items.map(id=>({id,snapshot:saves.get(id)?.repo}))}}:{boards});
  }
  if(url.searchParams.get('action')==='board-items'){
   const b=boards.find(b=>b.id===body.board);assert.ok(saves.has(body.id),'board membership requires a saved item');
   b.items=body.present?[...new Set([...b.items,body.id])]:b.items.filter(id=>id!==body.id);return ok({present:body.present});
  }
  if(method==='GET'){
   if(failList){failList=false;return route.fulfill({status:503,json:{error:{message:'Try again.'}}})}
   // Exercise saved resources appearing after a cursor, not just the first page.
   if(url.searchParams.get('cursor')){paged=true;return ok({items:[...saves.values()],nextCursor:null})}
   return ok({items:[],nextCursor:'ss:siteshelf/last'});
  }
  saveWrites++;
  if(failSave){failSave=false;return route.fulfill({status:503,json:{error:{message:'Save unavailable. Try again.'}}})}
  await new Promise(r=>setTimeout(r,80));
  if(method==='PUT')saves.set(body.id,snapshot(body.id));else {saves.delete(body.id);for(const b of boards)b.items=b.items.filter(id=>id!==body.id)}
  return ok({id:body.id,liked:method==='PUT'});
 });
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'/studio.html#styles/stripe');await page.locator('#styles-dialog[open]').waitFor();
 assert.equal(await page.locator('#styles-dialog-title').textContent(),'Stripe');
 const detailSave=page.locator('#styles-detail [data-style-save]');
 await detailSave.click();await page.waitForFunction(()=>document.querySelector('#styles-detail [data-style-save]').textContent==='Saved · remove');
 assert.ok(saves.has('ss:styles/stripe'));assert.ok(paged);
 assert.equal(await page.locator('#styles-grid [data-style-save=stripe]').textContent(),'Saved · remove');
 assert.equal(await page.locator('[data-style-collection]').isVisible(),true);
 await page.reload();await page.waitForFunction(()=>document.querySelector('#styles-detail [data-style-save]')?.textContent==='Saved · remove');
 await page.locator('#styles-dialog .close').click();await page.waitForTimeout(350);assert.equal(new URL(page.url()).hash,'#styles');
 await page.locator('#styles-search').fill('github');
 failSave=true;await page.locator('#styles-grid [data-style-save=github]').click();
 await page.waitForFunction(()=>document.querySelector('#studio-status').textContent.includes('Save unavailable'));
 assert.equal(await page.locator('#styles-grid [data-style-save=github]').textContent(),'Add to My collection');
 const before=saveWrites;
 await page.locator('#styles-grid [data-style-save=github]').evaluate(b=>{b.click();b.click()});
 await page.waitForFunction(()=>document.querySelector('#styles-grid [data-style-save=github]').textContent==='Saved · remove');
 assert.equal(saveWrites,before+1,'duplicate clicks make one write');
 // Comparison Close must work without a current individual style.
 await page.locator('#styles-search').fill('');
 await page.locator('[data-cmp=github]').check();await page.locator('[data-cmp=stripe]').check();
 await page.locator('[data-cmp-go]').click();await page.locator('#styles-detail [data-act=close]').click();
 assert.equal(await page.locator('#styles-dialog').evaluate(d=>d.open),false);
 // Guest save opens the existing sign-in flow, without writing.
 signedIn=false;await page.reload();await page.locator('#styles-search').fill('stripe');const guestWrites=saveWrites;
 await page.locator('#styles-grid [data-style-save=stripe]').click();await page.locator('#account[open]').waitFor();assert.equal(saveWrites,guestWrites);
 signedIn=true;
 if(out){await mkdir(out,{recursive:true});await page.goto(base+'/studio.html#styles');await page.reload();await page.locator('#styles-search').fill('stripe');await page.locator('#styles-grid').screenshot({path:out+'/style-card.png'})}
 // Collection host fixture supplies the app's DOM contract. Both controllers and CSS are production files.
 await context.route('**/collection-fixture',r=>r.fulfill({contentType:'text/html',body:`<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/collection-prompts.css"><link rel="stylesheet" href="/collection-boards.css"></head><body><main style="max-width:1000px;margin:30px auto;padding:16px"><div id="collection-tabs"><button class="active" data-collection-mode="all">All saved</button><button data-collection-mode="boards">Boards</button></div><div id="grid"></div><section id="saved-prompts" class="saved-prompts"></section></main><script>window.RepoAccount={user:${JSON.stringify(user)},request:async(path,options)=>{const r=await fetch(path,options),d=await r.json();if(!r.ok)throw Object.assign(Error(d.error?.message),{status:r.status});return d}};document.querySelectorAll('[data-collection-mode]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-collection-mode]').forEach(x=>x.classList.toggle('active',x===b))});</script><script src="/collection-prompts.js"></script><script src="/collection-boards.js"></script></body></html>`}));
 await page.goto(base+'/collection-fixture');
 const row=page.locator('[data-resource-id="ss:styles/stripe"]');await row.locator('[data-board-add]').waitFor();
 assert.equal(await row.locator('a').getAttribute('href'),'/studio.html#styles/stripe');
 await row.locator('[data-board-add]').click();await page.locator('#board-picker[open]').waitFor();assert.match(await page.locator('#board-picker-title').textContent(),/Stripe/);
 await page.locator('[data-pick-board]').check();await page.waitForFunction(()=>document.querySelector('[data-resource-id="ss:styles/stripe"] [data-board-add]').textContent==='On 1 board');
 await page.locator('[aria-label="New board name"]').fill('Design shortlist');await page.getByRole('button',{name:'Create and add',exact:true}).click();
 await page.waitForFunction(()=>document.querySelectorAll('[data-pick-board]:checked').length===2);
 await page.getByRole('button',{name:'Done',exact:true}).click();
 if(out)await page.locator('#saved-prompts').screenshot({path:out+'/saved-style.png'});
 await page.locator('[data-collection-mode=boards]').click();await page.locator('[data-board-open]').first().click();
 await page.waitForFunction(()=>document.querySelector('.board-items a')?.textContent==='Stripe');
 const boardLink=page.locator('.board-items a').first();assert.equal(await boardLink.getAttribute('href'),'/studio.html#styles/stripe');assert.equal(await boardLink.textContent(),'Stripe');
 await boardLink.click();await page.locator('#styles-dialog[open]').waitFor();assert.equal(await page.locator('#styles-dialog-title').textContent(),'Stripe');
 await page.locator('#styles-detail [data-style-save]').click();await page.waitForFunction(()=>document.querySelector('#styles-detail [data-style-save]').textContent==='Add to My collection');assert.ok(boards.every(b=>!b.items.includes('ss:styles/stripe')));
 // Failed collection reads are visible and retryable.
 failList=true;await page.goto(base+'/collection-fixture');await page.getByRole('button',{name:'Try again',exact:true}).click();await page.locator('[data-resource-id="ss:styles/github"] [data-board-add]').waitFor();
 for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:900});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`collection fits ${width}px`)}
 await page.goto(base+'/studio.html#styles/stripe');await page.locator('#styles-dialog[open]').waitFor();
 for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:900});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`Styles fits ${width}px`)}
 assert.deepEqual(errors,[]);console.log('PASS: Styles save/remove, refresh, pagination, guest/error/duplicate-click handling, comparison close, exact links, multi-board membership and responsive layout.');
}finally{await browser.close()}
