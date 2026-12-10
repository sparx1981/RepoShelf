import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {livingState,livingFrame,livingHTML} from '../dist/studio/living.mjs';
import {livingBundle,livingPlayer} from '../scripts/build-living-ascii.mjs';

assert.deepEqual(livingState({view:'x',shape:'__proto__',amp:99,loop:'nope',size:5}),{...livingState(),amp:2});
const original=livingFrame(1000,1500,livingState(),1280);
assert.deepEqual([original.width,original.height],[854,1280]);
for(const shape of ['landscape','portrait','square'])for(const edge of [1280,1920,3840]){
 const f=livingFrame(1234,987,livingState({shape,focusX:100,focusY:100}),edge);
 assert.equal(Math.max(f.width,f.height),edge);assert.equal(f.width%2+f.height%2,0);
 assert(f.crop.x>=0&&f.crop.y>=0&&f.crop.x+f.crop.width<=1234&&f.crop.y+f.crop.height<=987);
}
const html=await readFile(new URL('../dist/studio.html',import.meta.url),'utf8'),source=await readFile(new URL('../dist/studio/living.mjs',import.meta.url),'utf8');
for(const key of [...Object.keys(livingState()),'preview','play','phase','details','cancel','file','use-sample','settings','focus','workspace'])assert(html.includes(`id="living-${key}"`),'Missing control: '+key);
assert(source.includes('/studio/living-engine.mjs'));
const committed=await readFile(new URL('../dist/studio/living-engine.mjs',import.meta.url),'utf8');
assert.equal(committed.replace(/\r\n/g,'\n'),await livingBundle(),'Run npm run studio:living and commit the result.');
const player=await readFile(new URL('../dist/studio/living-player.mjs',import.meta.url),'utf8');
assert.equal(player.replace(/\r\n/g,'\n'),await livingPlayer(),'Run npm run studio:living and commit the result.');
const page=livingHTML(player,{src:'data:,</script><!--'});
assert.equal(page.match(/<\/script/gi).length,1,'Embedded code cannot close the script early');assert(!page.includes('<!--'));
new Function(page.slice(page.indexOf('<script>')+8,page.lastIndexOf('</script>')));
console.log('PASS: Living ASCII settings are bounded, crops stay inside the image, controls exist and the engine bundle is current.');
