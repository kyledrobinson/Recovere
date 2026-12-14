const referenceFrontRatio = 0.324;
const referenceSideRatio = 0.135;
const maxImageSide = 512;

// Compare the middle torso band to the full silhouette height. The ratios
// above are measured in the same band on the atlas surface (FJ2810).
export function silhouetteRatio({data,width,height}: ImageData): number {
  const pixel = (x:number,y:number) => (y*width+x)*4;
  const corners = [pixel(0,0),pixel(width-1,0),pixel(0,height-1),pixel(width-1,height-1)];
  const background = [0,1,2].map(channel=>corners.reduce((sum,i)=>sum+data[i+channel],0)/4);
  const distance = (i:number) => Math.hypot(...background.map((value,c)=>value-data[i+c]));
  const transparent = corners.every(i=>data[i+3]<16);
  const framingError = 'Use a full-body photo with space on all sides and a plain, contrasting background.';
  if (!transparent && corners.some(i=>data[i+3]<250 || distance(i)>28)) throw new Error(framingError);

  const widths = new Array<number>(height).fill(0);
  for (let y=0;y<height;y++) {
    let left = width;
    let right = -1;
    for (let x=0;x<width;x++) {
      const i = pixel(x,y);
      if (data[i+3]<32 || (!transparent && distance(i)<48)) continue;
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

async function readSilhouette(file: File): Promise<number> {
  const image = await createImageBitmap(file);
  try {
    const scale = Math.min(1,maxImageSide/Math.max(image.width,image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1,Math.round(image.width*scale));
    canvas.height = Math.max(1,Math.round(image.height*scale));
    const context = canvas.getContext('2d',{willReadFrequently:true});
    if (!context) throw new Error('Image processing is unavailable in this browser.');
    context.drawImage(image,0,0,canvas.width,canvas.height);
    return silhouetteRatio(context.getImageData(0,0,canvas.width,canvas.height));
  } finally {
    image.close();
  }
}

export async function estimatePhotoProportions(front:File,side:File,height:number) {
  const [frontRatio,sideRatio] = await Promise.all([readSilhouette(front),readSilhouette(side)]);
  const fit = (ratio:number,reference:number) => Math.min(120,Math.max(80,Math.round(ratio/reference*height)));
  return {width:fit(frontRatio,referenceFrontRatio),depth:fit(sideRatio,referenceSideRatio),height};
}
