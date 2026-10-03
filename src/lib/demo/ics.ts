/**
 * RFC 5545 compliant iCalendar (.ics) generator.
 * Enforces proper CRLF line endings, text escaping, UID, and line folding.
 */

export interface CalendarEvent {
  uid: string;
  summary: string;
  description?: string;
  location?: string;
  startIso: string; // e.g. 2026-10-15T12:00:00
  durationMinutes?: number;
}

function escapeText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}

function formatUtcDate(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
}

function foldLine(line: string): string {
  if (line.length <= 75) return line;
  const parts: string[] = [];
  parts.push(line.slice(0, 75));
  let rest = line.slice(75);
  while (rest.length > 74) {
    parts.push(' ' + rest.slice(0, 74));
    rest = rest.slice(74);
  }
  if (rest.length > 0) {
    parts.push(' ' + rest);
  }
  return parts.join('\r\n');
}

export function generateICS(event: CalendarEvent): string {
  const dtStamp = formatUtcDate(new Date());
  const startDate = new Date(event.startIso);
  const dtStart = formatUtcDate(startDate);

  const durationMs = (event.durationMinutes ?? 45) * 60 * 1000;
  const endDate = new Date(startDate.getTime() + durationMs);
  const dtEnd = formatUtcDate(endDate);

  const rawLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Senin Markan//Demo Calendar//TR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${event.uid}@seninmarkan.com`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${escapeText(event.summary)}`,
    event.description ? `DESCRIPTION:${escapeText(event.description)}` : null,
    event.location ? `LOCATION:${escapeText(event.location)}` : null,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR'
  ].filter(Boolean) as string[];

  const foldedLines = rawLines.map(foldLine);
  return foldedLines.join('\r\n') + '\r\n';
}
