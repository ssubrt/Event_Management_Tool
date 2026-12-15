export function isValidTimeZone(value: string) {
  try { new Intl.DateTimeFormat('en-US', { timeZone: value }); return true; }
  catch { return false; }
}

export function formatEventInput(value: string | Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date(value));
  const item = (type: string) => parts.find((part) => part.type === type)?.value ?? '00';
  return `${item('year')}-${item('month')}-${item('day')}T${item('hour')}:${item('minute')}`;
}

export function wallTimeToUtc(value: string, timeZone: string) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value) || !isValidTimeZone(timeZone)) throw new Error('Invalid event date or timezone');
  const target = Date.parse(`${value}:00Z`);
  if (!Number.isFinite(target)) throw new Error('Invalid event date');
  let candidate = target;
  for (let attempt = 0; attempt < 4; attempt++) {
    const shown = Date.parse(`${formatEventInput(new Date(candidate), timeZone)}:00Z`);
    const next = candidate + (target - shown);
    if (next === candidate) break;
    candidate = next;
  }
  const result = new Date(candidate);
  if (formatEventInput(result, timeZone) !== value) throw new Error('This local time does not exist in the selected timezone');
  return result;
}

export function formatEventTime(value: string | Date, timeZone: string) {
  return new Intl.DateTimeFormat('en-US', {
    timeZone, dateStyle: 'full', timeStyle: 'short',
  }).format(new Date(value)) + ` (${timeZone})`;
}
