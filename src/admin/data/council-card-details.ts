import {formatCouncilMonth,type GovernancePosition,type GovernanceAppointment} from '../../data/governance-membership';

export interface CouncilCardDetail { label:string; value:string }
/** Presentation only: concise committee-specific context, without changing stored records. */
export function councilCardDetails(position:GovernancePosition,appointment?:GovernanceAppointment):CouncilCardDetail[]{
  const details:CouncilCardDetail[]=[];
  const add=(label:string,value?:string)=>{if(value?.trim())details.push({label,value:value.trim()});};
  if(position.committee_key==='bocc'||position.committee_key==='bofc'){
    add('Represents',position.representation?position.representation[0].toUpperCase()+position.representation.slice(1):'');
  }
  if(position.committee_key==='bocc'){
    const start=formatCouncilMonth(appointment?.term_start||''),end=formatCouncilMonth(appointment?.term_end||'');
    if(start&&end)add('Term',`${start} – ${end}`);
    else if(end)add('Term ends',end);
    else if(start)add('Term begins',start);
  }else if(position.committee_key==='bofc'){
    add('Nominated',formatCouncilMonth(appointment?.nominated||''));
  }else{
    const sections={members:'Members',officers:'Officer',liaisons:'Liaison',representatives:'Class representative'};
    add('Section',sections[position.section]);
    add('Class',[position.grade_label,position.classroom_label].filter(Boolean).join(' · '));
    add('Teacher',position.teacher_label);
    add('School year',appointment?.school_year);
  }
  return details;
}
