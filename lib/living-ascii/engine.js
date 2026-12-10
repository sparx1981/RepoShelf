// Browser wrapper around the upstream renderer (see README.md in this folder).
import * as THREE from 'three';
import {Output,Mp4OutputFormat,WebMOutputFormat,BufferTarget,CanvasSource,getFirstEncodableVideoCodec,QUALITY_HIGH} from 'mediabunny';
import {deriveMaps} from './maps.js';
import {buildField} from './field.js';
import {makePost} from './post.js';

// One engine per canvas. dispose() drops the whole WebGL context, so make a
// new canvas for the next engine.
// opts: { image (canvas already cropped to width:height), width, height,
//         wind (degrees | null = follow the texture), light (degrees), amp, density }
export function createEngine(canvas,{image,width,height,wind=null,light=130,amp=1,density=1}){
  const renderer=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
  const dispose=()=>{renderer.dispose();renderer.forceContextLoss()};
  try{
    if(!renderer.capabilities.isWebGL2||Math.max(width,height)>renderer.capabilities.maxTextureSize)throw Error('This device cannot render at this size.');
    renderer.setPixelRatio(1);renderer.setSize(width,height,false);
    const maps=deriveMaps(image),windAngle=wind===null?maps.dominant:wind*Math.PI/180;
    const field=buildField(renderer,{image,maps,width,height,wind:windAngle,light:light*Math.PI/180,amp,density});
    const post=makePost(renderer,width,height,field);
    return {
      width,height,strands:field.count,wind:Math.round(windAngle*180/Math.PI),
      // t is the loop phase, 0–1. mode is 'ascii' or 'flow'.
      render(t,mode,frame=0){field.update(t);post.renderScene(frame);post.output(mode)},
      dispose,
    };
  }catch(error){dispose();throw error}
}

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
