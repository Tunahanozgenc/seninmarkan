/**
 * Dynamic date generation for demo flows using Intl.DateTimeFormat (Europe/Istanbul).
 * Eliminates hard-coded date constants ("3 Eki", "06 Eki").
 */

export interface DemoDayOption {
  iso: string; // YYYY-MM-DD
  dayName: string; // "Pazartesi", "Salı"
  dayShort: string; // "Pzt", "Sal"
  dateShort: string; // "7 Eki"
  label: string; // "Bugün", "Yarın", or "Çar 7 Eki"
  restaurantLabel: string; // "Bu Akşam", "Yarın Akşam", or "Çar 7 Eki"
  isToday: boolean;
  isTomorrow: boolean;
}

export function nextDays(count: number = 6, baseDate: Date = new Date(), locale: string = 'tr-TR'): DemoDayOption[] {
  const timeZone = 'Europe/Istanbul';
  const result: DemoDayOption[] = [];

  const dayFormatter = new Intl.DateTimeFormat(locale, { timeZone, weekday: 'long' });
  const dayShortFormatter = new Intl.DateTimeFormat(locale, { timeZone, weekday: 'short' });
  const dateShortFormatter = new Intl.DateTimeFormat(locale, { timeZone, day: 'numeric', month: 'short' });
  const isoFormatter = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' });

  for (let i = 0; i < count; i++) {
    const d = new Date(baseDate.getTime() + i * 24 * 60 * 60 * 1000);
    const dayName = dayFormatter.format(d);
    const dayShort = dayShortFormatter.format(d).replace('.', '');
    const dateShort = dateShortFormatter.format(d);
    const iso = isoFormatter.format(d);

    const isToday = i === 0;
    const isTomorrow = i === 1;

    let label = `${dayShort} ${dateShort}`;
    let restaurantLabel = `${dayShort} ${dateShort}`;

    if (isToday) {
      label = 'Bugün';
      restaurantLabel = 'Bu Akşam';
    } else if (isTomorrow) {
      label = 'Yarın';
      restaurantLabel = 'Yarın Akşam';
    }

    result.push({
      iso,
      dayName,
      dayShort,
      dateShort,
      label,
      restaurantLabel,
      isToday,
      isTomorrow
    });
  }

  return result;
}
