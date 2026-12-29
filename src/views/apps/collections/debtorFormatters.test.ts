import { describe, expect, it } from 'vitest'

import { daysOverdueColor, formatAmount, formatDaysOverdue } from './debtorFormatters'

describe('debtorFormatters', () => {
  it('formatea el importe en pesos sin decimales', () => {
    expect(formatAmount(125000).replace(/\s/g, ' ')).toBe('$ 125.000')
  })

  it('describe el atraso en días', () => {
    expect(formatDaysOverdue(0)).toBe('Al día')
    expect(formatDaysOverdue(1)).toBe('1 día')
    expect(formatDaysOverdue(1200)).toBe('1.200 días')
  })

  it('colorea el atraso según la antigüedad', () => {
    expect(daysOverdueColor(0)).toBe('success')
    expect(daysOverdueColor(30)).toBe('warning')
    expect(daysOverdueColor(31)).toBe('error')
  })
})
