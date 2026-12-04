import assert from 'node:assert/strict';
import {readFile,writeFile,mkdtemp} from 'node:fs/promises';
import {tmpdir} from 'node:os';import {join} from 'node:path';import {pathToFileURL} from 'node:url';
const root=new URL('../dist/',import.meta.url);
const html=await readFile(new URL('studio.html',root),'utf8'),js=await readFile(new URL('studio.js',root),'utf8');
assert.match(html,/id="studio-tab-styles"[^>]*aria-controls="studio-styles"[^>]*>Styles</,'Styles tab exists');
for(const id of ['styles-search','styles-tier','styles-tag','styles-count','styles-grid','styles-dialog','styles-detail'])assert.ok(html.includes(`id="${id}"`),'missing '+id);
assert.match(js,/'styles'/,'router knows the styles tab');
const {STYLES,STYLE_SOURCES}=await import('../dist/studio/styles-data.mjs');
assert.equal(STYLES.length,105,'25 brand records plus 38 design systems and guides');
assert.equal(new Set(STYLES.map(r=>r.id)).size,STYLES.length,'unique ids');
const hex=/^#[0-9A-F]{6}$/i;
for(const r of STYLES){
 assert.ok(STYLE_SOURCES[r.tier],r.id+' has a valid source tier');
 assert.ok(r.colours.length>=2,r.id+' has colours');
 for(const c of r.colours){assert.match(c.hex,hex,r.id+' hex '+c.hex);assert.ok(c.name&&c.role,r.id+' colour name and role')}
 for(const k of ['bg','surface','text','primary','accent'])assert.match(r.preview[k],hex,r.id+' preview '+k);
 assert.ok(r.links.length>=1&&r.links.every(l=>/^https:\/\//.test(l.url)),r.id+' has https source links');
 assert.ok(r.notes.length>=1,r.id+' has notes');
 for(const k of ['spacing','radius','type'])for(const x of r.tokens?.[k]||[])assert.ok(x.n&&/^[0-9a-z.%/ ]+$/i.test(x.v),r.id+' token '+k+' '+x.v);
 assert.ok(!/logo (file|image|svg)/i.test(JSON.stringify(r.links)),'no logo files');
}
assert.ok(STYLES.filter(r=>r.tier==='official').length>=70,'official-tier records exist');
assert.ok(STYLES.filter(r=>r.tokens).length>=27,'design-system records carry tokens');
const src=(await readFile(new URL('studio/styles.mjs',root),'utf8')).replace("'/studio/styles-data.mjs'",JSON.stringify(pathToFileURL(new URL('studio/styles-data.mjs',root).pathname).href)).replace("'/studio/styles-preview.mjs'",JSON.stringify(pathToFileURL(new URL('studio/styles-preview.mjs',root).pathname).href));
const dir=await mkdtemp(join(tmpdir(),'styles-'));await writeFile(join(dir,'s.mjs'),src);
const {cssVariables,aiPrompt,readableOn}=await import(pathToFileURL(join(dir,'s.mjs')).href);
assert.equal(readableOn('#FFFFFF'),'#111111');assert.equal(readableOn('#000000'),'#FFFFFF');
const discord=STYLES.find(r=>r.id==='discord');
assert.match(cssVariables(discord),/--discord-blurple: #5865F2;/);
const prompt=aiPrompt(discord);
assert.match(prompt,/#5865F2/);assert.match(prompt,/do not use Discord's name, logo/);
assert.ok(!/merchandise|look and feel/.test(prompt),'logo and usage rules are not pushed into style prompts');
assert.match(aiPrompt(STYLES.find(r=>r.id==='vercel')),/sentence case/,'documented rules reach the prompt');
const gl=STYLES.find(r=>r.id==='gitlab');assert.match(cssVariables(gl),/--gitlab-space-8: 8px;/);assert.match(cssVariables(gl),/--gitlab-radius-md-default: 4px;/);assert.match(aiPrompt(gl),/Spacing scale: 0px, 1px/);
const pv=await import('../dist/studio/styles-preview.mjs');
{const gl=STYLES.find(r=>r.id==='gitlab'),m=pv.metrics(gl);assert.ok(m.spacing.length>5&&m.radius!=null,'metrics read real tokens');
const html=pv.mock(gl);assert.match(html,/font-family:/);assert.match(html,/border-radius:\d+px/);
assert.notEqual(pv.mock(gl).replace(/#[0-9A-F]{6}/gi,''),pv.mock(STYLES.find(r=>r.id==='discord')).replace(/#[0-9A-F]{6}/gi,''),'previews differ by more than colour');
const poppins=STYLES.find(r=>r.fonts[0]?.name==='Poppins');assert.ok(pv.fontPlan(poppins).real,'free Google fonts are shown as the real typeface');
const lic=STYLES.find(r=>r.fonts[0]?.name==='Gotham');assert.ok(lic&&!pv.fontPlan(lic).real&&/stands in|closest free match/.test(pv.fontPlan(lic).label),'licensed fonts are labelled as stand-ins');
const { MEASURED } = await import('../dist/studio/styles-measured.mjs');
const FREE_MATCHES = new Set(['DM Sans','EB Garamond','Figtree','Fira Sans','Fraunces','Geist','Hanken Grotesk','Hind','IBM Plex Sans','IBM Plex Serif','Inter','Karla','Lato','Libre Baskerville','Manrope','Mona Sans','Montserrat','Mozilla Headline','Newsreader','Noto Sans','Nunito','Nunito Sans','Open Sans','Outfit','Poppins','Public Sans','Quattrocento','Raleway','Red Hat Display','Red Hat Text','Roboto','Roboto Slab','Rubik','Source Sans 3','Source Serif 4','Ubuntu']); // each confirmed to exist on Google Fonts
const hexOk = h => /^#[0-9A-F]{6}$/.test(h);
assert.ok(Object.keys(MEASURED).length >= 90, 'measurements cover most kits');
for (const [id, me] of Object.entries(MEASURED)) {
  const r = STYLES.find(x => x.id === id); assert.ok(r, 'measured data belongs to a real kit: ' + id);
  assert.match(me.url, /^https:\/\//); assert.match(me.date, /^\d{4}-\d{2}-\d{2}$/);
  for (const k of ['header', 'footer']) if (me[k]) { if (me[k].bg) assert.ok(hexOk(me[k].bg), id + ' ' + k + ' colour'); else assert.ok(me[k].overlay, id + ' ' + k + ' has no colour only when drawn over an image'); assert.ok(me[k].height >= 20 && me[k].height <= 3000, id + ' ' + k + ' height') }
  if (me.button) { assert.ok(hexOk(me.button.bg) && hexOk(me.button.text), id + ' button colours'); assert.ok(me.button.radius >= 0) }
  for (const [role, v] of Object.entries(me.status || {})) { assert.ok(['confirm', 'danger', 'warning', 'info'].includes(role)); assert.ok(hexOk(v.hex), id + ' ' + role) }
  for (const [k, h] of Object.entries(me.text || {})) assert.ok(hexOk(h), id + ' text colour ' + k);
  if (me.layout) { for (const k of ['contentWidth', 'sectionPadding']) if (me.layout[k]) assert.ok(me.layout[k] > 0 && me.layout[k] < 3000, id + ' ' + k); if (me.layout.grid) assert.ok(me.layout.grid.columns >= 2) }
  for (const k of ['body', 'heading']) { const f = me.match?.[k]; if (f?.family) assert.ok(FREE_MATCHES.has(f.family), id + ' match is a verified free Google Font: ' + f.family); else if (f) assert.ok(['sans', 'serif', 'mono'].includes(f.system), id + ' system match') }
  if (me.field) { assert.ok(me.field.height >= 28 && me.field.height <= 90 && me.field.radius >= 0, id + ' field size'); assert.ok(hexOk(me.field.bg) && hexOk(me.field.text), id + ' field colours'); if (me.field.border) assert.ok(hexOk(me.field.border.colour), id + ' field border'); if (me.field.focus) { assert.ok(['outline', 'glow', 'border'].includes(me.field.focus.kind)); assert.ok(hexOk(me.field.focus.colour), id + ' focus colour') } }
  if (me.dark) { for (const [k, v] of Object.entries(me.dark)) assert.ok(hexOk(v), id + ' dark ' + k); assert.ok(me.dark.pageBg, id + ' dark page colour') }
  assert.ok(me.fonts?.body || me.fonts?.heading, id + ' records the fonts it measured');
  const html = pv.mock(r); assert.doesNotMatch(html, /NaN|undefined|null/, id + ' mock');
  if (me.header?.bg) assert.ok(html.includes(me.header.bg), id + ' mock uses the measured header colour');
  if (me.footer) assert.match(html, /sm-foot/, id + ' mock draws the measured footer');
  const panel = pv.measuredPanel(r); assert.match(panel, /Measured from site/); assert.doesNotMatch(panel, /NaN|undefined|null/, id + ' panel');
  const fam = pv.fontPlan(r).family; if (fam) assert.ok(pv.googleFontsHref(STYLES).includes(fam.replace(/ /g, '+')), id + ' font is loaded');
}
assert.equal(pv.measuredPanel(STYLES.find(r => !MEASURED[r.id])), '', 'kits with no measurements show no panel');
const none=STYLES.find(r=>!r.tokens);assert.match(pv.practice(none),/No spacing scale recorded/,'missing data is stated, not invented');
assert.match(pv.googleFontsHref(STYLES),/^https:\/\/fonts\.googleapis\.com\/css2\?family=/);
for(const r of STYLES.filter(r=>r.prov)){assert.ok(Object.values(r.prov).every(p=>p.n>=1)&&r.links.length>0&&r.notes.some(n=>/third-party/i.test(n)),'third-party data is counted, linked and explained: '+r.id);assert.match(pv.practice(r),/Third-party/,'third-party badge shows: '+r.id)}
for(const r of STYLES){assert.ok(!/NaN|undefined|null/.test(pv.mock(r)+pv.practice(r)),'no bad values in preview for '+r.id)}}
console.log('PASS: Styles library has 105 sourced records, safe hex values, search fields, CSS variables and AI prompts.');
