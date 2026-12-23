import { describe, expect, it } from 'vitest'

import { compareWithPreviousMonth, formatDifference, getAccountingClientStatus } from './accountingClientStatus'
import { AccountingClientItem, AccountingCounterReading } from './types'

const client = (overrides: Partial<AccountingClientItem> = {}): AccountingClientItem => ({
  id: 'c-1',
  name: 'Faberi',
  phone: '+5492266539219',
  isActive: true,
  aiMessageCount: 0,
  unansweredCount: 0,
  hasReplied: false,
  createdAt: '2026-12-01T00:00:00Z',
  ...overrides
})

const reading = (value: number): AccountingCounterReading => ({
  id: `r-${value}`,
  value,
  source: 'WHATSAPP',
  createdAt: '2026-12-10T00:00:00Z'
})

describe('getAccountingClientStatus', () => {
  it('muestra "Sin respuesta" si todavía no respondió', () => {
    expect(getAccountingClientStatus(client()).key).toBe('waiting')
  })

  it('muestra "Respondió sin dato" si respondió sin contador ni foto', () => {
    expect(getAccountingClientStatus(client({ hasReplied: true })).key).toBe('no_data')
  })

  it('la foto pendiente tiene prioridad sobre "respondió sin dato"', () => {
    expect(getAccountingClientStatus(client({ hasReplied: true, pendingMediaAt: '2026-12-10' })).key).toBe('media')
  })

  it('con contador cargado queda "Contador recibido"', () => {
    expect(getAccountingClientStatus(client({ hasReplied: true, counterReceivedAt: '2026-12-10' })).key).toBe('counter')
    expect(getAccountingClientStatus(client({ counterReadings: [reading(100)] })).key).toBe('counter')
  })

  it('un contador por revisar tiene prioridad sobre "Contador recibido"', () => {
    const pending = { ...reading(4532), status: 'PENDING_REVIEW' as const }
    expect(getAccountingClientStatus(client({ counterReadings: [pending] })).key).toBe('review')
    expect(
      getAccountingClientStatus(client({ counterReceivedAt: '2026-12-10', counterReadings: [reading(100), pending] }))
        .key
    ).toBe('review')
  })

  it('la baja manda sobre todo lo demás', () => {
    expect(getAccountingClientStatus(client({ optedOutAt: '2026-12-01', counterReceivedAt: '2026-12-10' })).key).toBe(
      'opted_out'
    )
  })

  it('un cliente inactivo sin contador queda "Inactivo"', () => {
    expect(getAccountingClientStatus(client({ isActive: false, hasReplied: true })).key).toBe('inactive')
  })
})

describe('compareWithPreviousMonth', () => {
  it('compara los totales de los dos meses', () => {
    expect(compareWithPreviousMonth([reading(1500), reading(800)], [reading(1000), reading(700)])).toEqual({
      previousTotal: 1700,
      difference: 600,
      isLower: false
    })
  })

  it('avisa si el total bajó', () => {
    expect(compareWithPreviousMonth([reading(900)], [reading(1000)])?.isLower).toBe(true)
  })

  it('no cuenta los contadores por revisar', () => {
    const pending = { ...reading(500), status: 'PENDING_REVIEW' as const }
    expect(compareWithPreviousMonth([pending], [reading(1000)])).toBeNull()
    expect(compareWithPreviousMonth([reading(1200), pending], [reading(1000)])?.difference).toBe(200)
  })

  it('no compara si falta alguno de los dos meses', () => {
    expect(compareWithPreviousMonth([reading(900)], [])).toBeNull()
    expect(compareWithPreviousMonth([], [reading(900)])).toBeNull()
  })
})

describe('formatDifference', () => {
  it('muestra el signo y el separador de miles', () => {
    expect(formatDifference(1250)).toBe('+1.250')
    expect(formatDifference(-300)).toBe('-300')
    expect(formatDifference(0)).toBe('0')
  })
})
