import {useMemo,useState} from 'react';
import {Button} from '@/components/ui/button';
import {recordedTime,symptomTypes,type SymptomMarker} from './symptoms';

interface Props {
  markers: SymptomMarker[];
  canShow: (id: string) => boolean;
  onShow: (marker: SymptomMarker) => void;
  onTrial: (id: string) => void;
  onAssess: (id: string) => void;
  onRemove: (id: string) => void;
}

const dateFormat = new Intl.DateTimeFormat(undefined, {dateStyle:'medium',timeStyle:'short'});

export default function BodyHistory({markers,canShow,onShow,onTrial,onAssess,onRemove}: Props) {
  const [structure,setStructure] = useState('');
  const [symptom,setSymptom] = useState('');
  const structures = useMemo(() => Array.from(
    new Map(markers.map(marker => [marker.structureId,marker.structureName + (marker.structureId.startsWith("za1-")?" · Tendon atlas":"")]))
  ).sort((a,b) => a[1].localeCompare(b[1])),[markers]);
  const history = useMemo(() => {
    const sorted = [...markers].reverse().sort((a,b) => (recordedTime(b) ?? 0) - (recordedTime(a) ?? 0));
    const previousByMarker = new Map<string,SymptomMarker>();
    const nextByGroup = new Map<string,SymptomMarker>();
    for (const marker of [...sorted].reverse()) {
      if (recordedTime(marker) === null) continue;
      const key = JSON.stringify([marker.structureId,marker.type]);
      const previous = nextByGroup.get(key);
      if (previous) previousByMarker.set(marker.id,previous);
      nextByGroup.set(key,marker);
    }
    return {sorted,previousByMarker};
  },[markers]);
  const filtered = history.sorted.filter(marker =>
    (!structure || marker.structureId === structure) && (!symptom || marker.type === symptom)
  );

  return <div className="symptom-records">
    {markers.length === 0 ? <p>No symptoms saved in this browser.</p> : <>
      <div className="history-filters">
        <label>Structure<select value={structure} onChange={event=>setStructure(event.target.value)}>
          <option value="">All structures</option>
          {structures.map(([id,name]) => <option key={id} value={id}>{name}</option>)}
        </select></label>
        <label>Symptom<select value={symptom} onChange={event=>setSymptom(event.target.value)}>
          <option value="">All symptoms</option>
          {symptomTypes.map(type => <option key={type}>{type}</option>)}
        </select></label>
      </div>
      <p role="status">{filtered.length} of {markers.length} reports</p>
      {filtered.length === 0 && <p>No reports match these filters.</p>}
      {filtered.map(marker => {
        const time = recordedTime(marker);
        const previous = history.previousByMarker.get(marker.id);
        const delta = previous ? marker.intensity - previous.intensity : 0;
        return <article key={marker.id}>
          {time === null ? <p className="history-date">Date unavailable</p> :
            <time className="history-date" dateTime={new Date(time).toISOString()}>{dateFormat.format(time)}</time>}
          <h3><strong>{marker.structureName}</strong></h3>
          <p>{marker.structureId.startsWith("za1-")?'Tendon atlas':'BodyParts3D'} &middot; {marker.type} &middot; {marker.intensity}/10</p>
          {previous && <p className="history-comparison">
            {delta === 0 ? 'Same intensity' : `${Math.abs(delta)} ${delta > 0 ? 'higher' : 'lower'}`} than the previous report for this structure and symptom ({previous.intensity}/10).
          </p>}
          {marker.notes && <p>{marker.notes}</p>}
          {marker.assessment && <dl className="assessment-summary">
            <dt>Onset</dt><dd>{marker.assessment.onset}</dd>
            <dt>Provoking movement</dt><dd>{marker.assessment.movement}</dd>
            <dt>Range</dt><dd>{marker.assessment.range}</dd>
            <dt>Sensation</dt><dd>{marker.assessment.sensation}</dd>
          </dl>}
          {marker.trial?.after !== undefined && <p className="history-comparison">
            Movement retest: {marker.trial.before}/10 before &rarr; {marker.trial.after}/10 after
          </p>}
          <div className="symptom-record-actions">
            <Button variant="outline" onClick={()=>onTrial(marker.id)}>
              {marker.trial?.after !== undefined ? 'View retest' : marker.trial ? 'Resume movement trial' : 'Start movement trial'}
            </Button>
            <Button variant="outline" onClick={()=>onAssess(marker.id)}>
              {marker.assessment ? 'Edit assessment' : 'Start assessment'}
            </Button>
            <Button variant="outline" disabled={!canShow(marker.structureId)} onClick={()=>onShow(marker)}>Show structure</Button>
            <Button variant="ghost" aria-label={`Remove ${marker.type} marker on ${marker.structureName}`} onClick={()=>onRemove(marker.id)}>Remove</Button>
          </div>
        </article>;
      })}
    </>}
  </div>;
}
