import {useEffect,useState} from 'react';
import {Button} from '@/components/ui/button';
import {Sheet,SheetContent,SheetDescription,SheetTitle} from '@/components/ui/sheet';
import {defaultProportions,proportionAxes,type BodyProportions} from './body-proportions';

function ReferencePhoto({label}: {label:string}) {
  const [photo,setPhoto] = useState<File|null>(null);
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
  const [failed,setFailed] = useState(false);
  return <>
    <p>Use photos as visual references while adjusting the figure. Photos stay in this panel and are cleared when it closes.</p>
    <div className="reference-photos"><ReferencePhoto label="Front photo"/><ReferencePhoto label="Side photo"/></div>
    <div className="proportion-controls">
      {proportionAxes.map(axis=><label key={axis}>
        <span>{axis[0].toUpperCase()+axis.slice(1)}: {draft[axis]}%</span>
        <input aria-label={axis} type="range" min={80} max={120} step={1} value={draft[axis]}
          onChange={event=>setDraft({...draft,[axis]:Number(event.target.value)})}/>
      </label>)}
    </div>
    <div className="symptom-record-actions">
      <Button onClick={()=>{if(onSave(draft))onClose();else setFailed(true);}}>Apply proportions</Button>
      <Button variant="ghost" onClick={()=>setDraft(defaultProportions)}>Reset sliders</Button>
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
