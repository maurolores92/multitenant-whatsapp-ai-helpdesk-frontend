import { describe, expect, it } from 'vitest'
import { formatMonthKey, pickHighlightedMonth } from './printedPages'

describe('formatMonthKey', () => {
  it('abrevia el mes y el año', () => {
    expect(formatMonthKey('2026-12')).toBe('dic 26')
    expect(formatMonthKey('2027-01')).toBe('ene 27')
  })
})

describe('pickHighlightedMonth', () => {
  it('destaca el mes actual si ya tiene contadores', () => {
    const result = pickHighlightedMonth([
      { month: '2026-11', pages: 1000, clients: 10 },
      { month: '2026-12', pages: 600, clients: 4 }
    ])
    expect(result).toMatchObject({ month: '2026-12', isCurrent: true, change: { direction: 'down', percent: -40 } })
  })

  it('si el mes actual todavía no tiene datos, destaca el anterior', () => {
    const result = pickHighlightedMonth([
      { month: '2026-10', pages: 800, clients: 9 },
      { month: '2026-11', pages: 1000, clients: 10 },
      { month: '2026-12', pages: 0, clients: 0 }
    ])
    expect(result).toMatchObject({ month: '2026-11', isCurrent: false, change: { direction: 'up', percent: 25 } })
  })

  it('sin meses devuelve null', () => {
    expect(pickHighlightedMonth([])).toBeNull()
  })
})
