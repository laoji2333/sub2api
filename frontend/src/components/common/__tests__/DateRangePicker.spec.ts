import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { ref } from 'vue'

import DateRangePicker from '../DateRangePicker.vue'

const messages: Record<string, string> = {
  'dates.today': 'Today',
  'dates.yesterday': 'Yesterday',
  'dates.last24Hours': 'Last 24 Hours',
  'dates.last7Days': 'Last 7 Days',
  'dates.last14Days': 'Last 14 Days',
  'dates.last30Days': 'Last 30 Days',
  'dates.thisMonth': 'This Month',
  'dates.lastMonth': 'Last Month',
  'dates.startDate': 'Start Date',
  'dates.endDate': 'End Date',
  'dates.apply': 'Apply',
  'dates.selectDateRange': 'Select date range'
}

vi.mock('vue-i18n', () => ({
  useI18n: () => ({
    t: (key: string) => messages[key] ?? key,
    locale: ref('en')
  })
}))

const formatLocalDate = (date: Date): string => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

describe('DateRangePicker', () => {
  it('applies a custom local minute range and discards unapplied time changes', async () => {
    const wrapper = mount(DateRangePicker, {
      props: { withTime: true, startDate: '2026-01-02', endDate: '2026-01-02' },
      global: { stubs: { Icon: true } }
    })
    await wrapper.get('.date-picker-trigger').trigger('click')
    const [start, end] = wrapper.findAll<HTMLInputElement>('input[type="datetime-local"]')
    expect([start.element.value, end.element.value]).toEqual(['2026-01-02T00:00', '2026-01-03T00:00'])
    expect(start.element.step).toBe('60')
    expect(end.element.step).toBe('60')
    await start.setValue('2026-01-02T09:15')
    await end.setValue('2026-01-02T09:15')
    expect(wrapper.get('button.date-picker-apply').attributes('disabled')).toBeDefined()
    await end.setValue('2026-01-02T10:30')
    await wrapper.get('.date-picker-apply').trigger('click')
    const range = { startDate: '2026-01-02T09:15', endDate: '2026-01-02T10:30' }
    expect(wrapper.emitted('change')).toEqual([[{ ...range, preset: null }]])
    await wrapper.setProps(range)
    expect(wrapper.get('.date-picker-trigger').text()).toMatch(/09:15.*10:30/)
    await wrapper.get('.date-picker-trigger').trigger('click')
    await wrapper.get('input').setValue('2026-01-02T09:45')
    await wrapper.get('.date-picker-trigger').trigger('click')
    expect(wrapper.get('.date-picker-trigger').text()).toMatch(/09:15.*10:30/)
    wrapper.unmount()
  })

  it('uses the current minute for the last 24 hours in time mode', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 22, 14, 37, 58))
    const wrapper = mount(DateRangePicker, {
      props: { withTime: true, startDate: '2026-12-22', endDate: '2026-12-22' },
      global: { stubs: { Icon: true } }
    })
    try {
      await wrapper.get('.date-picker-trigger').trigger('click')
      await wrapper.findAll('.date-picker-preset').find(node => node.text() === 'Last 24 Hours')!.trigger('click')
      await wrapper.get('.date-picker-apply').trigger('click')
      expect(wrapper.emitted('change')?.[0]).toEqual([{
        startDate: '2026-12-21T14:37', endDate: '2026-12-22T14:37', preset: 'last24Hours'
      }])
    } finally {
      wrapper.unmount()
      vi.useRealTimers()
    }
  })

  it('uses last 24 hours as the default recognized preset', () => {
    const now = new Date()
    const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000)

    const wrapper = mount(DateRangePicker, {
      props: {
        startDate: formatLocalDate(yesterday),
        endDate: formatLocalDate(now)
      },
      global: {
        stubs: {
          Icon: true
        }
      }
    })

    expect(wrapper.text()).toContain('Last 24 Hours')
  })

  it('emits range updates with last24Hours preset when applied', async () => {
    const now = new Date()
    const today = formatLocalDate(now)

    const wrapper = mount(DateRangePicker, {
      props: {
        startDate: today,
        endDate: today
      },
      global: {
        stubs: {
          Icon: true
        }
      }
    })

    await wrapper.find('.date-picker-trigger').trigger('click')
    const presetButton = wrapper.findAll('.date-picker-preset').find((node) =>
      node.text().includes('Last 24 Hours')
    )
    expect(presetButton).toBeDefined()

    await presetButton!.trigger('click')
    await wrapper.find('.date-picker-apply').trigger('click')

    const nowAfterClick = new Date()
    const yesterdayAfterClick = new Date(nowAfterClick.getTime() - 24 * 60 * 60 * 1000)
    const expectedStart = formatLocalDate(yesterdayAfterClick)
    const expectedEnd = formatLocalDate(nowAfterClick)

    expect(wrapper.emitted('update:startDate')?.[0]).toEqual([expectedStart])
    expect(wrapper.emitted('update:endDate')?.[0]).toEqual([expectedEnd])
    expect(wrapper.emitted('change')?.[0]).toEqual([
      {
        startDate: expectedStart,
        endDate: expectedEnd,
        preset: 'last24Hours'
      }
    ])
  })
})
