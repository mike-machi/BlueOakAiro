import { validDate } from './validation';
const months: Record<string, number> = {january:1,february:2,march:3,april:4,may:5,june:6,july:7,august:8,september:9,october:10,november:11,december:12};
/** Parse the displayed source date, not an inferred rescheduled date. Preserve qualifiers for review. */
export function parseLegacyMeetingDate(value: string): {date: string; qualifier: string} | null {
  if (validDate(value)) return {date:value,qualifier:''};
  const match=/^(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{1,2})(?:st|nd|rd|th)?[,.]?\s+(\d{4})(.*)$/i.exec(value.trim());
  if (!match) return null;
  const date=`${match[3]}-${String(months[match[1].toLowerCase()]).padStart(2,'0')}-${match[2].padStart(2,'0')}`;
  if (!validDate(date)) return null;
  const tail=match[4].trim();
  return {date,qualifier:tail.toLowerCase()==='view' ? '' : tail};
}
