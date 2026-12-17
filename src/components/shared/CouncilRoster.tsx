import {useEffect,useState} from 'react';
import {Users,Mail} from 'lucide-react';
import {councilNames,formatCouncilMonth,type CouncilKey,type CouncilSection,type PublicGovernance} from '../../data/governance-membership';
import {usePublicCouncils,PublicCouncilNotice} from '../../lib/PublicCouncilProvider';
import { Link } from 'react-router-dom';
import { Button } from '../ui/button';
import {adminPhotoSource} from '../../lib/photos';
function Portrait({image,alt,name,preview}:{image:string;alt:string;name:string;preview:boolean}){
  const [failed,setFailed]=useState(false);useEffect(()=>setFailed(false),[image]);
  return image&&!failed?<img src={preview?adminPhotoSource(image):image} alt={alt||`Portrait of ${name}`} loading="lazy" className="h-14 w-14 rounded-xl object-cover shrink-0 border border-oak-sand" onError={()=>setFailed(true)}/>:<span className="h-14 w-14 rounded-xl bg-oak-blue/10 text-oak-blue flex items-center justify-center shrink-0 font-semibold" aria-label={`Initials for ${name}`}>{name.split(/\s+/).map(n=>n[0]).slice(0,2).join('')}</span>;
}
export function CouncilRoster({data,council,preview=false}:{data:PublicGovernance;council:CouncilKey;preview?:boolean}){
  const positions=data.positions.filter(p=>p.committee_key===council&&(p.show_vacancy||data.appointments.some(a=>a.position_id===p.id&&data.people.some(person=>person.id===a.person_id)))).slice().sort((a,b)=>a.sort_order-b.sort_order||a.id.localeCompare(b.id));
  if(!positions.length)return <div className="rounded-xl border border-oak-sand p-6 space-y-4" role="status"><p>No members are currently listed for this council. Please contact the school for membership information.</p><Button asChild variant="outline"><Link to="/contact">Contact the school</Link></Button></div>;
  const sections:CouncilSection[]=council==='bopc'?['officers','liaisons','representatives']:['members'];
  const labels={members:'Members',officers:'Officers',liaisons:'Liaisons',representatives:'Parent representatives'};
  return <div className="space-y-8">{sections.map(section=>{
    const rows=positions.filter(p=>p.section===section);
    return <section key={section} aria-label={`${councilNames[council]} ${labels[section]}`}>
      {council==='bopc'&&<h3 className="text-xl font-heading font-bold text-oak-blue mb-4">{labels[section]}</h3>}
      {!rows.length?<p className="text-gray-600 rounded-xl border border-oak-sand p-5">No {labels[section].toLowerCase()} are currently listed. Please contact the school for membership information.</p>:<div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{rows.map(position=>{
        const assignment=data.appointments.find(a=>a.position_id===position.id),person=assignment&&data.people.find(p=>p.id===assignment.person_id);
        if(!person||!assignment)return position.show_vacancy?<article key={position.id} className="bg-white rounded-xl p-5 border border-dashed border-oak-sand"><Users className="text-oak-blue mb-3" size={24}/><h4 className="font-semibold text-gray-900">Vacant</h4><p className="text-sm text-oak-blue">{position.role}</p><p className="text-sm text-gray-600">{[position.grade_label,position.classroom_label,position.teacher_label].filter(Boolean).join(' · ')}</p></article>:null;
        const email=assignment.show_email?(assignment.email_override||person.public_email):'';
        return <article key={position.id} className="bg-white rounded-xl p-5 border border-oak-sand space-y-3">
          <div className="flex gap-3 items-start"><Portrait image={assignment.show_photo?person.image:''} alt={person.imageAlt} name={person.display_name} preview={preview}/><div className="min-w-0"><h4 className="font-semibold text-gray-900 break-words">{person.display_name}</h4><p className="text-sm text-oak-blue font-medium">{position.role}</p>{position.representation&&<p className="text-xs text-gray-600 capitalize">{position.representation}</p>}</div></div>
          {[position.grade_label,position.classroom_label,position.teacher_label].some(Boolean)&&<p className="text-sm text-gray-600">{[position.grade_label,position.classroom_label,position.teacher_label&&`Teacher: ${position.teacher_label}`].filter(Boolean).join(' · ')}</p>}
          {assignment.term_start&&<p className="text-xs text-gray-600">Term begins {formatCouncilMonth(assignment.term_start)}</p>}
          {assignment.term_end&&<p className="text-xs text-gray-600">Term ends {formatCouncilMonth(assignment.term_end)}</p>}
          {assignment.nominated&&<p className="text-xs text-gray-600">Nominated {formatCouncilMonth(assignment.nominated)}</p>}
          {assignment.school_year&&<p className="text-xs text-gray-600">School year {assignment.school_year}</p>}
          {email&&<a href={`mailto:${email}`} className="inline-flex items-center gap-2 text-sm text-oak-blue underline break-all"><Mail size={14}/>{email}</a>}
          {person.bio&&<p className="text-sm text-gray-600 whitespace-pre-line leading-relaxed">{person.bio}</p>}
          {assignment.note&&<p className="text-sm text-gray-600 whitespace-pre-line">{assignment.note}</p>}
        </article>;
      })}</div>}
    </section>;
  })}</div>;
}
export function CouncilRosterSection({council}:{council:CouncilKey}){
  const content=usePublicCouncils();
  if(content.state!=='ready'||!content.data)return <PublicCouncilNotice label={`${councilNames[council]} membership`}/>;
  return <section className="py-6 lg:py-8 bg-oak-cream"><div className="max-w-7xl mx-auto px-6"><h2 className="text-2xl font-heading font-bold text-gray-900 mb-5">{council==='bopc'?'Council membership':'Current Members'}</h2><CouncilRoster data={content.data} council={council}/></div></section>;
}
