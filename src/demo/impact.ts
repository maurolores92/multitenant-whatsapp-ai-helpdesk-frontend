// ** Types
import { AiImpactSummary, ImpactArea, ModuleImpact } from 'src/views/dashboard/shared/impact/types'
import { AiSavingsSettings } from 'src/views/apps/companies/savings/types'

/** Tareas y tiempos de referencia: los mismos valores por defecto que el backend */
const TASKS: { key: string; area: ImpactArea; label: string; defaultMinutes: number; count: number }[] = [
  {
    key: 'TS_AI_RESOLVED_CHAT',
    area: 'TECHNICAL_SERVICE',
    label: 'Chat resuelto por la IA sin operador',
    defaultMinutes: 8,
    count: 121
  },
  {
    key: 'TS_AI_HANDOFF_DIAGNOSIS',
    area: 'TECHNICAL_SERVICE',
    label: 'Diagnóstico previo antes de derivar',
    defaultMinutes: 4,
    count: 43
  },
  {
    key: 'TS_AI_TICKET',
    area: 'TECHNICAL_SERVICE',
    label: 'Ticket de soporte cargado por la IA',
    defaultMinutes: 3,
    count: 38
  },
  {
    key: 'SUPPLIES_AI_ORDER',
    area: 'TECHNICAL_SERVICE',
    label: 'Pedido de insumos cargado por la IA',
    defaultMinutes: 4,
    count: 27
  },
  {
    key: 'ACC_OUTREACH_MESSAGE',
    area: 'ACCOUNTING',
    label: 'Recordatorio enviado automáticamente',
    defaultMinutes: 1.5,
    count: 212
  },
  {
    key: 'ACC_AUTO_COUNTER',
    area: 'ACCOUNTING',
    label: 'Contador registrado automáticamente',
    defaultMinutes: 2,
    count: 96
  },
  {
    key: 'ACC_AI_PHOTO_COUNTER',
    area: 'ACCOUNTING',
    label: 'Contador leído de una foto por la IA',
    defaultMinutes: 1.5,
    count: 31
  }
]

/** El período anterior rinde un poco menos, para que se vea la mejora */
const PREVIOUS_RATIO = 0.82

let settings: AiSavingsSettings = {
  hourlyCost: 6500,
  workStart: '08:00',
  workEnd: '18:00',
  tasks: TASKS.map(({ key, area, label, defaultMinutes }) => ({
    key,
    area,
    label,
    defaultMinutes,
    minutes: defaultMinutes
  }))
}

const toMinutes = (time: string) => {
  const [hours, minutes] = time.split(':').map(Number)

  return hours * 60 + minutes
}

const round1 = (value: number) => Math.round(value * 10) / 10

const toMoney = (minutes: number) => (settings.hourlyCost > 0 ? Math.round((minutes / 60) * settings.hourlyCost) : null)

const buildModule = (area: ImpactArea): ModuleImpact => {
  const items = TASKS.filter(task => task.area === area).map(task => {
    const minutesPerTask = settings.tasks.find(item => item.key === task.key)?.minutes ?? task.defaultMinutes

    return {
      key: task.key,
      label: task.label,
      count: task.count,
      minutesPerTask,
      totalMinutes: task.count * minutesPerTask
    }
  })
  const totalMinutes = items.reduce((sum, item) => sum + item.totalMinutes, 0)
  const previousMinutes = Math.round(totalMinutes * PREVIOUS_RATIO)

  return {
    area,
    current: { items, totalMinutes, hours: round1(totalMinutes / 60), money: toMoney(totalMinutes) },
    previous: { totalMinutes: previousMinutes, hours: round1(previousMinutes / 60), money: toMoney(previousMinutes) },
    offHours: area === 'TECHNICAL_SERVICE' ? { current: 47, previous: 39 } : null
  }
}

const DAY_MS = 24 * 60 * 60 * 1000

export const getDemoImpact = (period = 'month'): AiImpactSummary => {
  const modules = (['TECHNICAL_SERVICE', 'ACCOUNTING'] as ImpactArea[]).map(buildModule)
  const sum = (pick: (module: ModuleImpact) => number) => modules.reduce((total, module) => total + pick(module), 0)
  const currentMinutes = sum(module => module.current.totalMinutes)
  const previousMinutes = sum(module => module.previous.totalMinutes)
  const to = new Date()
  const from = new Date(to.getTime() - 30 * DAY_MS)

  return {
    generatedAt: to.toISOString(),
    period: {
      key: period as AiImpactSummary['period']['key'],
      from: from.toISOString(),
      to: to.toISOString(),
      previousFrom: new Date(from.getTime() - 30 * DAY_MS).toISOString(),
      previousTo: from.toISOString()
    },
    settings: {
      hasMoney: settings.hourlyCost > 0,
      hourlyCost: settings.hourlyCost > 0 ? settings.hourlyCost : null,
      workStartMinutes: toMinutes(settings.workStart),
      workEndMinutes: toMinutes(settings.workEnd)
    },
    modules,
    totals: {
      current: { hours: round1(currentMinutes / 60), money: toMoney(currentMinutes) },
      previous: { hours: round1(previousMinutes / 60), money: toMoney(previousMinutes) }
    }
  }
}

export const getDemoSavingsSettings = () => settings

export const updateDemoSavingsSettings = (body: Record<string, any>) => {
  const taskMinutes: Record<string, number> = body.taskMinutes ?? {}
  settings = {
    hourlyCost: Number(body.hourlyCost ?? settings.hourlyCost),
    workStart: body.workStart ?? settings.workStart,
    workEnd: body.workEnd ?? settings.workEnd,
    tasks: settings.tasks.map(task => ({ ...task, minutes: Number(taskMinutes[task.key] ?? task.minutes) }))
  }

  return settings
}
