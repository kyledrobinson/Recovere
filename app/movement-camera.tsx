import {useEffect,useRef,useState} from 'react';
import type {PoseLandmarker} from '@mediapipe/tasks-vision';
import {Button} from '@/components/ui/button';
import {Sheet,SheetContent,SheetDescription,SheetTitle} from '@/components/ui/sheet';

type Point = {x:number;y:number;z:number;visibility?:number};

function jointAngle(a?: Point,b?: Point,c?: Point): number|null {
  if (!a || !b || !c || [a,b,c].some(p=>(p.visibility ?? 0)<0.6)) return null;
  const u = [a.x-b.x,a.y-b.y,a.z-b.z];
  const v = [c.x-b.x,c.y-b.y,c.z-b.z];
  const length = Math.hypot(...u)*Math.hypot(...v);
  if (!Number.isFinite(length) || length<1e-8) return null;
  const cosine = u.reduce((sum,value,i)=>sum+value*v[i],0)/length;
  return Math.round(Math.acos(Math.max(-1,Math.min(1,cosine)))*180/Math.PI);
}

const wasmUrl = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/wasm';
const modelUrl = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';

function CameraPreview() {
  const video = useRef<HTMLVideoElement>(null);
  const [running,setRunning] = useState(false);
  const [status,setStatus] = useState('Camera off');
  const [angles,setAngles] = useState<Array<number|null>>([]);

  useEffect(()=>{
    if (!running || !video.current) return;
    const preview = video.current;
    let canceled = false;
    let stream: MediaStream|undefined;
    let model: PoseLandmarker|undefined;
    let frame = 0;
    let lastFrame = -1;
    let lastSample = -Infinity;
    function release() {
      cancelAnimationFrame(frame);
      stream?.getTracks().forEach(track=>track.stop());
      stream = undefined;
      preview.srcObject = null;
      model?.close();
      model = undefined;
    }
    function fail(message: string) {
      if (canceled) return;
      release();
      setAngles([]);
      setStatus(message);
      setRunning(false);
    }
    function sample(now: number) {
      if (canceled || !model) return;
      try {
        if (preview.readyState>=2 && preview.currentTime!==lastFrame && now-lastSample>=100) {
          lastFrame = preview.currentTime;
          lastSample = now;
          const pose = model.detectForVideo(preview,now).worldLandmarks[0];
          setAngles([jointAngle(pose?.[23],pose?.[25],pose?.[27]),jointAngle(pose?.[24],pose?.[26],pose?.[28])]);
        }
        frame = requestAnimationFrame(sample);
      } catch {
        fail('Tracking stopped. Try starting the camera again.');
      }
    }
    async function start() {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          fail('Camera access requires a supported browser on HTTPS or localhost.');
          return;
        }
        const opened = await navigator.mediaDevices.getUserMedia({
          audio:false,video:{facingMode:'user',width:{ideal:640},height:{ideal:480}},
        });
        if (canceled) {opened.getTracks().forEach(track=>track.stop());return;}
        stream = opened;
        stream.getVideoTracks().forEach(track=>track.addEventListener('ended',()=>fail('Camera disconnected.'),{once:true}));
        preview.srcObject = stream;
        await preview.play();
        if (canceled) return;
        setStatus('Loading pose tracker…');
        const {FilesetResolver,PoseLandmarker} = await import('@mediapipe/tasks-vision');
        const files = await FilesetResolver.forVisionTasks(wasmUrl);
        if (canceled) return;
        const detector = await PoseLandmarker.createFromOptions(files,{
          baseOptions:{modelAssetPath:modelUrl},runningMode:'VIDEO',numPoses:1,
        });
        if (canceled) {detector.close();return;}
        model = detector;
        setStatus('Camera on');
        frame = requestAnimationFrame(sample);
      } catch (error) {
        fail(error instanceof DOMException && error.name==='NotAllowedError'
          ? 'Camera permission was denied. Allow camera access and try again.'
          : 'Could not start the camera or load pose tracking. Check camera access and your connection.');
      }
    }
    void start();
    return ()=>{canceled=true;release();};
  },[running]);

  return <>
    <p>Keep your hips, knees, and ankles in view. Knee angles are live estimates. A straight leg is about 180°.</p>
    <video ref={video} className="movement-preview" playsInline muted autoPlay aria-label="Live camera preview"/>
    <p role="status">{status}</p>
    {angles.length>0 && <dl className="camera-angles">
      {angles.map((angle,index)=><div key={index}>
        <dt>{index===0?'Left knee':'Right knee'}</dt><dd>{angle===null?'Not visible':angle+'°'}</dd>
      </div>)}
    </dl>}
    <Button onClick={()=>{
      setAngles([]);
      setStatus(running?'Camera off':'Requesting camera…');
      setRunning(!running);
    }}>{running?'Stop camera':'Start camera'}</Button>
  </>;
}

export default function MovementCamera({open,onOpenChange}: {open:boolean;onOpenChange:(open:boolean)=>void}) {
  return <Sheet open={open} onOpenChange={onOpenChange}>
    <SheetContent className="fitness-library movement-camera glass">
      <SheetTitle>Movement camera</SheetTitle>
      <SheetDescription>Video is processed in this browser. Nothing is recorded or uploaded.</SheetDescription>
      {open && <CameraPreview/>}
    </SheetContent>
  </Sheet>;
}
