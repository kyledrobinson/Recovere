import {useEffect,useRef,useState} from 'react';
import {Button} from '@/components/ui/button';
import {ids,localDay,recordAnswer,parseProgress,questions,rounds,storageKey,subjects,type Progress} from './study-questions';

type Session = {title:string; queue:string[]; index:number; pick?:number};

function loadProgress(){
  try { return {scores:parseProgress(localStorage.getItem(storageKey)),error:false}; }
  catch { return {scores:{} as Progress,error:true}; }
}

export default function StudyPractice(){
  const [{scores,error},setProgress]=useState(loadProgress);
  const [session,setSession]=useState<Session|null>(null);
  const [today,setToday]=useState(localDay);
  useEffect(()=>{
    const clock=window.setInterval(()=>setToday(localDay()),30000);
    return ()=>window.clearInterval(clock);
  },[]);
  const heading=useRef<HTMLHeadingElement>(null);
  function navigate(next:Session|null){
    setSession(next);
    requestAnimationFrame(()=>heading.current?.focus());
  }
  function start(title:string,queue:string[]){
    navigate({title,queue,index:0});
  }
  function answer(id:string,pick:number){
    if(!session || session.pick!==undefined) return;
    const updated=recordAnswer(scores,id,pick);
    setToday(localDay());
    try {
      localStorage.setItem(storageKey,JSON.stringify(updated));
      setProgress({scores:updated,error:false});
    } catch { setProgress({scores:updated,error:true}); }
    setSession({...session,pick});
  }
  const notice=error&&<p role="alert">Browser storage unavailable or unreadable. Progress may only last for this visit.</p>;
  if(session){
    const {queue,index,pick}=session;
    const id=queue[index];
    const q=questions[id];
    const done=pick!==undefined;
    return <div className="practice">
      <div className="study-row"><span>{session.title}</span><Button variant="outline" onClick={()=>navigate(null)}>Dashboard</Button></div>
      <progress aria-label="Session progress" value={index+Number(done)} max={queue.length}/>
      <p className="study-label">{q.subject} · {index+1} of {queue.length}</p>
      <h3 ref={heading} tabIndex={-1}>{q.prompt}</h3>
      <div className="study-choices" key={id}>
        {q.choices.map((choice,i)=><button type="button" key={i} disabled={done}
          className={done&&i===q.correct?'right':pick===i?'wrong':''}
          onClick={()=>answer(id,i)}>
          <b>{String.fromCharCode(65+i)}</b><span>{choice}</span>
          {done&&i===q.correct?'✓':pick===i?'✕':''}
        </button>)}
      </div>
      <div aria-live="polite">{done&&<section className="study-demo">
        <strong>{pick===q.correct?'Correct':'Answer · '+q.choices[q.correct]}</strong>
        <p>{q.why}</p>
        <Button onClick={()=>navigate(index+1===queue.length?null:{title:session.title,queue,index:index+1})}>
          {index+1===queue.length?'View results':'Next question'}
        </Button>
      </section>}</div>
      {notice}
    </div>;
  }

  const seen=ids.filter(id=>scores[id]);
  const missed=seen.filter(id=>scores[id].latest!==questions[id].correct);
  const due=seen.filter(id=>scores[id].latest===questions[id].correct && (scores[id].due??today)<=today);
  const daily=seen.filter(id=>scores[id].day===today).length;
  const earned=seen.filter(id=>scores[id].earned).length;
  const current=rounds.findIndex(round=>round.some(id=>!scores[id]));
  const remaining=rounds[current]?.filter(id=>!scores[id])??[];
  const title=current===0?'Foundations':'Applied skills';
  const review=()=>start('Review',missed);
  return <div className="practice">
    <div className="study-row study-label">
      <span>{daily>=4?'✓ Daily goal reached':'Daily goal · '+daily+' / 4 questions'}</span>
      <strong>{earned*10} XP</strong>
    </div>
    {due.length>0&&<Button variant="outline" onClick={()=>start('Spaced review',due)}>Due for review ({due.length})</Button>}
    <section className="study-hero">
      <p className="study-label">S102 practice · {seen.length} of {ids.length} answered</p>
      <h3 ref={heading} tabIndex={-1}>{remaining.length?title:missed.length?'Time for a second look':'Both checkpoints clear'}</h3>
      <progress aria-label="Questions attempted" value={seen.length} max={ids.length}/>
      <p>{remaining.length?'Two questions per subject in each checkpoint. Get feedback after every answer.':
        missed.length?'Try the questions you missed again. Your first scores stay on record.':'All your latest answers are correct. Revisit any subject below.'}</p>
      {remaining.length>0?<Button onClick={()=>start(title,remaining)}>
        {remaining.length===rounds[current].length?'Start':'Resume'} checkpoint {current+1} · {remaining.length} left
      </Button>:missed.length>0?<Button onClick={review}>Review missed questions ({missed.length})</Button>:null}
    </section>
    {missed.length>0&&remaining.length>0&&<Button variant="outline" onClick={review}>Review missed questions ({missed.length})</Button>}
    <div>
      <h3>Your results</h3>
      <p>Correct answers out of questions attempted. Choose a subject to practise it again.</p>
    </div>
    <div className="study-scores">
      <div><span>Subject</span><span>First</span><span>Latest</span></div>
      {subjects.map(subject=>{
        const group=seen.filter(id=>questions[id].subject===subject);
        const score=(field:'first'|'latest')=>group.length?
          group.filter(id=>scores[id][field]===questions[id].correct).length+' / '+group.length:'—';
        return <button key={subject} disabled={!group.length} onClick={()=>start(subject,group)}>
          <span>{subject}</span><span>{score('first')}</span><strong>{score('latest')}</strong>
        </button>;
      })}
    </div>
    {rounds.map((round,i)=>round.every(id=>scores[id])&&<div key={i} className="study-row">
      <span>Checkpoint {i+1} · First attempt</span><strong>{round.filter(id=>scores[id].first===questions[id].correct).length} / {round.length}</strong>
    </div>)}
    <details className="study-demo">
      <summary>Achievements · {[daily>=4,earned>=8,earned===ids.length].filter(Boolean).length} / 3</summary>
      <p>{daily>=4?'✓':'○'} Daily goal · Try four different questions today.</p>
      <p>{earned>=8?'✓':'○'} Halfway · Answer eight different questions correctly.</p>
      <p>{earned===ids.length?'✓':'○'} Full set · Get all 16 right at least once.</p>
      <p>Earn 10 XP the first time you get each question right. Correct answers return after 1, 3, 7 and then 14 days. A miss restarts the schedule.</p>
    </details>
    {notice||<p className="study-note">Progress saves in this browser. These independent practice scores don’t predict admission.</p>}
    <a href="https://www.georgebrown.ca/health-sciences/allied-health/prosthetic-orthotic-programs/prosthetic-orthotic-technician" target="_blank" rel="noreferrer">George Brown · S102 selection process ↗</a>
  </div>;
}
