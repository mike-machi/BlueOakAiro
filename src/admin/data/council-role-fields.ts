import type {CouncilKey, GovernancePosition, GovernanceAppointment} from '../../data/governance-membership';

type PositionField = 'representation' | 'grade_label' | 'classroom_label' | 'teacher_label';
type MemberField = 'term_start' | 'term_end' | 'nominated' | 'school_year';
export const roleFieldDescriptions = {
  representation: {id:'role-representation', label:'Representation (optional)', hint:'The group this seat represents, such as Parent, Community, Administration or Faculty. Shown below the role.', placeholder:'For example, Parent or Community'},
  grade_label: {id:'role-grade', label:'Grade / group (optional)', hint:'The grade or group this parent represents. Shown on the public roster.', placeholder:'For example, Kindergarten or 4th Grade'},
  classroom_label: {id:'role-classroom', label:'Classroom (optional)', hint:'Use only to distinguish classes within a grade. Leave blank if the grade is enough.', placeholder:'For example, Room 3'},
  teacher_label: {id:'role-teacher', label:'Teacher (optional)', hint:'The teacher associated with this class representative. Shown with the grade and classroom.', placeholder:'For example, Ms. Smith'},
  term_start: {id:'role-term_start', label:'Term begins (optional)', hint:'First month of this member’s term. Use YYYY-MM, for example 2028-08 for August 2028. Leave blank if unknown.'},
  term_end: {id:'role-term_end', label:'Term ends (optional)', hint:'Last month of this member’s term. Use YYYY-MM, for example 2028-08 for August 2028, or leave blank. This date does not automatically remove the member.'},
  nominated: {id:'role-nominated', label:'Nominated (optional)', hint:'Month this member was nominated. Use YYYY-MM, for example 2028-08, or leave blank. This is not a term-end date.'},
  school_year: {id:'role-school-year', label:'School year (optional)', hint:'School year this member serves, such as 2026–2027. Shown on the public roster.'},
} as const;
export const councilFieldGuidance: Record<CouncilKey, string> = {
  bocc:'Charter Council uses representation and term dates. Class details, nomination dates and school year are not needed for a new role.',
  bofc:'Finance Committee uses representation and nomination month. Class details, term dates and school year are not needed for a new role.',
  bopc:'Parent Council uses a roster section and school year. Grade, classroom and teacher fields appear only for parent representatives.',
};

/** Keep blank, unrelated fields out of the form, but never conceal an existing saved value. */
export function councilRoleFields(position: GovernancePosition, appointment: GovernanceAppointment) {
  const positionFields: PositionField[] = position.committee_key !== 'bopc'
    ? ['representation']
    : position.section === 'representatives' ? ['grade_label', 'classroom_label', 'teacher_label'] : [];
  const memberFields: MemberField[] = position.committee_key === 'bocc'
    ? ['term_start', 'term_end'] : position.committee_key === 'bofc' ? ['nominated'] : ['school_year'];
  const otherPositionFields = (['representation','grade_label','classroom_label','teacher_label'] as PositionField[])
    .filter(key => !positionFields.includes(key) && Boolean(position[key].trim()));
  const otherMemberFields = (['term_start','term_end','nominated','school_year'] as MemberField[])
    .filter(key => !memberFields.includes(key) && Boolean(appointment[key].trim()));
  return {positionFields, memberFields, otherPositionFields, otherMemberFields};
}
