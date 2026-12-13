import {useState} from 'react';
import {ArrowUpRight} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Sheet,SheetContent,SheetTitle,SheetDescription} from '@/components/ui/sheet';
import {fitnessVideos} from './fitness-videos';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const regions = [...new Set(fitnessVideos.map(video=>video.region))].sort();
const categories = [...new Set(fitnessVideos.map(video=>video.category))].sort();

export default function FitnessLibrary({open,onOpenChange}: Props) {
  const [query,setQuery] = useState('');
  const [region,setRegion] = useState('');
  const [category,setCategory] = useState('');
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const results = fitnessVideos.filter(video=>{
    if ((region && video.region!==region) || (category && video.category!==category)) return false;
    const searchable = [video.title,video.creator,video.region,video.category,video.keywords].join(' ').toLowerCase();
    return terms.every(term=>searchable.includes(term));
  });

  return <Sheet open={open} onOpenChange={onOpenChange}>
    <SheetContent className="fitness-library glass">
      <SheetTitle>Fitness video library</SheetTitle>
      <SheetDescription>Browse general fitness and movement education. Videos open on the publisher’s site.</SheetDescription>
      <div className="fitness-filters">
        <label htmlFor="fitness-search">Search videos</label>
        <input id="fitness-search" type="search" placeholder="Movement, topic, or creator" value={query}
          onChange={event=>setQuery(event.target.value)}/>
        <div className="fitness-filter-pair">
          <div>
            <label htmlFor="fitness-region">Body region</label>
            <select id="fitness-region" value={region} onChange={event=>setRegion(event.target.value)}>
              <option value="">All regions</option>
              {regions.map(value=><option key={value}>{value}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="fitness-category">Activity</label>
            <select id="fitness-category" value={category} onChange={event=>setCategory(event.target.value)}>
              <option value="">All activities</option>
              {categories.map(value=><option key={value}>{value}</option>)}
            </select>
          </div>
        </div>
      </div>
      <p role="status">{results.length} {results.length===1?'result':'results'}</p>
      {results.length===0 && <Button variant="outline" onClick={()=>{setQuery('');setCategory('');setRegion('');}}>Clear filters</Button>}
      <ul className="fitness-results">
        {results.map(video=><li key={video.id}>
          <p className="fitness-video-meta">{video.creator} &middot; {video.category} &middot; {video.region}</p>
          <h3><a href={video.sourceUrl} target="_blank" rel="noopener noreferrer">{video.title} <ArrowUpRight size={14} aria-hidden="true"/></a></h3>
          <p>{video.description}</p>
        </li>)}
      </ul>
    </SheetContent>
  </Sheet>;
}
