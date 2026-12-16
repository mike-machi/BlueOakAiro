import {
  councilEditorial, type CouncilKey, type GovernanceData, type GovernancePerson,
  type GovernancePosition, type GovernanceAppointment,
} from '../../data/governance-membership';

type NewId = () => string;
const newId: NewId = () => 'local-' + crypto.randomUUID();
export interface CouncilRoleDraft {
  position: GovernancePosition;
  person: GovernancePerson;
  appointment: GovernanceAppointment;
  email: string;
  vacant: boolean;
}
const blankPerson = (id: NewId): GovernancePerson => ({
  ...councilEditorial(id()), display_name: '', public_email: '', bio: '', image: '', imageAlt: '',
});
const blankAppointment = (positionId: string, personId: string, id: NewId): GovernanceAppointment => ({
  ...councilEditorial(id()), position_id: positionId, person_id: personId,
  term_start: '', term_end: '', nominated: '', school_year: '', note: '', email_override: '',
  show_email: false, show_photo: false,
});
export function createCouncilRole(data: GovernanceData, committee: CouncilKey = 'bocc', id: NewId = newId): CouncilRoleDraft {
  const position: GovernancePosition = {
    ...councilEditorial(id()), committee_key: committee, section: committee === 'bopc' ? 'officers' : 'members',
    role: '', representation: '', grade_label: '', classroom_label: '', teacher_label: '',
    sort_order: Math.min(100000, Math.max(-1, ...data.positions.filter(p => p.committee_key === committee).map(p => p.sort_order)) + 1),
    show_vacancy: false,
  };
  const person = blankPerson(id);
  return { position, person, appointment: blankAppointment(position.id, person.id, id), email: '', vacant: false };
}
export function editCouncilRole(data: GovernanceData, positionId: string, id: NewId = newId): CouncilRoleDraft {
  const position = data.positions.find(p => p.id === positionId);
  if (!position) throw Error('This role is no longer available. Reload drafts and try again.');
  const appointment = data.appointments.find(a => a.position_id === positionId && a.status !== 'archived');
  const person = appointment && data.people.find(p => p.id === appointment.person_id);
  if (appointment && !person) throw Error('This role’s member is missing. Reload drafts and try again.');
  const member = person || blankPerson(id);
  return structuredClone({ position, person: member, appointment: appointment || blankAppointment(positionId, member.id, id), email: appointment?.email_override || member.public_email, vacant: !appointment });
}
export function replaceCouncilMember(draft: CouncilRoleDraft, id: NewId = newId): CouncilRoleDraft {
  const person = blankPerson(id);
  return { ...draft, person, appointment: blankAppointment(draft.position.id, person.id, id), email: '', vacant: false };
}
const profileKeys = ['display_name', 'public_email', 'bio', 'image', 'imageAlt'] as const;
const validEmail = (s: string) => !s || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
const validMonth = (s: string) => !s || /^(19|20|21)\d{2}-(0[1-9]|1[0-2])$/.test(s);
const upsert = <T extends {id: string}>(rows: T[], record: T): T[] => rows.some(r => r.id === record.id) ? rows.map(r => r.id === record.id ? record : r) : [...rows, record];

/** One local edit becomes one atomic snapshot update. Shared profiles are copied only when changed. */
export function saveCouncilRole(data: GovernanceData, draft: CouncilRoleDraft, id: NewId = newId): GovernanceData {
  const position = { ...draft.position, role: draft.position.role.trim(), reviewed: true };
  if (!position.role) throw Error('Enter a role or seat label.');
  if (position.status === 'archived') throw Error('Restore this role before editing it.');
  if (!['bocc', 'bofc', 'bopc'].includes(position.committee_key) || (position.committee_key === 'bopc' ? !['officers', 'liaisons', 'representatives'].includes(position.section) : position.section !== 'members')) throw Error('Choose a valid committee and section.');
  if (!Number.isSafeInteger(position.sort_order) || position.sort_order < 0 || position.sort_order > 100000) throw Error('Display order must be a whole number from 0 to 100000.');
  const positions = upsert(data.positions, position);
  const current = data.appointments.find(a => a.position_id === position.id && a.status !== 'archived');
  if (draft.vacant) return {
    ...data, positions,
    appointments: data.appointments.map(a => a.position_id === position.id && a.status !== 'archived' ? { ...a, status: 'archived', reviewed: true } : a),
  };
  const email = draft.email.trim();
  if (!draft.person.display_name.trim()) throw Error('Enter the member’s name, or mark this role as vacant.');
  if (!validEmail(email)) throw Error('Enter a valid email, or leave it blank.');
  const appointment = { ...draft.appointment, position_id: position.id, reviewed: true };
  if (![appointment.term_start, appointment.term_end, appointment.nominated].every(validMonth)) throw Error('Use YYYY-MM for term and nomination dates, for example 2028-08 for August 2028, or leave optional dates blank.');
  if (appointment.term_start && appointment.term_end && appointment.term_end < appointment.term_start) throw Error('Term end cannot precede the start.');
  const storedPerson = data.people.find(p => p.id === draft.person.id);
  if (storedPerson?.status === 'archived') throw Error('Choose an active member or enter a new member.');
  let person: GovernancePerson = {
    ...draft.person, display_name: draft.person.display_name.trim(), reviewed: true,
    // Nonempty emails can be role-specific. Clearing an email must not fall back to the shared profile.
    public_email: storedPerson ? (email ? storedPerson.public_email : '') : email,
  };
  const shared = data.appointments.some(a => a.person_id === person.id && a.id !== current?.id);
  if (storedPerson && shared && profileKeys.some(key => storedPerson[key] !== person[key])) {
    person = { ...person, ...councilEditorial(id()) };
  }
  appointment.person_id = person.id;
  appointment.email_override = email === person.public_email ? '' : email;
  appointment.show_email = Boolean(email && appointment.show_email);
  // Retain the outgoing membership when replacing a member or isolating a shared profile edit.
  if (!current || current.person_id !== person.id || current.id !== appointment.id) {
    appointment.id = data.appointments.some(a => a.id === appointment.id) ? id() : appointment.id;
    appointment.status = 'draft';
  }
  const appointments = data.appointments.map(a => a.position_id === position.id && a.status !== 'archived' && a.id !== appointment.id ? { ...a, status: 'archived' as const, reviewed: true } : a);
  return { people: upsert(data.people, person), positions, appointments: upsert(appointments, appointment) };
}

/** Archiving a role also ends its current membership; restoring never revives an old member implicitly. */
export function toggleCouncilRoleArchive(data: GovernanceData, positionId: string): GovernanceData {
  const position = data.positions.find(p => p.id === positionId);
  if (!position) throw Error('This role is no longer available.');
  const archiving = position.status !== 'archived';
  return {
    ...data,
    positions: data.positions.map(p => p.id === positionId ? { ...p, status: archiving ? 'archived' : 'draft', reviewed: true } : p),
    appointments: data.appointments.map(a => archiving && a.position_id === positionId && a.status !== 'archived' ? { ...a, status: 'archived', reviewed: true } : a),
  };
}
