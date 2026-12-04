import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const root=new URL('../dist/',import.meta.url);
const html=await readFile(new URL('studio.html',root),'utf8'),js=await readFile(new URL('studio.js',root),'utf8'),src=await readFile(new URL('studio/gamedev.mjs',root),'utf8');
assert.match(html,/id="studio-tab-gamedev"[^>]*aria-controls="studio-gamedev"[^>]*>Game Dev</,'Game Dev tab exists');
assert.match(html,/id="gamedev-tab-terms"[^>]*>Terms</);assert.match(html,/id="gamedev-tab-sound"[^>]*>Sound</);
assert.match(html,/id="gamedev-sound"[^>]*hidden><h3>Sound<\/h3><p>Coming soon\.<\/p>/,'Sound says coming soon');
assert.match(js,/'gamedev'/,'router knows the gamedev tab');
const {GAMEDEV_TERM_COUNT}=await import('../dist/studio/gamedev.mjs');
assert.equal(GAMEDEV_TERM_COUNT,34,'34 terms');
const keys=[...src.matchAll(/^\s*\['[^']+', '([a-z]+)', '/gm)].map(m=>m[1]);
assert.equal(keys.length,34);assert.equal(new Set(keys).size,34,'unique demo keys');
const demoBlock=src.slice(src.indexOf('const demos'),src.indexOf('// [group'));
for(const k of keys)assert.ok(new RegExp('\\n  '+k+'\\(c, t').test(demoBlock),'demo exists for '+k);
assert.ok(!/gamedev-cheatsheet/i.test(src+html),'no source credit or link required');
console.log('PASS: Game Dev tab has Terms (34 demos) and a Sound coming-soon panel.');

const {jumpPreview, slerp, rotateVector, findPath, SEARCH, WALLS}=await import('../dist/studio/gamedev-models.mjs');
// A late jump occurs after leaving the ledge, within the illustrated grace window.
assert.equal(jumpPreview('coyote', .9).window, 0);
assert.ok(jumpPreview('coyote', 1.2).window > 0);
assert.equal(jumpPreview('coyote', 1.2).accepted, false);
assert.equal(jumpPreview('coyote', 1.4).accepted, true);
assert.ok(jumpPreview('coyote', 1.6).y < jumpPreview('coyote', 1.4).y);
assert.equal(jumpPreview('coyote', 1.4).window, 0, 'jump consumes grace permission');
// An early press is stored while falling, and consumed at ground contact.
assert.equal(jumpPreview('buffer', 1.5).window, 0);
assert.ok(jumpPreview('buffer', 1.8).window > 0);
assert.ok(jumpPreview('buffer', 1.8).y < 80, 'press precedes landing');
assert.equal(jumpPreview('buffer', 2).y, 80);
assert.equal(jumpPreview('buffer', 2).window, 0);
assert.equal(jumpPreview('buffer', 2).accepted, true);
assert.ok(jumpPreview('buffer', 2.2).y < 80, 'stored press jumps away from ground');
// Quaternion interpolation preserves lengths, handles equivalent signs and rotates in 3D.
const start=[0,0,0,1],end=[.5,.5,.5,.5];
assert.deepEqual(slerp(start,end,0),start);
assert.deepEqual(slerp(start,end,1),end);
assert.deepEqual(slerp(start,[0,0,0,-1],.5),start);
for(const t of [0,.1,.5,.9,1]){
 const q=slerp(start,end,t),v=rotateVector([1,2,3],q);
 assert.ok(Math.abs(Math.hypot(...q)-1)<1e-10);
 assert.ok(Math.abs(Math.hypot(...v)-Math.sqrt(14))<1e-10);
}
assert.deepEqual(rotateVector([1,0,0],end),[0,1,0]);
// Verify route legality and optimal length independently with breadth-first search.
function shortestDistance(){const queue=[[[0,2],0]],seen=new Set(['0,2']);while(queue.length){const [[x,y],d]=queue.shift();if(x===9&&y===2)return d;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,b=y+dy,k=`${a},${b}`;if(a<0||a>=10||b<0||b>=5||WALLS.has(k)||seen.has(k))continue;seen.add(k);queue.push([[a,b],d+1])}}}
assert.equal(SEARCH.path.length-1,shortestDistance());
for(let i=0;i<SEARCH.path.length;i++){
 const [x,y]=SEARCH.path[i];assert.ok(!WALLS.has(`${x},${y}`));
 if(i)assert.equal(Math.abs(x-SEARCH.path[i-1][0])+Math.abs(y-SEARCH.path[i-1][1]),1);
}
assert.deepEqual(findPath(2,2,new Set(['1,0','0,1']),[0,0],[1,1]).path,[]);
assert.deepEqual(findPath(2,2,new Set(),[0,0],[0,0]).path,[[0,0]]);
assert.deepEqual(findPath(2,2,new Set(['1,1']),[0,0],[1,1]).path,[]);
console.log('PASS: jump timing, quaternion rotation and A* routes match the concepts being taught.');
