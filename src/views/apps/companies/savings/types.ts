export interface SavingsTaskSetting {
  key: string
  area: 'TECHNICAL_SERVICE' | 'ACCOUNTING'
  label: string
  defaultMinutes: number
  minutes: number
}

/** Lo que devuelve y recibe /dashboard/savings-settings */
export interface AiSavingsSettings {
  hourlyCost: number
  workStart: string
  workEnd: string
  tasks: SavingsTaskSetting[]
}

export interface AiSavingsFormValues {
  hourlyCost: number
  workStart: string
  workEnd: string
  tasks: { key: string; minutes: number }[]
}

export const MAX_TASK_MINUTES = 240

export const toFormValues = (settings: AiSavingsSettings): AiSavingsFormValues => ({
  hourlyCost: settings.hourlyCost,
  workStart: settings.workStart,
  workEnd: settings.workEnd,
  tasks: settings.tasks.map(task => ({ key: task.key, minutes: task.minutes }))
})

/** Formato que espera el backend: { hourlyCost, workStart, workEnd, taskMinutes: { CLAVE: minutos } } */
export const toPayload = (values: AiSavingsFormValues) => ({
  hourlyCost: values.hourlyCost,
  workStart: values.workStart,
  workEnd: values.workEnd,
  taskMinutes: Object.fromEntries(values.tasks.map(task => [task.key, task.minutes]))
})
