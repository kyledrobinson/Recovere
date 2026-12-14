import {estimatePhotoProportions} from './photo-proportions';
import {useEffect,useRef,useState} from 'react';
import {Button} from '@/components/ui/button';
import {Sheet,SheetContent,SheetDescription,SheetTitle} from '@/components/ui/sheet';
import {defaultProportions,proportionAxes,type BodyProportions} from './body-proportions';

function ReferencePhoto({label,photo,setPhoto}: {label:string;photo:File|null;setPhoto:(file:File|null)=>void}) {
  const [url,setUrl] = useState('');
  const [error,setError] = useState('');

  useEffect(()=>{
    if (!photo) return;
    const preview = URL.createObjectURL(photo);
    setUrl(preview);
    return ()=>URL.revokeObjectURL(preview);
  },[photo]);

  return <div className="reference-photo">
    <label>{label}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={event=>{
      const file = event.target.files?.[0];
      event.target.value = '';
      if (!file) return;
      setError('');
      if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size>10*1024*1024) {
        setError('Choose a JPEG, PNG, or WebP image up to 10 MB.');
        return;
      }
      setPhoto(file);
    }}/></label>
    {photo && url && <img src={url} alt={label+' reference'} onError={()=>{
      setPhoto(null);
      setError('This image could not be opened.');
    }}/>}
    {photo && <Button variant="ghost" onClick={()=>{setPhoto(null);setUrl('');}}>Remove {label.toLowerCase()}</Button>}
    {error && <p role="alert">{error}</p>}
  </div>;
}

interface Props {
  open:boolean;
  onOpenChange:(open:boolean)=>void;
  value:BodyProportions;
  onSave:(value:BodyProportions)=>boolean;
}

function ProportionForm({value,onSave,onClose}: {value:BodyProportions;onSave:Props['onSave'];onClose:()=>void}) {
  const [draft,setDraft] = useState(value);
  const [front,setFront] = useState<File|null>(null);
  const [side,setSide] = useState<File|null>(null);
  const [estimating,setEstimating] = useState(false);
  const [notice,setNotice] = useState('');
  const request = useRef(0);
  useEffect(()=>()=>{request.current++;},[]);
  const [failed,setFailed] = useState(false);
  return <>
    <p>Use full-body front and side photos with space around you and as little background clutter as possible. Stand upright with your arms relaxed. The estimator downloads a model, then processes photos in this browser. Photos clear when the panel closes.</p>
    <div className="reference-photos">
      <ReferencePhoto label="Front photo" photo={front} setPhoto={file=>{request.current++;setEstimating(false);setNotice('');setFront(file);}}/>
      <ReferencePhoto label="Side photo" photo={side} setPhoto={file=>{request.current++;setEstimating(false);setNotice('');setSide(file);}}/>
    </div>
    <Button variant="outline" disabled={!front||!side||estimating} onClick={async()=>{
      if (!front||!side) return;
      const current = ++request.current;
      setEstimating(true);
      setNotice('');
      try {
        const result = await estimatePhotoProportions(front,side,draft.height);
        if (request.current!==current) return;
        setDraft(result);
        setNotice('Estimated width and depth. Fine-tune the sliders before applying.');
      } catch (error) {
        if (request.current===current) setNotice(error instanceof Error ? error.message : 'Could not estimate proportions.');
      } finally {
        if (request.current===current) setEstimating(false);
      }
    }}>{estimating?'Estimating…':'Estimate from photos'}</Button>
    <p>Height is adjusted manually. Clothing, pose, and camera angle can affect the estimate.</p>
    {notice && <p role="status">{notice}</p>}
    <div className="proportion-controls">
      {proportionAxes.map(axis=><label key={axis}>
        <span>{axis[0].toUpperCase()+axis.slice(1)}: {draft[axis]}%</span>
        <input disabled={estimating} aria-label={axis} type="range" min={80} max={120} step={1} value={draft[axis]}
          onChange={event=>setDraft({...draft,[axis]:Number(event.target.value)})}/>
      </label>)}
    </div>
    <div className="symptom-record-actions">
      <Button disabled={estimating} onClick={()=>{if(onSave(draft))onClose();else setFailed(true);}}>Apply proportions</Button>
      <Button disabled={estimating} variant="ghost" onClick={()=>setDraft(defaultProportions)}>Reset sliders</Button>
    </div>
    {failed && <p role="alert">Could not save proportions in this browser.</p>}
  </>;
}

export default function PersonalBodyMap({open,onOpenChange,value,onSave}: Props) {
  return <Sheet open={open} onOpenChange={onOpenChange}>
    <SheetContent className="fitness-library personal-body-map glass">
      <SheetTitle>Personalize body map</SheetTitle>
      <SheetDescription>Adjust the reference figure’s overall proportions. Detailed anatomy keeps its reference shape.</SheetDescription>
      {open && <ProportionForm value={value} onSave={onSave} onClose={()=>onOpenChange(false)}/>}
    </SheetContent>
  </Sheet>;
}
