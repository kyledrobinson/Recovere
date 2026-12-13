import {Button} from '@/components/ui/button';
import type {SymptomAssessment,SymptomMarker} from './symptoms';

interface Props {
  marker: SymptomMarker;
  onSave: (assessment: SymptomAssessment) => void;
  onCancel: () => void;
}

const fields = [
  {name:'onset',label:'When did you first notice it?',placeholder:'For example, yesterday after a run'},
  {name:'movement',label:'What movement brings it on?',placeholder:'For example, going down stairs'},
  {name:'range',label:'Where in the movement do you notice it?',placeholder:'For example, near the bottom of a squat'},
  {name:'sensation',label:'What does it feel like?',placeholder:'For example, sharp, aching, or tight'},
] as const;

export default function AssessmentForm({marker,onSave,onCancel}: Props) {
  return <form onSubmit={event=>{
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const get = (key: typeof fields[number]['name']) => String(values.get(key) ?? '').trim().slice(0, 240);
    const assessment = {
      onset:get('onset'),movement:get('movement'),range:get('range'),sensation:get('sensation'),
    };
    if (Object.values(assessment).every(Boolean)) onSave(assessment);
  }}>
    <p><strong>{marker.structureName}</strong> &middot; {marker.type} &middot; {marker.intensity}/10</p>
    <p>Use your own words. Enter “unsure” for anything you haven’t observed.</p>
    {fields.map(field=><label key={field.name}>
      {field.label}
      <input name={field.name} placeholder={field.placeholder} required pattern=".*\S.*"
        maxLength={240} defaultValue={marker.assessment?.[field.name]}/>
    </label>)}
    <div className="symptom-record-actions">
      <Button type="submit">Save assessment</Button>
      <Button type="button" variant="ghost" onClick={onCancel}>Cancel assessment</Button>
    </div>
  </form>;
}
