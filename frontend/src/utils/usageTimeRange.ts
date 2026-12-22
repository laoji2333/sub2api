import { formatDateTimeLocalInput } from '@/utils/format'

export const getLast24HoursRangeDates = (): { start: string; end: string } => {
  const now = Date.now() / 1000
  return {
    start: formatDateTimeLocalInput(now - 24 * 60 * 60),
    end: formatDateTimeLocalInput(now)
  }
}

// Parse date-only links at local midnight, just like datetime-local input.
export const localBoundary = (value: string, end = false) => {
  if (value.includes('T')) return new Date(value)
  const date = new Date(value + 'T00:00')
  if (end) date.setDate(date.getDate() + 1)
  return date
}

export const getGranularityForRange = (start: string, end: string): 'day' | 'hour' => {
  const startTime = localBoundary(start).getTime()
  const endTime = localBoundary(end).getTime()
  return endTime - startTime <= 24 * 60 * 60 * 1000 ? 'hour' : 'day'
}
