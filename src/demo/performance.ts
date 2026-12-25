// ** Types
import { TechnicalPerformance } from 'src/views/dashboard/technical/performance/types'
import { AccountingPagesResponse } from 'src/views/dashboard/accounting/printedPages'
import { DemoDatabase } from './seed'

/** Consultas por hora de un día hábil típico (0-23 h) */
const WEEKDAY_CURVE = [0, 0, 0, 0, 0, 0, 1, 2, 5, 9, 11, 10, 7, 6, 8, 9, 8, 6, 4, 3, 2, 2, 1, 0]

const buildCounts = () =>
  Array.from({ length: 7 }, (_, weekday) =>
    WEEKDAY_CURVE.map((value, hour) => {
      if (weekday === 6) return Math.round(value * 0.15)
      if (weekday === 5) return Math.round(value * 0.4)

      return value + ((weekday + hour) % 3)
    })
  )

export const getDemoPerformance = (): TechnicalPerformance => {
  const counts = buildCounts()

  return {
    generatedAt: new Date().toISOString(),
    workHours: { startMinutes: 480, endMinutes: 1080 },
    humanTargetSeconds: 900,
    responseTimes: {
      current: {
        ai: { medianSeconds: 14, count: 168 },
        human: { medianSeconds: 420, count: 39, withinTargetRate: 82, offHoursCount: 8, offHoursMedianSeconds: 41_000 }
      },
      previous: {
        ai: { medianSeconds: 16, count: 151 },
        human: { medianSeconds: 610, count: 35, withinTargetRate: 71, offHoursCount: 6, offHoursMedianSeconds: 39_000 }
      }
    },
    demand: {
      counts,
      total: counts.flat().reduce((sum, value) => sum + value, 0),
      peak: { weekday: 1, hour: 10, count: 12 }
    },
    resolution: {
      support: {
        current: { medianHours: 6.5, count: 31, withinDayRate: 74 },
        previous: { medianHours: 9, count: 27, withinDayRate: 63 }
      },
      supplies: {
        current: { medianHours: 20, count: 22, withinDayRate: 59 },
        previous: { medianHours: 26, count: 19, withinDayRate: 47 }
      }
    }
  }
}

const monthKey = (offset: number) => {
  const date = new Date()
  date.setDate(1)
  date.setMonth(date.getMonth() - offset)

  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

const PAGES_BY_MONTH = [38_400, 41_200, 39_800, 44_100, 42_700]

export const getDemoPrintedPages = (db: DemoDatabase): AccountingPagesResponse => {
  const clients = db.accountingClients.slice(0, 5)

  return {
    generatedAt: new Date().toISOString(),
    pages: {
      currentMonth: monthKey(0),
      months: [
        ...PAGES_BY_MONTH.map((pages, index) => ({ month: monthKey(5 - index), pages, clients: 24 })),
        { month: monthKey(0), pages: 17_900, clients: 11 }
      ],
      decreased: 1,
      top: clients.map((client, index) => ({
        clientId: client.id,
        name: client.name,
        phone: client.phone,
        pages: 4200 - index * 650,
        previousPages: index === 3 ? null : 3900 - index * 500
      }))
    }
  }
}

/** Informe mensual de Contadores con los clientes de la demo */
export const getDemoAccountingReport = (db: DemoDatabase, month = monthKey(1)) => {
  const active = db.accountingClients.filter(client => client.isActive && !client.optedOutAt)
  const received = Math.max(active.length - 3, 0)
  const lastDay = new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0).getDate()
  const ease = (day: number, total: number) => Math.round(total * Math.min(1, (day / 12) ** 0.6))

  return {
    generatedAt: new Date().toISOString(),
    report: {
      month,
      previousMonth: month,
      isPartial: month === monthKey(0),
      activeClients: active.length,
      received,
      previousReceived: Math.max(received - 1, 0),
      bySource: { WHATSAPP: Math.ceil(received * 0.6), AI_PHOTO: Math.floor(received * 0.3), OPERATOR: 0 },
      messages: { current: 212, previous: 196 },
      collectionCurve: Array.from({ length: 31 }, (_, index) => ({
        day: index + 1,
        current: index < lastDay ? ease(index + 1, received) : null,
        previous: index < 30 ? ease(index + 1, Math.max(received - 1, 0)) : null
      })),
      pages: { ...getDemoPrintedPages(db).pages!, pages: 42_700, clients: 24, previousPages: 44_100 },
      missingCount: active.length - received,
      missing: active.slice(received).map(({ id, name, phone }) => ({ id, name, phone }))
    }
  }
}
