import { describe, it, expect } from 'vitest'
import { appliesToDate } from './useRecurringTasks'

const tmpl = (overrides) => ({
  startDate: '2024-01-01',
  endDate: '',
  recurrence: 'daily',
  ...overrides,
})

// ── appliesToDate ────────────────────────────────────────────────────────────

describe('appliesToDate', () => {
  it('returns false when dateKey is before startDate', () => {
    expect(appliesToDate(tmpl({ startDate: '2024-06-01' }), '2024-05-31')).toBe(false)
  })

  it('returns false when dateKey is after endDate', () => {
    expect(appliesToDate(tmpl({ endDate: '2024-06-01' }), '2024-06-02')).toBe(false)
  })

  it('returns true on the startDate itself', () => {
    expect(appliesToDate(tmpl({ startDate: '2024-06-01' }), '2024-06-01')).toBe(true)
  })

  describe('daily', () => {
    it('returns true for any date in range', () => {
      expect(appliesToDate(tmpl({ recurrence: 'daily' }), '2024-09-15')).toBe(true)
    })
  })

  describe('weekly', () => {
    // 2024-01-01 is a Monday (getDay() === 1)
    it('returns true on the same weekday', () => {
      expect(appliesToDate(tmpl({ recurrence: 'weekly', startDate: '2024-01-01' }), '2024-01-08')).toBe(true)
    })

    it('returns false on a different weekday', () => {
      expect(appliesToDate(tmpl({ recurrence: 'weekly', startDate: '2024-01-01' }), '2024-01-09')).toBe(false)
    })
  })

  describe('monthly', () => {
    it('returns true on the same day of month', () => {
      expect(appliesToDate(tmpl({ recurrence: 'monthly', startDate: '2024-01-15' }), '2024-03-15')).toBe(true)
    })

    it('returns false on a different day of month', () => {
      expect(appliesToDate(tmpl({ recurrence: 'monthly', startDate: '2024-01-15' }), '2024-03-16')).toBe(false)
    })

    it('falls back to the last day of a shorter month when the start day does not exist', () => {
      const template = tmpl({ recurrence: 'monthly', startDate: '2025-01-31' })
      expect(appliesToDate(template, '2025-02-28')).toBe(true)
      expect(appliesToDate(template, '2025-04-30')).toBe(true)
      expect(appliesToDate(template, '2025-03-31')).toBe(true)
    })

    it('does not also fire on the last day of a month that has the start day', () => {
      const template = tmpl({ recurrence: 'monthly', startDate: '2025-01-31' })
      expect(appliesToDate(template, '2025-03-30')).toBe(false)
      expect(appliesToDate(template, '2025-02-27')).toBe(false)
    })
  })

  describe('yearly', () => {
    it('returns true on the same month+day in a later year', () => {
      expect(appliesToDate(tmpl({ recurrence: 'yearly', startDate: '2024-03-15' }), '2025-03-15')).toBe(true)
    })

    it('returns false on a different date', () => {
      expect(appliesToDate(tmpl({ recurrence: 'yearly', startDate: '2024-03-15' }), '2025-03-16')).toBe(false)
    })

    it('falls back to Feb 28 in non-leap years for a Feb 29 start', () => {
      const template = tmpl({ recurrence: 'yearly', startDate: '2024-02-29' })
      expect(appliesToDate(template, '2025-02-28')).toBe(true)
      expect(appliesToDate(template, '2028-02-29')).toBe(true)
      expect(appliesToDate(template, '2028-02-28')).toBe(false)
    })
  })

  it('returns false when dateKey is in skippedDates', () => {
    expect(appliesToDate(tmpl({ recurrence: 'daily', skippedDates: ['2024-09-15'] }), '2024-09-15')).toBe(false)
  })

  it('returns true for the same template on a non-skipped date', () => {
    expect(appliesToDate(tmpl({ recurrence: 'daily', skippedDates: ['2024-09-15'] }), '2024-09-16')).toBe(true)
  })

  it('returns false for unknown recurrence type', () => {
    expect(appliesToDate(tmpl({ recurrence: 'biweekly' }), '2024-03-15')).toBe(false)
  })
})
