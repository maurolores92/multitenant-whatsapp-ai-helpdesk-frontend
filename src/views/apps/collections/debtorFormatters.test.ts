import { describe, expect, it } from 'vitest'

import {
  daysOverdueColor,
  formatAmount,
  formatDaysOverdue,
  formatExactAmount,
  formatShortDate,
  formatSyncedAt,
  matchesDebtorSearch
} from './debtorFormatters'

describe('debtorFormatters', () => {
  it('formatea el importe en pesos sin decimales', () => {
    expect(formatAmount(125000).replace(/\s/g, ' ')).toBe('$ 125.000')
  })

  it('formatea el importe exacto con centavos', () => {
    expect(formatExactAmount(125000.5).replace(/\s/g, ' ')).toBe('$ 125.000,50')
  })

  it('muestra el día del comprobante sin correrlo por la zona horaria', () => {
    expect(formatShortDate('2026-11-01T00:00:00.000Z')).toBe('01/11/2026')
    expect(formatShortDate(null)).toBe('—')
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

  it('busca por razón social, código o CUIT', () => {
    const debtor = { businessName: 'Papelera SA', clientCode: 'C0012', cuit: '30-71234567-8' }

    expect(matchesDebtorSearch(debtor, '')).toBe(true)
    expect(matchesDebtorSearch(debtor, 'papel')).toBe(true)
    expect(matchesDebtorSearch(debtor, 'c0012')).toBe(true)
    expect(matchesDebtorSearch(debtor, '7123')).toBe(true)
    expect(matchesDebtorSearch(debtor, 'otro')).toBe(false)
  })
})

describe('formatSyncedAt', () => {
  it('muestra la última sincronización o que todavía no se hizo', () => {
    expect(formatSyncedAt(null)).toBe('Sin sincronizar')
    expect(formatSyncedAt('2026-12-29T03:30:00.000Z')).toMatch(/^Actualizado \d{2}\/\d{2}/)
  })
})
