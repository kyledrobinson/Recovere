import {useBoneChallenge} from './study-bones';
import {MUSCLE_VIEW,normalizeAtlas,matchesAnatomy} from './anatomy';
import StudyLab from './study-lab';
import PersonalBodyMap from './personal-body-map';
import {proportionsKey,readProportions,type BodyProportions} from './body-proportions';
import MovementTrialForm from './movement-trial';
import FitnessLibrary from './fitness-library';
import AssessmentForm from './assessment-form';
import BodyHistory from './body-history';
import {markerStorageKey,readMarkers,symptomTypes,type SurfaceAnchor,type SymptomMarker,type SymptomType} from './symptoms';
import {flushSync} from 'react-dom';
import {registerAtlasTools} from './agent-tools';
import {useEffect,useMemo,useRef,useState} from 'react';
import {Activity,ArrowUpRight,ChevronRight,Focus,Info,Layers3,Pause,RotateCcw,RotateCw,Search,X} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Badge} from '@/components/ui/badge';
import {Slider} from '@/components/ui/slider';
import {Switch} from '@/components/ui/switch';
import {Sheet,SheetContent,SheetTitle,SheetDescription} from '@/components/ui/sheet';
import {Combobox,ComboboxInput,ComboboxContent,ComboboxList,ComboboxItem,ComboboxEmpty} from '@/components/ui/combobox';
import AnatomyScene from './scene';
import {DEFAULT_VISIBLE,SYSTEMS,canMarkPart,isBodyView,isPartVisible,EXPLANATIONS,explanation,type Atlas,type Concept,type SceneState,type SystemId,type View} from './anatomy';
const initial:SceneState={explode:0,visible:DEFAULT_VISIBLE,selected:[],isolate:false,view:'three-quarter',rotate:false,reset:0};
export default function Home(){
 const [expandedDetails,setExpandedDetails]=useState(false);
 const [stored] = useState(() => {
  try { return {markers:readMarkers(),available:true}; }
  catch { return {markers:[],available:false}; }
 });
 const [symptoms,setSymptoms]=useState<SymptomMarker[]>(stored.markers);
 const [targeting,setTargeting]=useState(false);
 const [draft,setDraft]=useState<SurfaceAnchor|null>(null);
 const [showSymptoms,setShowSymptoms]=useState(false);
 const [showPersonal,setShowPersonal]=useState(false);
 const [proportions,setProportions]=useState(readProportions);
 const [showFitness,setShowFitness]=useState(false);
 const [showStudy,setShowStudy]=useState(false);
 const [trialId,setTrialId]=useState<string|null>(null);
 const trialMarker=symptoms.find(marker=>marker.id===trialId);
 const [assessmentId,setAssessmentId]=useState<string|null>(null);
 const assessmentMarker=symptoms.find(marker=>marker.id===assessmentId);
 const [storageError,setStorageError]=useState('');
 const detailTitle=useRef<HTMLHeadingElement>(null);
 const [baseAtlas,setAtlas]=useState<Atlas|null>(null),[state,setState]=useState(initial),[progress,setProgress]=useState(0),[error,setError]=useState(''),[panel,setPanel]=useState<'layers'|'search'|null>(null),[details,setDetails]=useState(false),[about,setAbout]=useState(false),[query,setQuery]=useState(''),[chosen,setChosen]=useState<Concept|null>(null);
 useEffect(()=>{const abort=new AbortController();setProgress(0);setError('');setAtlas(null);setChosen(null);setDetails(false);setState({...initial,visible:DEFAULT_VISIBLE});fetch('/models/atlas.json',{signal:abort.signal}).then(r=>{if(!r.ok)throw new Error('The anatomy catalogue could not be loaded.');return r.json();}).then(data=>setAtlas(normalizeAtlas(data as Atlas))).catch(e=>{if(e.name!=='AbortError')setError(e.message);});return()=>abort.abort();},[]);
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.key==='/'&&!(e.target instanceof HTMLInputElement)&&!(e.target instanceof HTMLTextAreaElement)){e.preventDefault();setPanel('search');setDetails(false);}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);},[]);
 const [regional,setRegional]=useState<Atlas|null>(null);
 const [detailed,setDetailed]=useState(false);
 const [regionalError,setRegionalError]=useState(false);
 useEffect(()=>{
  const controller=new AbortController();
  fetch('/models/tendons.json',{signal:controller.signal}).then(response=>{
   if(!response.ok)throw new Error();
   return response.json();
  }).then(setRegional).catch(()=>{if(!controller.signal.aborted)setRegionalError(true);});
  return ()=>controller.abort();
 },[]);
 const atlas=detailed?regional:baseAtlas;
 const allParts=useMemo(()=>new Map([...(baseAtlas?.parts??[]),...(regional?.parts??[])].map(p=>[p.id,p])),[baseAtlas,regional]);
 function switchAtlas(next:boolean){
  if(next===detailed)return;
  setProgress(0);
  setError('');
  setDetailed(next);
  setQuery('');
  setState({...initial,visible:next?MUSCLE_VIEW:DEFAULT_VISIBLE});
 }
 const parts=useMemo(()=>new Map(atlas?.parts.map(p=>[p.id,p])),[atlas]);
 const bones=useBoneChallenge(parts,state.reset);
 const counts=useMemo(()=>Object.fromEntries(SYSTEMS.map(s=>[s.id,atlas?.parts.filter(p=>p.system===s.id).length??0])),[atlas]);
 const activeSystems=SYSTEMS.filter(s=>counts[s.id]>0);
 const selectedParts=state.selected.map(id=>parts.get(id)).filter(p=>!!p),selected=selectedParts[0],system=SYSTEMS.find(s=>s.id===selected?.system);
 const visibleCount=atlas?.parts.filter(p=>isPartVisible(p,state)).length??0;
 const results=useMemo(()=>{if(!atlas)return[];const term=query.toLowerCase().trim();if(!term&&detailed)return atlas.concepts.filter(c=>/^(Right|Left) (infraspinatus|long head of biceps brachii|flexor carpi radialis|rectus femoris|tibialis anterior|calcaneal).*tendon/.test(c.name));if(!term)return ['heart','brain','liver','stomach','spleen','pancreas','urinary bladder','trachea'].map(name=>atlas.concepts.find(c=>c.name.toLowerCase()===name)).filter((x):x is Concept=>!!x);return atlas.concepts.filter(c=>matchesAnatomy(c,term)).sort((a,b)=>a.name.length-b.name.length).slice(0,80);},[atlas,query,detailed]);
 const choose=(c:Concept)=>{setTargeting(false);setExpandedDetails(false);setChosen(c);setState(s=>({...s,selected:c.elements,isolate:false,rotate:false}));setDetails(true);setPanel(null);};
 useEffect(()=>{if(!atlas)return;return registerAtlasTools(atlas,c=>flushSync(()=>choose(c)));},[atlas]);
 const choosePart=(id:string)=>{setTargeting(false);setExpandedDetails(false);const p=allParts.get(id);if(!p)return;switchAtlas(id.startsWith("za1-"));setChosen({id:p.conceptId,name:p.name,elements:[id]});setState(s=>({...s,selected:[id],isolate:false,rotate:false}));setDetails(true);setPanel(null);};
 const toggle=(id:SystemId)=>{
  setDetails(false);
  setTargeting(false);
  setState(s=>{
   const visible=s.visible.includes(id)?s.visible.filter(x=>x!==id):[...s.visible,id];
   const next={...s,selected:[],isolate:false,visible};
   return isBodyView(next)?{...next,explode:0}:next;
  });
 };
 const bodyView=isBodyView(state);
 const showPreset=(visible:SystemId[],next=false)=>{
  switchAtlas(next);
  setTargeting(false);
  setDetails(false);
  setPanel(null);
  setChosen(null);
  setState(s=>({...s,visible,selected:[],isolate:false,explode:0,rotate:false}));
 };
 const reset=()=>{switchAtlas(false);setTargeting(false);setState(s=>({...initial,visible:DEFAULT_VISIBLE,reset:s.reset+1}));setChosen(null);setDetails(false);setPanel(null);};
 const openPanel=(next:'layers'|'search')=>{setDetails(false);setPanel(p=>p===next?null:next);};
 const placing=targeting&&selectedParts.length>0;
 const canMark=selectedParts.some(canMarkPart);
 function saveMarkers(next:SymptomMarker[]){
  try{
   if(!stored.available)throw new Error('Storage unavailable');
   localStorage.setItem(markerStorageKey,JSON.stringify(next));
   setSymptoms(next);
   setStorageError('');
   return true;
  }catch{
   setStorageError('Markers could not be saved in this browser. Check that local storage is available.');
   return false;
  }
 }
 return <main className={bones.active?"studio bone-round":"studio"}>
  {atlas&&<AnatomyScene atlas={atlas} proportions={proportions} state={bones.active?bones.scene:{...state,inspectorOpen:details&&selectedParts.length>0,inspectorExpanded:expandedDetails}} onSelect={bones.active?bones.select:choosePart} targeting={!bones.active&&placing} draft={bones.active?null:draft} symptoms={bones.active?[]:symptoms} onAnchor={anchor=>{
   const part=parts.get(anchor.structureId);
   if(!part||!canMarkPart(part))return;
   setDraft(anchor);
   setTargeting(false);
   setStorageError('');
   setShowSymptoms(true);
  }} onProgress={n=>{setProgress(n);if(n===100)setError('');}} onError={setError}/>}
  {bones.active?bones.panel(()=>{setPanel(null);setShowStudy(true);}):<>
  <div className="vignette"/>
  <header className="identity"><div className="eyebrow"><span className="status-dot"/> INTERACTIVE ANATOMY</div><h1>Human Atlas<Badge variant="outline" className="edition">3D</Badge></h1><div className="identity-meta">{atlas?atlas.parts.length.toLocaleString():'2,234'} modeled pieces <span>·</span> {detailed?'Z-Anatomy':'BodyParts3D'}</div></header>
  <nav className="top-actions" aria-label="Explorer panels"><Button variant="outline" onClick={()=>{setDetails(false);setPanel(null);setTargeting(false);setShowStudy(true);}}>Study</Button><Button variant="ghost" className={panel==='search'?'active':''} onClick={()=>openPanel('search')} aria-label="Search anatomy"><Search size={18}/><span>Find a structure</span><kbd>/</kbd></Button><Button variant="ghost" className="icon-button" aria-label="About this atlas" onClick={()=>{setDetails(false);setPanel(null);setAbout(true);}}><Info size={18}/></Button></nav>
  <section className={`layers-panel glass ${panel==='layers'?'mobile-open':''}`} aria-label="Anatomical layers">
   <div className="panel-heading"><span>Systems</span><Button variant="ghost" className="mobile-only icon-button" onClick={()=>setPanel(null)} aria-label="Close systems"><X size={18}/></Button><Badge variant="secondary" className="desktop-only small-number">{activeSystems.length}</Badge></div>
   <div className="layer-presets">
    <Button variant="ghost" aria-pressed={bodyView} onClick={()=>showPreset(DEFAULT_VISIBLE)}>Body</Button>
    <Button variant="ghost" aria-pressed={!detailed&&state.visible.length===MUSCLE_VIEW.length&&MUSCLE_VIEW.every(id=>state.visible.includes(id))} onClick={()=>showPreset(MUSCLE_VIEW)}>Muscles</Button>
    <Button variant="ghost" aria-pressed={state.visible.length===1&&state.visible[0]==='skeletal'} onClick={()=>showPreset(['skeletal'])}>Skeleton</Button>
    <Button variant="ghost" aria-pressed={!detailed&&activeSystems.every(x=>state.visible.includes(x.id))} onClick={()=>showPreset(activeSystems.map(x=>x.id))}>All layers</Button>
    <Button variant="ghost" aria-pressed={state.visible.length===6&&['cardiac','respiratory','digestive','urinary','endocrine','reproductive'].every(id=>state.visible.includes(id as SystemId))} onClick={()=>showPreset(['cardiac','respiratory','digestive','urinary','endocrine','reproductive'])}>Organs</Button>
    <Button variant="ghost" aria-pressed={detailed} disabled={!regional||!baseAtlas} onClick={()=>showPreset(MUSCLE_VIEW,true)}>Tendon atlas</Button>
   </div>
   {regionalError&&<p role="alert">Tendon atlas unavailable. Reload to retry.</p>}
   {detailed&&<p className="tendon-note">Blue marks tendon regions. Tap to inspect. Markers stay in their original atlas.</p>}
   <div className="system-list">{activeSystems.map(s=><div className={`system-row ${state.visible.includes(s.id)?'enabled':''}`} key={s.id}><Button variant="ghost" className="system-name" title={`Show only ${s.name.toLowerCase()}`} onClick={()=>showPreset([s.id],detailed)}><span className="system-dot" style={{background:s.color}}/>{s.name}<span className="system-count">{counts[s.id]}</span></Button><Switch checked={state.visible.includes(s.id)} onCheckedChange={()=>toggle(s.id)} aria-label={`Show ${s.name.toLowerCase()}`} /></div>)}</div>
   <div className="panel-foot"><span>{visibleCount.toLocaleString()} pieces visible</span><Button variant="ghost" onClick={()=>setState(s=>({...s,visible:[],selected:[],isolate:false}))}>Hide all</Button></div>
  </section>
  {panel==='search'&&<section className="search-panel glass" aria-label="Find anatomy"><div className="panel-heading"><span>Find a structure</span><Button variant="ghost" className="icon-button" onClick={()=>setPanel(null)} aria-label="Close search"><X size={18}/></Button></div><Combobox<Concept> items={results} value={null} onValueChange={value=>{if(value)choose(value);}} inputValue={query} onInputValueChange={setQuery} itemToStringLabel={c=>c.name} filter={null} open onOpenChange={open=>{if(!open)setPanel(null);}}><ComboboxInput autoFocus placeholder={detailed?"Biceps, tibialis, Achilles…":"Heart, femur, cranial nerve…"} aria-label="Search named anatomical structures" showTrigger={false}/><ComboboxContent className="anatomy-search-results"><ComboboxEmpty>No structures match your search.</ComboboxEmpty><ComboboxList>{(c:Concept)=><ComboboxItem key={c.id} value={c}><span className="search-result-name">{c.name}</span><span className="small-number">{c.elements.length} {c.elements.length===1?'piece':'pieces'}</span></ComboboxItem>}</ComboboxList></ComboboxContent></Combobox><p className="search-note">{query?'Showing up to 80 matches. Refine your search to find smaller structures.':'Search by name or select a suggested structure.'}</p></section>}
  <nav className="view-controls glass" aria-label="Camera controls">{(['three-quarter','front','side','back'] as View[]).map((v,i)=><Button variant="ghost" key={v} className={state.view===v?'active':''} aria-pressed={state.view===v} disabled={state.explode>.8&&v!=='front'} onClick={()=>setState(s=>({...s,view:v,reset:s.reset+1,rotate:false}))} title={`${v} view`} aria-label={`${v} view`}><span>{['¾','F','S','B'][i]}</span></Button>)}<i/><Button variant="ghost" disabled={state.explode>=.4} aria-label={state.rotate?'Pause rotation':'Rotate body'} title="Auto rotate" className={state.rotate?'active':''} onClick={()=>setState(s=>({...s,rotate:!s.rotate}))}>{state.rotate?<Pause size={17}/>:<RotateCw size={18}/>}</Button><Button variant="ghost" aria-label="Reset view and layers" title="Reset" onClick={reset}><RotateCcw size={17}/></Button></nav>
  {(!state.visible.includes('tendon')||state.isolate||state.explode>.95)&&<div className="scene-caption"><span className="caption-line"/><span>{state.isolate?(chosen?.name??'SELECTED STRUCTURE'):state.explode>.95?'ANATOMICAL INVENTORY':state.explode>.05?'SEPARATED STRUCTURES':'ADULT MALE REFERENCE'}</span><span className="caption-line"/></div>}
  <div className="bottom-dock glass"><Button variant="ghost" className="mobile-only dock-layers" onClick={()=>openPanel('layers')} aria-label="Open system layers"><Layers3 size={20}/><span>Systems</span></Button>{bodyView?<div className="explode-control body-dock-copy">
   <strong>Body map</strong>
   <span>{symptoms.some(m=>!m.structureId.startsWith("za1-"))?'BodyParts3D markers shown through the surface':'Tap the body to inspect or mark a symptom.'}</span>
  </div>:<div className="explode-control"><div className="explode-label"><label id="explode-label">Explode anatomy</label><output>{Math.round(state.explode*100)}<span>%</span></output></div><Slider aria-labelledby="explode-label" min={0} max={100} step={1} value={[state.explode*100]} onValueChange={v=>setState(s=>({...s,explode:(Array.isArray(v)?v[0]:v)/100,view:(Array.isArray(v)?v[0]:v)>80?'front':s.view,rotate:false}))}/><div className="slider-endpoints"><span>Assembled</span><span>Every piece</span></div></div>}<Button variant="ghost" className="dock-reset" onClick={reset} aria-label="Assemble and reset"><RotateCcw size={18}/><span>Reset</span></Button></div>
  <footer className="studio-footer"><span>{state.explode>.8?'Drag to pan':'Drag to orbit'} <b>·</b> Pinch to zoom <b>·</b> Tap to inspect</span><Button variant="ghost" onClick={()=>{setDetails(false);setPanel(null);setAbout(true);}}>Source & credits <ArrowUpRight size={12}/></Button></footer>
  {progress<100&&!error&&<div className="loading glass" role="status"><Activity size={18}/><div><strong>Preparing the anatomy</strong><span>{progress}% · Loading {atlas?.parts.length.toLocaleString()??'2,234'} pieces</span><div className="loading-track"><i style={{width:`${progress}%`}}/></div></div></div>}
  {error&&<div className="loading glass error" role="alert"><p>{error}</p><Button variant="ghost" onClick={()=>location.reload()}>Reload viewer</Button></div>}
  <div className="symptom-library atlas-library-actions">
  <Button onClick={()=>{setDetails(false);setTargeting(false);setShowSymptoms(true);}}>Body history ({symptoms.length})</Button>
   <Button variant="outline" onClick={()=>{setDetails(false);setPanel(null);setTargeting(false);setShowFitness(true);}}>Fitness videos</Button>
   <Button variant="outline" onClick={()=>{setDetails(false);setTargeting(false);setPanel(null);setShowPersonal(true);}}>Personalize</Button>
  </div>
  <PersonalBodyMap open={showPersonal} onOpenChange={setShowPersonal} value={proportions} onSave={(value:BodyProportions)=>{
   try{localStorage.setItem(proportionsKey,JSON.stringify(value));}
   catch{return false;}
   setProportions(value);
   showPreset(DEFAULT_VISIBLE);
   return true;
  }}/>
  <FitnessLibrary open={showFitness} onOpenChange={setShowFitness}/>
  <StudyLab best={bones.best} onChallenge={progress===100&&!error?()=>{setShowStudy(false);switchAtlas(false);bones.start();}:undefined} open={showStudy} onOpenChange={setShowStudy} onExplore={baseAtlas ? ()=>{
   const muscle=baseAtlas.concepts.find(c=>c.id==='FMA22532');
   if(muscle){
    setShowStudy(false);
    switchAtlas(false);
    choose(muscle);
    setState(s=>({...s,visible:['skeletal'],view:'front',explode:0,reset:s.reset+1}));
   }
  }:undefined}/>
  {placing&&<div className="target-instructions glass" role="status">
   <span>Tap the selected anatomy to mark a symptom.</span>
   <Button variant="ghost" onClick={()=>{setTargeting(false);setDetails(true);}}>Cancel</Button>
  </div>}
  <Sheet open={showSymptoms} onOpenChange={open=>{
   setShowSymptoms(open);
   if(!open){setDraft(null);setAssessmentId(null);setTrialId(null);setStorageError('');}
  }}>
   <SheetContent className="symptom-sheet glass">
    <SheetTitle>{draft?'Record a symptom':assessmentMarker?'Assess symptom':trialMarker?'Movement trial':'Body history'}</SheetTitle>
    <SheetDescription>Symptoms are reported near or on the selected structure. This does not identify a diagnosis.</SheetDescription>
    {draft?<form key={draft.structureId} onSubmit={event=>{
     event.preventDefault();
     const fields=new FormData(event.currentTarget);
     const type=fields.get('type') as SymptomType;
     const intensity=Number(fields.get('intensity'));
     const notes=String(fields.get('notes')??'').trim();
     if(!symptomTypes.includes(type)||!Number.isInteger(intensity)||intensity<0||intensity>10)return;
     if(saveMarkers([...symptoms,{...draft,id:crypto.randomUUID(),type,intensity,notes,recordedAt:new Date().toISOString()}])){
      setDraft(null);
      setShowSymptoms(false);
      setDetails(true);
     }
    }}>
     <p><strong>{draft.structureName}</strong></p>
     <label>Symptom<select name="type">{symptomTypes.map(type=><option key={type}>{type}</option>)}</select></label>
     <label>Intensity (0–10)<input name="intensity" type="number" min="0" max="10" step="1" defaultValue="5" required/></label>
     <label>Notes (optional)<textarea name="notes" rows={3} maxLength={500} placeholder="Sensation, trigger, or context"/></label>
     <Button type="submit">Save marker</Button>
    </form>:assessmentMarker?<AssessmentForm key={assessmentMarker.id} marker={assessmentMarker}
      onCancel={()=>{setAssessmentId(null);setStorageError('');}}
      onSave={assessment=>{
       if(saveMarkers(symptoms.map(marker=>marker.id===assessmentMarker.id?{...marker,assessment}:marker))){
        setAssessmentId(null);
       }
      }}/>:trialMarker?<MovementTrialForm marker={trialMarker}
      onBack={()=>{setTrialId(null);setStorageError('');}}
      onSave={trial=>saveMarkers(symptoms.map(marker=>marker.id===trialMarker.id?{...marker,trial}:marker))}
     />:<BodyHistory onTrial={id=>{setStorageError('');setTrialId(id);}} onAssess={id=>{setStorageError('');setAssessmentId(id);}} markers={symptoms} canShow={id=>allParts.has(id)} onShow={marker=>{
      choosePart(marker.structureId);
      // Face the saved surface when returning from the other atlas.
      setState(s=>({...s,isolate:true,explode:0,view:marker.normal[2]<0?'back':'front',reset:s.reset+1}));
      setShowSymptoms(false);
    }} onRemove={id=>saveMarkers(symptoms.filter(marker=>marker.id!==id))}/>}
    {storageError&&<p role="alert">{storageError}</p>}
   </SheetContent>
  </Sheet>
  <Sheet open={details&&selectedParts.length>0} modal={false} disablePointerDismissal onOpenChange={setDetails}><SheetContent initialFocus={detailTitle} className={`detail-sheet glass ${state.isolate?'is-isolated':''} ${expandedDetails?'details-expanded':''}`} showCloseButton={true}><div className="detail-header"><div className="detail-accent" style={{background:system?.color}}/><div className="eyebrow">{system?.name??'ANATOMY'}</div><SheetTitle ref={detailTitle} tabIndex={-1} className="structure-title">{chosen?.name}</SheetTitle><Button variant="ghost" className="mobile-detail-toggle" aria-controls="structure-details" aria-expanded={expandedDetails} onClick={()=>setExpandedDetails(open=>!open)}>{expandedDetails?'Hide details':'Show details'}</Button></div><div id="structure-details" className="detail-scroll" key={`${chosen?.id}-${state.isolate}`}><SheetDescription className="structure-description">{detailed&&selected?.system==='tendon'?'Z-Anatomy labels this surface as tendon. Region numbers distinguish separate patches on the same source object. They do not indicate individual digits or distinct anatomical tendons.':chosen&&selected?explanation(chosen.name,selected.system):''}</SheetDescription>{chosen&&!EXPLANATIONS[chosen.name.toLowerCase()]&&<span className="context-note">System overview · structure identified from source anatomy</span>}<div className="structure-meta"><span>Atlas reference<strong>{chosen?.id}</strong></span><span>Selected pieces<strong>{state.selected.length.toLocaleString()}</strong></span></div>{selectedParts.length>1&&<div className="member-list"><h3>Included structures</h3>{selectedParts.slice(0,50).map(p=><Button variant="ghost" key={p.id} onClick={()=>choosePart(p.id)}><span>{p.name}</span><ChevronRight size={14}/></Button>)}{selectedParts.length>50&&<p>And {selectedParts.length-50} more modeled pieces.</p>}</div>}<a className="source-link" href={detailed?"https://github.com/Z-Anatomy/Models-of-human-anatomy":"https://lifesciencedb.jp/bp3d/"} target="_blank" rel="noreferrer">View anatomical source <ArrowUpRight size={14}/></a></div><div className="detail-actions">{canMark&&<Button variant="outline" onClick={()=>{setDetails(false);setPanel(null);setTargeting(true);setState(s=>({...s,rotate:false}));}}>Mark symptom</Button>}<Button className={`primary-action ${state.isolate?'active':''}`} onClick={()=>setState(s=>({...s,isolate:!s.isolate,explode:0}))}><Focus size={18}/>{state.isolate?'Show surrounding anatomy':'Isolate structure'}<ChevronRight size={16}/></Button><Button variant="ghost" className="secondary-action" onClick={()=>{setState(s=>({...s,selected:[],isolate:false}));setDetails(false);}}>Clear selection</Button></div></SheetContent></Sheet>
  <Sheet open={about} onOpenChange={setAbout}><SheetContent className="about-sheet glass"><div className="eyebrow">SOURCE & SCOPE</div><SheetTitle className="structure-title">A body, revealed.</SheetTitle><SheetDescription>Explore BodyParts3D and the separate Z-Anatomy tendon atlas.</SheetDescription><div className="about-copy"><p><strong>Male · BodyParts3D</strong><br/>2,234 individual meshes and 3,432 named concepts from an adult male reference anatomy.</p><p>This reference does not contain every human structure or variation. Named concepts can contain multiple pieces; each source mesh is rendered once.</p><p>Colors and system groupings are designed for exploration. The geometry is simplified for the web, and short explanations provide general educational context. This is an anatomical reference, not a diagnostic or surgical tool.</p><h3>Tendon atlas · Z-Anatomy</h3><p>Gauthier Kervyn and Z-Anatomy contributors, based on BodyParts3D. Adapted into selectable muscle and tendon regions under CC BY-SA 4.0. Coverage varies by muscle.</p><a href="/ATTRIBUTION.md" target="_blank" rel="noreferrer">Sources, licences and modifications</a><a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a><h3>Source</h3><p>BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International.</p><a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html" target="_blank" rel="noreferrer">Dataset license <ArrowUpRight size={14}/></a><a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html" target="_blank" rel="noreferrer">Original geometry & metadata <ArrowUpRight size={14}/></a><a href="https://academic.oup.com/nar/article/37/suppl_1/D782/1000752" target="_blank" rel="noreferrer">Read the source publication <ArrowUpRight size={14}/></a></div></SheetContent></Sheet>
 </>}
 </main>;
}
