import {useState} from 'react';
import {Button} from '@/components/ui/button';
import type {Part,SceneState} from './anatomy';

const targets=[
  {name:'femur',ids:['FJ3259','FJ3365'],hint:'Look for the long bone between the hip and knee.'},
  {name:'tibia',ids:['FJ3282','FJ3387'],hint:'Find the larger of the two lower leg bones, closer to the midline.'},
  {name:'right humerus',ids:['FJ3368'],hint:'Look between the shoulder and elbow. The model’s right is on your left in front view.'},
  {name:'left patella',ids:['FJ3275'],hint:'Find the kneecap on the model’s left. Zoom in from the front.'}
];
const bestKey='recovere.study.bones.best';
export function readBest(){
  try {
    const value=localStorage.getItem(bestKey);
    return value!==null && /^[0-4]$/.test(value)?Number(value):null;
  } catch {return null;}
}

export function useBoneChallenge(parts:Map<string,Part>,reset:number){
  const [index,setIndex]=useState(-1);
  const [pick,setPick]=useState<Part>();
  const [hint,setHint]=useState(false);
  const [score,setScore]=useState(0);
  const [best,setBest]=useState(readBest);
  const [failed,setFailed]=useState(false);
  const [camera,setCamera]=useState(0);
  const target=targets[index];
  const active=index>=0;
  const correct=target?.ids.includes(pick?.id??'');
  const solved=!!pick&&correct;
  function step(i:number){
    setPick(undefined);
    setHint(false);
    setIndex(i);
    setCamera(n=>n+1);
  }
  function start(){setScore(0);step(0);}
  function select(id:string){
    const part=parts.get(id);
    if(!part||!target||solved)return;
    const hit=target.ids.includes(id);
    const next=score+Number(hit&&!pick&&!hint);
    setPick(part);
    setScore(next);
    if(hit&&index===targets.length-1){
      const highest=Math.max(best??0,next);
      setBest(highest);
      try {localStorage.setItem(bestKey,String(highest));setFailed(false);}
      catch {setFailed(true);}
    }
  }
  const scene:SceneState={studyRound:true,visible:['skeletal'],explode:0,isolate:false,rotate:false,
    selected:pick?[pick.id]:[],view:'front',reset:reset+camera};
  function panel(onExit:()=>void){
    return <section className="bone-task glass" aria-label="3D anatomy challenge">
      <div className="study-row">
        <strong>{target?'Bone '+(index+1)+' of '+targets.length:'Round complete'}</strong>
        <Button variant="ghost" onClick={()=>{step(-1);onExit();}}>Exit to study</Button>
      </div>
      {target?<div aria-live="polite">
        <h2>Tap the {target.name}{target.ids.length>1?' on either side':''}</h2>
        {pick&&<p>{solved?'Correct! ':'Try again. You selected '}{pick.name}.</p>}
        {hint&&!solved&&<p>{target.hint}</p>}
        {!pick&&!hint&&<p>Drag to rotate. Pinch or scroll to zoom.</p>}
        <div className="study-row">
          {solved?<Button onClick={()=>step(index+1)}>{index===targets.length-1?'See results':'Next bone'}</Button>:
            <><Button variant="outline" disabled={hint} onClick={()=>setHint(true)}>Hint</Button>
            <Button variant="outline" onClick={()=>setCamera(n=>n+1)}>Reset view</Button></>}
        </div>
      </div>:<>
        <h2>{score} / {targets.length} on the first try without hints</h2>
        <p>{failed?'Could not save this result.':'Personal best · '+best+' / '+targets.length}</p>
        <Button onClick={start}>Play again</Button>
      </>}
    </section>;
  }
  return {active,start,select,scene,panel,best};
}
