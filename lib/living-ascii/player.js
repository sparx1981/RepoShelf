// Runs inside the HTML page that Studio exports.
import {createEngine} from './renderer.js';

window.playLivingAscii=(canvas,{src,mode,seconds,...options})=>{
  const image=new Image();
  image.onload=()=>{
    let engine;
    try{engine=createEngine(canvas,{...options,image})}catch(error){console.error(error);canvas.style.background='url('+src+') center/cover';return}
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    let phase=.25,frame=0,last=0,raf=0;
    const tick=now=>{if(last)phase=(phase+Math.min(.1,(now-last)/1000)/seconds)%1;last=now;engine.render(phase,mode,frame++);raf=requestAnimationFrame(tick)};
    const sync=()=>{cancelAnimationFrame(raf);last=0;engine.render(phase,mode,frame);if(!reduce.matches)raf=requestAnimationFrame(tick)};
    reduce.addEventListener?.('change',sync);
    sync();
  };
  image.src=src;
};
