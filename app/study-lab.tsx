import StudyPractice from './study-practice';
import {useState} from 'react';
import {Button} from '@/components/ui/button';
import {Sheet,SheetContent,SheetTitle,SheetDescription} from '@/components/ui/sheet';

const lessons = [
  {
    title:'Gait & muscle action', course:'ANAT1036 · KINE1003',
    terms:[
      ['Gait cycle','From initial contact of one foot to the next initial contact of that same foot.'],
      ['Stance / swing','In stance the foot contacts the ground. In swing it advances through the air.'],
      ['Dorsiflexion / plantarflexion','At the ankle, draw the top of the foot toward the shin or point the foot away.'],
      ['Tibialis anterior','This shin muscle helps lift the foot during swing. After heel contact it can lengthen under tension to slow the lowering of the forefoot.']
    ],
    question:'The forefoot lowers slowly after heel contact. What kind of muscle action controls it?',
    answer:'Eccentric action. The dorsiflexors produce force as they lengthen during loading response.',
    source:'https://now.aapmr.org/biomechanic-of-gait-and-treatment-of-abnormal-gait-patterns/',
    reading:'AAPM&R · Gait biomechanics'
  },
  {
    title:'Orthoses & fabrication', course:'ORTH1007 · ORTH1008',
    terms:[
      ['Orthosis','An external device that supports or changes the function of an existing body part. The plural is orthoses.'],
      ['Ankle-foot orthosis (AFO)','An orthosis that spans the foot and ankle. Its design influences which movements it supports or limits.'],
      ['Thermoplastic','A material that softens with heat and holds its new shape when cooled.'],
      ['Positive model','A three-dimensional replica of the body surface over which a technician can form material.']
    ],
    question:'Why might a technician choose a thermoplastic to form an AFO shell over a model?',
    answer:'The softened sheet can follow the contours of the model and retain them as it cools.',
    source:'https://www.guysandstthomas.nhs.uk/health-information/ankle-foot-orthosis',
    reading:'NHS · Ankle-foot orthoses'
  },
  {
    title:'Prosthetic components', course:'ORTH1008 · ORTH1010',
    terms:[
      ['Transtibial prosthesis','A device that replaces the missing part of a lower limb below the knee. The person retains their knee joint.'],
      ['Socket','The part that receives the residual limb and transfers load between the limb and prosthesis.'],
      ['Suspension','The means of keeping the prosthesis attached to the body.'],
      ['Pylon','A structural member connecting components such as the socket and prosthetic foot.']
    ],
    question:'As the foot leaves the ground, what keeps the prosthesis attached?',
    answer:'Suspension. A sleeve or locking liner can provide suspension in some designs.',
    source:'https://www.msdmanuals.com/professional/special-subjects/limb-prosthetics/fitting-the-prosthesis',
    reading:'MSD Manual · Prosthetic fitting'
  },
  {
    title:'Pressure & sensitivity', course:'KINE1003 · KINE1005',
    terms:[
      ['Interface','The contact region between two surfaces, such as skin and a liner.'],
      ['Average pressure','Normal force divided by contact area. Normal means perpendicular to the surface.'],
      ['Shear stress','Force parallel to a surface per unit area.'],
      ['Sensitivity','How someone perceives a stimulus. A pressure calculation alone cannot tell you how contact feels.']
    ],
    question:'If the same force acts over twice the area, what happens to average pressure?',
    answer:'It halves. The average still cannot tell you where local peaks occur or whether the person feels discomfort.',
    source:'https://www.georgebrown.ca/health-sciences/allied-health/prosthetic-orthotic-programs/entrance-exam-overview',
    reading:'George Brown · S407 study topics'
  }
];

function PressureDemo(){
  const [area,setArea]=useState(50);
  return <section className="study-demo">
    <label>Contact area · {area} cm²
      <input type="range" min="10" max="100" step="5" value={area}
        onChange={event=>setArea(Number(event.target.value))}/>
    </label>
    <output>100 N over {area} cm² = {(1000/area).toFixed(1)} kPa</output>
    <p>Illustrative average with a fixed force. This does not measure skin pressure or predict safe loads.</p>
  </section>;
}

interface Props {
  open:boolean;
  onOpenChange:(value:boolean)=>void;
  best:number|null;
  onChallenge?:()=>void;
  onExplore?:()=>void;
}

export default function StudyLab({open,onOpenChange,onExplore,onChallenge,best}:Props){
  const [index,setIndex]=useState(0);
  const lesson=lessons[index];
  const [practice,setPractice]=useState(true);
  return <Sheet open={open} onOpenChange={onOpenChange}>
    <SheetContent className="study-lab glass">
      <SheetTitle>Orthotics & prosthetics</SheetTitle>
      <SheetDescription>Technician study path · Independent S102 practice</SheetDescription>
      <div className="study-switch">
        <button aria-pressed={practice} onClick={()=>setPractice(true)}>Checkpoints</button>
        <button aria-pressed={!practice} onClick={()=>setPractice(false)}>Lessons</button>
      </div>
      <Button className="bone-launch" variant="outline" disabled={!onChallenge} onClick={onChallenge}>
        3D bone challenge · {best===null?'4 targets':'Best '+best+'/4'}
      </Button>
      <div hidden={!practice}><StudyPractice/></div>
      {!practice&&<>
      <div className="fitness-filters">
        <label htmlFor="study-topic">Study topic</label>
        <select id="study-topic" value={index} onChange={event=>setIndex(Number(event.target.value))}>
          {lessons.map((item,i)=><option key={item.title} value={i}>{item.title}</option>)}
        </select>
      </div>
      <a href="https://www.georgebrown.ca/programs/orthotic-prosthetic-technician-program-s102" target="_blank" rel="noreferrer">{lesson.course} · Suggested courses ↗</a>
      <dl>{lesson.terms.map(([term,meaning])=><div key={term}><dt>{term}</dt><dd>{meaning}</dd></div>)}</dl>
      {index===0&&<Button disabled={!onExplore} onClick={onExplore}>Explore tibialis anterior in 3D</Button>}
      {index===3&&<PressureDemo/>}
      <section key={lesson.title} className="study-demo">
        <strong>Test yourself</strong>
        <p>{lesson.question}</p>
        <details><summary>Check your answer</summary><p>{lesson.answer}</p></details>
      </section>
      <a href={lesson.source} target="_blank" rel="noreferrer">{lesson.reading} ↗</a>
      </>}
    </SheetContent>
  </Sheet>;
}
