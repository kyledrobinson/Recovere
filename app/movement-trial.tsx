import {Button} from '@/components/ui/button';
import {fitnessVideos} from './fitness-videos';
import type {MovementTrial,SymptomMarker} from './symptoms';

interface Props {
  marker: SymptomMarker;
  onSave: (trial: MovementTrial) => void;
  onBack: () => void;
}

export default function MovementTrialForm({marker,onSave,onBack}: Props) {
  const trial = marker.trial;
  const step = !trial ? 1 : !trial.intervention ? 2 : 3;
  const complete = trial?.after !== undefined;
  const source = fitnessVideos.find(video=>video.id===trial?.intervention?.videoId);

  if (complete && trial) {
    const delta = trial.after! - trial.before;
    return <div className="symptom-records">
      <p><strong>{marker.structureName}</strong> &middot; {marker.type}</p>
      <p>Movement: {trial.movement}</p>
      <p>Intervention: {trial.intervention?.description}</p>
      {source && <a href={source.sourceUrl} target="_blank" rel="noopener noreferrer">{source.title}</a>}
      <p><strong>{trial.before}/10 before &rarr; {trial.after}/10 after</strong></p>
      <p>{delta===0 ? 'Same reported intensity' : `${Math.abs(delta)} points ${delta<0?'lower':'higher'} on this retest`}.</p>
      <Button type="button" onClick={onBack}>Back to Body History</Button>
    </div>;
  }

  return <form key={step} onSubmit={event=>{
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const value = (name: string) => String(fields.get(name) ?? '').trim();
    if (step===2 && trial) {
      const description = value('intervention');
      if (!description) return;
      const videoId = fitnessVideos.find(video=>video.id===value('video'))?.id;
      onSave({...trial,intervention:{description,videoId}});
      return;
    }
    const rating = value('rating');
    const intensity = Number(rating);
    if (!rating || !Number.isInteger(intensity) || intensity<0 || intensity>10) return;
    if (step===1) {
      const movement = value('movement');
      if (movement) onSave({movement,before:intensity});
    } else if (trial?.intervention) {
      onSave({...trial,after:intensity});
    }
  }}>
    <p><strong>{marker.structureName}</strong> &middot; {marker.type}</p>
    <h3>{step===1?'1 of 3 · Baseline test':step===2?'2 of 3 · Intervention':'3 of 3 · Retest'}</h3>
    {step===1 ? <label>Movement to compare
      <input name="movement" required pattern=".*\S.*" maxLength={240} defaultValue={marker.assessment?.movement}/>
    </label> : <p>Movement: <strong>{trial?.movement}</strong> &middot; Baseline: {trial?.before}/10</p>}
    {step===2 ? <>
      <label>What did you try?
        <textarea name="intervention" required maxLength={500} rows={3}/>
      </label>
      <label>Related fitness video (optional)
        <select name="video"><option value="">No video</option>
          {fitnessVideos.map(video=><option key={video.id} value={video.id}>{video.title}</option>)}
        </select>
      </label>
    </> : <>
      <p>{step===1?'Record what you observed during this movement.':'Rate the same movement under comparable conditions.'}</p>
      <label>{step===1?'Baseline intensity (0–10)':'Retest intensity (0–10)'}
        <input name="rating" type="number" min="0" max="10" step="1" required/>
      </label>
    </>}
    <div className="symptom-record-actions">
      <Button type="submit">{step===1?'Save baseline':step===2?'Save intervention':'Save retest'}</Button>
      <Button type="button" variant="ghost" onClick={onBack}>Back to Body History</Button>
    </div>
  </form>;
}
