export const subjects = ['Anatomy','Physics','English','Workshop awareness'] as const;
type Question = {
  subject: typeof subjects[number];
  prompt: string;
  choices: string[];
  correct: number;
  why: string;
};

// Stable keys keep stored attempts linked to the same question across edits.
export const questions: Record<string,Question> = {
  ankle: {
    subject:'Anatomy', prompt:'You lift the top of your foot toward your shin. Which ankle movement is this?',
    choices:['Plantarflexion','Dorsiflexion','Inversion'], correct:1,
    why:'Dorsiflexion brings the foot toward the shin. Plantarflexion points it away.'
  },
  load: {
    subject:'Physics', prompt:'A pad carries a steady normal force. You double its contact area. What happens to average pressure?',
    choices:['It halves','It doubles','It stays the same'], correct:0,
    why:'Average pressure equals normal force divided by contact area. A larger denominator gives a smaller result.'
  },
  handoff: {
    subject:'English', prompt:'A handoff reads “After trimming the shell, inspect its edges before adding the liner.” What comes immediately after trimming?',
    choices:['Add the liner','Inspect the liner','Inspect the shell edges'], correct:2,
    why:'“Its” refers to the shell. The word “before” puts inspection ahead of adding the liner.'
  },
  diameter: {
    subject:'Workshop awareness', prompt:'Which instrument can directly measure the outside diameter of a small cylindrical part?',
    choices:['Protractor','Calliper','Spirit level'], correct:1,
    why:'The outside jaws of a calliper span the part. A protractor measures angles and a level checks orientation.'
  },
  knee: {
    subject:'Anatomy', prompt:'Which joint is retained in a transtibial amputation on the affected side?',
    choices:['Knee','Ankle','First toe joint'], correct:0,
    why:'Transtibial means through the lower leg below the knee. The knee remains.'
  },
  lever: {
    subject:'Physics', prompt:'A 20 N force acts perpendicular to a lever, 0.30 m from the pivot. What is the moment about the pivot?',
    choices:['60 N·m','0.6 N·m','6 N·m'], correct:2,
    why:'Multiply force by perpendicular distance. 20 N × 0.30 m gives 6 N·m.'
  },
  plural: {
    subject:'English', prompt:'Complete the note. “The technician labelled both ankle-foot ___.”',
    choices:['orthoses','orthosis','orthotics devices'], correct:0,
    why:'Orthosis is singular. Orthoses is the plural for two or more devices.'
  },
  forming: {
    subject:'Workshop awareness', prompt:'Which property makes a thermoplastic useful for forming a shell over a model?',
    choices:['It remains liquid when cool','It softens with heat and holds its shape when cool','It expands permanently on contact with air'], correct:1,
    why:'A softened sheet can follow the model contours and keep that shape after cooling.'
  },
  swing: {
    subject:'Anatomy', prompt:'Which muscle helps lift the front of the foot for clearance during swing?',
    choices:['Soleus','Gastrocnemius','Tibialis anterior'], correct:2,
    why:'Tibialis anterior dorsiflexes the ankle. The other two muscles act as plantarflexors.'
  },
  pressure: {
    subject:'Physics', prompt:'A normal force of 100 N acts over 50 cm² (0.005 m²). What is the average pressure?',
    choices:['2 kPa','20 kPa','200 kPa'], correct:1,
    why:'100 divided by 0.005 gives 20,000 pascals. Each kilopascal contains 1,000 pascals.'
  },
  clarity: {
    subject:'English', prompt:'Which handoff records a specific observation that a classmate could check?',
    choices:['The left strap measures 18 cm','The fit seems unusual','It looks a bit long'], correct:0,
    why:'The first note identifies the side, the component, the measured value and its unit.'
  },
  positive: {
    subject:'Workshop awareness', prompt:'What is the term for a solid replica of a limb used to shape a shell?',
    choices:['Negative impression','Suspension sleeve','Positive model'], correct:2,
    why:'A positive model reproduces the external contours. A negative impression is the hollow form.'
  },
  proximal: {
    subject:'Anatomy', prompt:'How would you describe the knee relative to the ankle on the same limb?',
    choices:['Distal','Proximal','Contralateral'], correct:1,
    why:'Proximal means closer to the limb’s attachment to the trunk. Contralateral means on the opposite side.'
  },
  torque: {
    subject:'Physics', prompt:'You halve the perpendicular moment arm. How must force change to keep the same moment?',
    choices:['Double it','Halve it','Keep it constant'], correct:0,
    why:'The product of force and moment arm must stay constant. Halving one factor requires doubling the other.'
  },
  sequence: {
    subject:'English', prompt:'“Record the revised width only after verifying the scale.” Which action must occur first?',
    choices:['Record the width','Change the units','Verify the scale'], correct:2,
    why:'“Only after” makes verification a prerequisite for recording the width.'
  },
  units: {
    subject:'Workshop awareness', prompt:'A drawing specifies a 3.5 cm strip. What width should you mark on a millimetre ruler?',
    choices:['350 mm','35 mm','0.35 mm'], correct:1,
    why:'Each centimetre contains 10 millimetres. Multiply 3.5 by 10 to get 35 mm.'
  }
};

export const rounds = [
  ['ankle','load','handoff','diameter','knee','lever','plural','forming'],
  ['swing','pressure','clarity','positive','proximal','torque','sequence','units']
];
export const ids = rounds.flat();
export type Progress = Record<string,{first:number; latest:number; day?:number; due?:number; stage?:number; earned?:boolean}>;
export const storageKey = 'recovere.study.v1';

export function parseProgress(raw:string|null):Progress {
  if(!raw) return {};
  const data=JSON.parse(raw);
  const valid:Progress={};
  for(const id of ids){
    const item=data?.[id];
    if(item && [item.first,item.latest].every(n=>Number.isInteger(n) && n>=0 && n<questions[id].choices.length)){
      valid[id]={
        first:item.first,latest:item.latest,
        day:Number.isSafeInteger(item.day)?item.day:undefined,
        due:Number.isSafeInteger(item.due)?item.due:undefined,
        stage:Number.isInteger(item.stage)&&item.stage>=0&&item.stage<=4?item.stage:0,
        earned:item.earned===true||item.first===questions[id].correct||item.latest===questions[id].correct
      };
    }
  }
  return valid;
}

export function localDay(date=new Date()){
  return Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000;
}

export function recordAnswer(scores:Progress,id:string,pick:number,day=localDay()):Progress {
  const old=scores[id];
  const right=pick===questions[id].correct;
  const intervals=[1,3,7,14];
  const early=right && old?.due!==undefined && old.due>day;
  const stage=old?.stage??0;
  return {...scores,[id]:{
    first:old?.first??pick, latest:pick, day, earned:right||!!old?.earned,
    stage:early?stage:right?Math.min(stage+1,intervals.length):0,
    due:early?old.due:right?day+intervals[Math.min(stage,intervals.length-1)]:day
  }};
}
