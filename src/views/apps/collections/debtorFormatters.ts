const currency = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 })

/** Importe en pesos, sin decimales: $ 125.000 */
export const formatAmount = (value: number) => currency.format(value)

/** Atraso del comprobante más antiguo: "Al día", "1 día" o "45 días". */
export const formatDaysOverdue = (days: number) => {
  if (days <= 0) return 'Al día'

  return days === 1 ? '1 día' : `${days.toLocaleString('es-AR')} días`
}

/** Color del atraso: hasta 30 días advertencia, más de 30 error. */
export const daysOverdueColor = (days: number): 'success' | 'warning' | 'error' => {
  if (days <= 0) return 'success'

  return days <= 30 ? 'warning' : 'error'
}
