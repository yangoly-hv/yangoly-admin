/** Today in Kyiv as YYYY-MM-DD. A fundraiser stays on the site through its end date. */
export const kyivToday = (now = new Date()) =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Kyiv',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now)

/** 2026-12-31 → 31.12.2026 */
export const formatIsoDate = (value?: string) => {
  if (!value) return ''
  const [year, month, day] = value.split('-')
  return year && month && day ? `${day}.${month}.${year}` : value
}
