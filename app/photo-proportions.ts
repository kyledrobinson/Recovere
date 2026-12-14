import type {ImageSegmenter} from '@mediapipe/tasks-vision';

const referenceFrontRatio = 0.324;
const referenceSideRatio = 0.135;
const maxImageSide = 512;

// Compare the middle torso band to the full silhouette height. The ratios
// above are measured in the same band on the atlas surface (FJ2810).
function silhouetteRatio(mask: Uint8Array,width:number,height:number): number {
  const framingError = 'Use a full-body photo with space on all sides.';
  const widths = new Array<number>(height).fill(0);
  for (let y=0;y<height;y++) {
    let left = width;
    let right = -1;
    for (let x=0;x<width;x++) {
      if (mask[y*width+x]===0) continue;
      if (x===0 || y===0 || x===width-1 || y===height-1) throw new Error(framingError);
      left = Math.min(left,x);
      right = x;
    }
    if (right>=left) widths[y] = right-left+1;
  }
  const first = widths.findIndex(value=>value>0);
  const last = widths.findLastIndex(value=>value>0);
  const span = last-first+1;
  if (first<0 || span<height*0.45) throw new Error(framingError);
  const torso = widths.slice(first+Math.round(span*.40),first+Math.round(span*.48)).sort((a,b)=>a-b);
  const ratio = torso[Math.floor(torso.length/2)]/span;
  if (!Number.isFinite(ratio) || ratio<.05 || ratio>.65) throw new Error(framingError);
  return ratio;
}

async function readSilhouette(detector:ImageSegmenter,file:File): Promise<number> {
  const image = await createImageBitmap(file);
  try {
    const scale = Math.min(1,maxImageSide/Math.max(image.width,image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1,Math.round(image.width*scale));
    canvas.height = Math.max(1,Math.round(image.height*scale));
    const context = canvas.getContext('2d',{willReadFrequently:true});
    if (!context) throw new Error('Image processing is unavailable in this browser.');
    context.drawImage(image,0,0,canvas.width,canvas.height);
    let ratio: number|undefined;
    detector.segment(canvas,result=>{
      const mask = result.categoryMask;
      if (!mask) throw new Error('Use a photo showing one person from head to feet.');
      ratio = silhouetteRatio(mask.getAsUint8Array(),mask.width,mask.height);
    });
    if (ratio===undefined) throw new Error('Could not extract a body silhouette.');
    return ratio;
  } finally {
    image.close();
  }
}

export async function estimatePhotoProportions(front:File,side:File,height:number) {
  const {FilesetResolver,ImageSegmenter} = await import('@mediapipe/tasks-vision');
  const files = await FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35/wasm');
  const detector = await ImageSegmenter.createFromOptions(files,{
    baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/1/selfie_multiclass_256x256.tflite'},
    runningMode:'IMAGE',outputCategoryMask:true,outputConfidenceMasks:false,
  });
  try {
    const frontRatio = await readSilhouette(detector,front);
    const sideRatio = await readSilhouette(detector,side);
    const fit = (ratio:number,reference:number) => Math.min(120,Math.max(80,Math.round(ratio/reference*height)));
    return {width:fit(frontRatio,referenceFrontRatio),depth:fit(sideRatio,referenceSideRatio),height};
  } finally {
    detector.close();
  }
}
