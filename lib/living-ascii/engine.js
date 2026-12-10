// What Studio loads: the renderer plus in-browser video encoding.
import {Output,Mp4OutputFormat,WebMOutputFormat,BufferTarget,CanvasSource,getFirstEncodableVideoCodec,QUALITY_HIGH} from 'mediabunny';
export {createEngine} from './renderer.js';

// Renders exactly one loop, frame by frame, so the file repeats without a seam
// however slowly this device renders. Returns null if cancelled.
export async function encodeLoop(engine,canvas,{mode,seconds,fps=30,progress,cancelled}){
  const options={width:engine.width,height:engine.height};
  let format=new Mp4OutputFormat(),codec=typeof VideoEncoder==='function'?await getFirstEncodableVideoCodec(['avc'],options):null;
  if(!codec&&typeof VideoEncoder==='function'){format=new WebMOutputFormat();codec=await getFirstEncodableVideoCodec(['vp9','vp8'],options)}
  if(!codec)throw Error('This browser cannot encode video at this size. Try a smaller size, or a current version of Chrome or Edge.');
  const output=new Output({format,target:new BufferTarget()}),source=new CanvasSource(canvas,{codec,bitrate:QUALITY_HIGH,keyFrameInterval:2});
  output.addVideoTrack(source,{frameRate:fps});
  await output.start();
  const total=Math.round(seconds*fps);
  try{
    for(let i=0;i<total;i++){
      if(cancelled()){await output.cancel();return null}
      engine.render(i/total,mode,i);
      await source.add(i/fps,1/fps);
      progress(i+1,total);
      // let the page paint and the Cancel button respond
      await new Promise(resolve=>setTimeout(resolve));
    }
    await output.finalize();
  }catch(error){await output.cancel().catch(()=>{});throw error}
  const extension=format.fileExtension.slice(1);
  return {blob:new Blob([output.target.buffer],{type:format.mimeType}),extension};
}
