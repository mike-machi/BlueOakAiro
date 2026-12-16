export const councilNames={bocc:'Charter Council',bofc:'Finance Committee',bopc:'Parent Council'} as const;
export type CouncilKey=keyof typeof councilNames;
export type CouncilSection='members'|'officers'|'liaisons'|'representatives';
export type CouncilKind='people'|'positions'|'appointments';
export interface CouncilEditorial {id:string;status:'draft'|'published'|'archived';reviewed:boolean;review_note:string;source_url:string}
export interface GovernancePerson extends CouncilEditorial {display_name:string;public_email:string;bio:string;image:string;imageAlt:string}
export interface GovernancePosition extends CouncilEditorial {committee_key:CouncilKey;section:CouncilSection;role:string;representation:string;grade_label:string;classroom_label:string;teacher_label:string;sort_order:number;show_vacancy:boolean}
export interface GovernanceAppointment extends CouncilEditorial {person_id:string;position_id:string;term_start:string;term_end:string;nominated:string;school_year:string;note:string;email_override:string;show_email:boolean;show_photo:boolean}
export interface GovernanceData {people:GovernancePerson[];positions:GovernancePosition[];appointments:GovernanceAppointment[]}
export interface GovernanceSnapshot extends GovernanceData {schema_version:2;revision:number}
type Public<T>=Omit<T,keyof Omit<CouncilEditorial,'id'>>;
export interface PublicGovernance {people:Public<GovernancePerson>[];positions:Public<GovernancePosition>[];appointments:Public<GovernanceAppointment>[]}
export const emptyGovernance=():GovernanceData=>({people:[],positions:[],appointments:[]});
export const councilEditorial=(id:string):CouncilEditorial=>({id,status:'draft',reviewed:true,review_note:'',source_url:''});

const months=['January','February','March','April','May','June','July','August','September','October','November','December'];
export function formatCouncilMonth(s:string){return /^\d{4}-(0[1-9]|1[0-2])$/.test(s)?`${months[Number(s.slice(5))-1]} ${s.slice(0,4)}`:'';}
