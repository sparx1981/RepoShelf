// Controls for the Living ASCII mode. The renderer is a separate bundle,
// loaded the first time the mode is opened.
import {dimensions} from './ascii.mjs';
const ENGINE='/studio/living-engine.mjs?v=1',PLAYER='/studio/living-player.mjs?v=1',SAMPLE='/studio/living-sample.webp',PREVIEW_EDGE=1280;
const SHAPES={original:0,landscape:16/9,portrait:9/16,square:1};
const limit=(value,min,max,fallback)=>{const n=Number(value);return value!==''&&value!==null&&Number.isFinite(n)?Math.min(max,Math.max(min,n)):fallback};
export function livingState(v={}){return {view:v.view==='flow'?'flow':'ascii',shape:Object.hasOwn(SHAPES,v.shape)?v.shape:'original',focusX:limit(v.focusX,0,100,50),focusY:limit(v.focusY,0,100,50),autoWind:v.autoWind!==false,wind:limit(v.wind,-180,180,30),light:limit(v.light,0,360,130),amp:limit(v.amp,.2,2,1),density:limit(v.density,.5,1.5,1),loop:limit(v.loop,4,20,12),size:[1280,1920,3840].includes(Number(v.size))?Number(v.size):1280}}
// Output size and the part of the source image to keep, for a given long edge.
export function livingFrame(imageWidth,imageHeight,state,edge){
  // very tall or wide originals are trimmed to 3:1 so the strands stay usable
  const aspect=SHAPES[state.shape]||Math.min(3,Math.max(1/3,imageWidth/imageHeight));
  const even=n=>Math.max(2,Math.round(n/2)*2);
  const width=even(aspect>=1?edge:edge*aspect),height=even(aspect>=1?edge/aspect:edge);
  let w=imageWidth,h=imageHeight;if(w/h>width/height)w=Math.max(1,Math.round(h*width/height));else h=Math.max(1,Math.round(w*height/width));
  return {width,height,crop:{x:Math.round((imageWidth-w)*state.focusX/100),y:Math.round((imageHeight-h)*state.focusY/100),width:w,height:h}};
}
// A single self-contained page: the player script, the cropped image and the settings.
export function livingHTML(player,config){
  const safe=text=>text.replace(/<\/(script)/gi,'<\\/$1').replace(/<!--/g,'<\\!--');
  return `<!doctype html>\n<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Living ASCII</title>\n<style>html,body{margin:0;height:100%;background:#000;overflow:hidden}canvas{display:block;width:100%;height:100%;object-fit:cover}</style>\n<canvas id="bg" aria-hidden="true"></canvas>\n<script>\n${safe(player)}\nplayLivingAscii(document.getElementById('bg'),${safe(JSON.stringify(config))});\n</script></html>\n`;
}
export function livingTool({change,status}){
  const $=id=>document.getElementById('living-'+id),reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let state=livingState(),active=false,image=null,engine=null,canvas=null,module=null,playing=false,phase=.25,raf=0,last=0,count=0,epoch=0,loadEpoch=0,timer,exporting=false,cancel=false;
  const fields=['view','shape','focusX','focusY','wind','light','amp','density','loop','size'];
  function show(){
    for(const key of fields)$(key).value=state[key];
    $('autoWind').checked=state.autoWind;$('wind').disabled=state.autoWind;
    $('focus').hidden=state.shape==='original';
    $('amp-value').value=state.amp+'×';$('density-value').value=state.density+'×';$('loop-value').value=state.loop+' s';$('light-value').value=state.light+'°';$('wind-value').value=state.autoWind?'auto':state.wind+'°';
  }
  function paint(){if(engine&&!exporting){engine.render(phase,state.view,count++);$('phase').value=Math.round(phase*1000)}}
  function tick(now){raf=0;if(!active||!playing||exporting||!engine)return;if(last)phase=(phase+Math.min(.1,(now-last)/1000)/state.loop)%1;last=now;paint();raf=requestAnimationFrame(tick)}
  function sync(){cancelAnimationFrame(raf);raf=0;last=0;$('play').textContent=playing?'Pause animation':'Play animation';$('play').setAttribute('aria-pressed',String(playing));if(active&&playing&&engine&&!exporting)raf=requestAnimationFrame(tick)}
  async function loadSample(){const response=await fetch(SAMPLE);if(!response.ok)throw Error('The sample image could not be loaded. Choose your own image instead.');return createImageBitmap(await response.blob())}
  function release(){cancelAnimationFrame(raf);raf=0;engine?.dispose();engine=null}
  function crop(edge){
    const frame=livingFrame(image.width,image.height,state,edge),source=document.createElement('canvas');source.width=frame.crop.width;source.height=frame.crop.height;
    source.getContext('2d').drawImage(image,frame.crop.x,frame.crop.y,frame.crop.width,frame.crop.height,0,0,source.width,source.height);
    return {frame,source};
  }
  const options=()=>({wind:state.autoWind?null:state.wind,light:state.light,amp:state.amp,density:state.density});
  function build(edge){
    const {frame,source}=crop(edge);
    release();
    canvas=document.createElement('canvas');canvas.setAttribute('role','img');canvas.setAttribute('aria-label','Living ASCII preview');
    canvas.addEventListener('webglcontextlost',event=>{if(event.target===canvas&&engine){event.preventDefault();release();status('The graphics context was lost. Change a setting to restart the preview, or choose a smaller size.',true)}});
    $('preview').replaceChildren(canvas);
    engine=module.createEngine(canvas,{image:source,width:frame.width,height:frame.height,...options()});
  }
  async function rebuild(){
    if(!active||exporting)return;const mine=++epoch;
    try{
      $('details').textContent='Preparing preview…';
      module||=await import(ENGINE);
      if(!image){const sample=await loadSample();if(image)sample.close();else image=sample}
      if(mine!==epoch||!active||exporting)return;
      build(PREVIEW_EDGE);paint();sync();
      $('details').textContent=`Preview ${engine.width} × ${engine.height} · ${engine.strands.toLocaleString()} strands · wind ${engine.wind}°`;
    }catch(error){if(mine!==epoch)return;release();$('details').textContent='Preview unavailable.';status(/WebGL/i.test(error.message)?'Living ASCII needs WebGL 2, which this browser could not start.':error.message,true)}
  }
  const later=()=>{clearTimeout(timer);timer=setTimeout(rebuild,250)};
  for(const key of [...fields,'autoWind'])$(key).oninput=()=>{
    state=livingState({...state,[key]:key==='autoWind'?$(key).checked:$(key).value});show();change();
    // view and loop length apply at once; everything else rebuilds the strands
    if(key==='view')paint();else if(key!=='loop'&&key!=='size')later();
  };
  $('play').onclick=()=>{playing=!playing;sync()};
  $('phase').oninput=()=>{phase=Number($('phase').value)/1000%1;playing=false;sync();paint()};
  $('cancel').onclick=()=>{cancel=true};
  $('file').onchange=async event=>{
    const file=event.target.files[0];if(!file)return;const mine=++loadEpoch;
    try{
      if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>12*1024*1024)throw Error('Choose a PNG, JPEG or WebP smaller than 12 MB.');
      const [w,h]=dimensions(await file.arrayBuffer());if(w<1||h<1||w*h>20000000)throw Error('Choose an image under 20 megapixels.');
      const scale=Math.min(1,3840/Math.max(w,h)),bitmap=await createImageBitmap(file,{resizeWidth:Math.max(1,Math.round(w*scale)),resizeQuality:'high'});
      if(mine!==loadEpoch||exporting){bitmap.close();return}
      image?.close();image=bitmap;$('use-sample').hidden=false;await rebuild();status('Image loaded locally. It has not been uploaded.');
    }catch(error){status(error.message,true);event.target.value=''}
  };
  $('use-sample').onclick=()=>{loadEpoch++;image?.close();image=null;$('file').value='';$('use-sample').hidden=true;void rebuild()};
  // Controls are locked during an export so the image and settings cannot change under it.
  function lock(on){exporting=on;$('settings').disabled=on;$('play').disabled=on;$('phase').disabled=on;$('cancel').hidden=!on}
  // The page renders live, so its size is capped at 1920 px to stay smooth.
  async function page(){
    if(!image)throw Error('Wait for the preview to appear, then try again.');
    const {frame,source}=crop(Math.min(1920,state.size)),scaled=document.createElement('canvas');
    // the image only needs to be as large as the frame it fills
    const scale=Math.min(1,frame.width/source.width);scaled.width=Math.max(1,Math.round(source.width*scale));scaled.height=Math.max(1,Math.round(source.height*scale));
    scaled.getContext('2d').drawImage(source,0,0,scaled.width,scaled.height);
    const config={src:scaled.toDataURL('image/webp',.9),mode:state.view,seconds:state.loop,width:frame.width,height:frame.height,...options()};
    const response=await fetch(PLAYER);if(!response.ok)throw Error('The HTML export could not be prepared. Please try again.');
    return {blob:new Blob([livingHTML(await response.text(),config)],{type:'text/html;charset=utf-8'}),name:`reposhelf-living-${config.mode}.html`};
  }
  // format: 'png' (current frame), 'video' (one whole loop) or 'html' (live page). Returns null if cancelled.
  async function file(format){
    if(exporting)throw Error('An export is already running.');
    if(format==='html')return page();
    if(!engine)throw Error('Wait for the preview to appear, then try again.');
    clearTimeout(timer);epoch++;cancel=false;const mode=state.view;lock(true);sync();
    try{
      build(state.size);
      if(format==='png'){engine.render(phase,mode);const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw Error('The image could not be created. Try a smaller size.');return {blob,name:`reposhelf-living-${mode}.png`}}
      const video=await module.encodeLoop(engine,canvas,{mode,seconds:state.loop,cancelled:()=>cancel||!active,progress:(done,total)=>{if(done===1||done%10===0||done===total)status(`Rendering video: frame ${done} of ${total}. Keep this tab open.`)}});
      return video&&{blob:video.blob,name:`reposhelf-living-${mode}.${video.extension}`};
    }finally{lock(false);void rebuild()}
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0}else sync()});
  reduce.addEventListener?.('change',()=>{if(reduce.matches){playing=false;sync()}});
  show();
  return {
    get:()=>({...state}),
    set:v=>{state=livingState(v||{});show();if(active)later()},
    // The preview starts playing unless the visitor asked for reduced motion.
    activate(on){if(on===active)return;active=on;if(on){playing=!reduce.matches;void rebuild()}else{epoch++;clearTimeout(timer);if(!exporting)release()}},
    export:file,
  };
}
