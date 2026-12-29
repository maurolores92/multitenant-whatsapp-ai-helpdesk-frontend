// ** Utils
import { getInitials } from 'src/@core/utils/get-initials'

const currency = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 })
const currencyWithCents = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
})

/** Importe en pesos, sin decimales: $ 125.000 */
export const formatAmount = (value: number) => currency.format(value)

/** Importe en pesos con centavos, para facturas e ítems: $ 125.000,50 */
export const formatExactAmount = (value: number) => currencyWithCents.format(value)

/**
 * Fecha de un comprobante (dd/mm/aaaa) o un guion si no hay. Tango guarda solo el día: se muestra en UTC
 * para que la hora argentina no la corra al día anterior.
 */
export const formatShortDate = (value: string | null) =>
  value
    ? new Date(value).toLocaleDateString('es-AR', {
        timeZone: 'UTC',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      })
    : '—'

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

/** Color de cada empresa en todo el módulo: HC azul y BK amarillo. */
export const COMPANY_COLORS: Record<'HC' | 'BK', 'primary' | 'warning'> = { HC: 'primary', BK: 'warning' }

/** Fecha y hora de la última sincronización, o "Sin sincronizar". */
export const formatSyncedAt = (value: string | null) =>
  value
    ? `Actualizado ${new Date(value).toLocaleString('es-AR', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      })}`
    : 'Sin sincronizar'

/** Nombre de cada empresa de Tango para mostrar. */
export const COMPANY_LABELS: Record<'HC' | 'BK', string> = { HC: 'HC', BK: 'BK' }

/** Coincide por razón social, código de cliente o CUIT. */
export const matchesDebtorSearch = (
  debtor: { businessName: string; clientCode: string; cuit: string | null },
  search: string
) => {
  const term = search.trim().toLowerCase()
  if (!term) return true

  return [debtor.businessName, debtor.clientCode, debtor.cuit ?? ''].some(value => value.toLowerCase().includes(term))
}

/** Dos letras para el avatar, ignorando palabras como "de" o "del" (Distribuidora del Sur → DS). */
export const debtorInitials = (name: string) =>
  getInitials(
    name
      .split(/\s+/)
      .filter(word => /^[A-ZÁÉÍÓÚÑ0-9]/.test(word))
      .join(' ') || name
  ).slice(0, 2)
