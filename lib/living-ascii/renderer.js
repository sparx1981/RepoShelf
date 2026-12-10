// Browser wrapper around the upstream renderer (see README.md in this folder).
import * as THREE from 'three';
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
