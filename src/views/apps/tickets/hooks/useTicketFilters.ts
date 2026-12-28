// ** React Imports
import { useMemo, useState } from 'react'

// ** Types & Helpers
import { CustomerRegistrationFilter, isClosedTicket, TicketItem, TicketReason, TicketSource } from '../types'
import { matchesRegistrationFilter, matchesTicketSearch } from '../ticketMapper'

const isWorkshopOrParts = (t: TicketItem) => t.status === 'WORKSHOP' || t.status === 'WAITING_PARTS'

/**
 * Pestañas en orden: Todos, Pendientes, Visita, Taller/Repuestos, Remoto, Atendidos, Resueltos, Cancelados.
 * Los atendidos, resueltos y cancelados solo aparecen en su propia pestaña, nunca en las demás:
 * "Todos" queda con los tickets a los que todavía hay que generarles la orden en el ERP.
 */
export const TAB_PREDICATES: ((t: TicketItem) => boolean)[] = [
  t => !isClosedTicket(t),
  t => t.status === 'OPEN',
  t => !isClosedTicket(t) && t.serviceType === 'ONSITE_PHYSICAL',
  isWorkshopOrParts,
  t => !isClosedTicket(t) && t.serviceType === 'REMOTE_WHATSAPP',
  t => t.status === 'ATTENDED',
  t => t.status === 'RESOLVED',
  t => t.status === 'CANCELLED'
]

/** Pestañas, buscador y filtros del listado de Tickets, con los contadores de cada grupo. */
export const useTicketFilters = (tickets: TicketItem[]) => {
  const [currentTab, setCurrentTab] = useState(0)
  const [searchQuery, setSearchQuery] = useState('')
  const [reasonFilter, setReasonFilter] = useState<'ALL' | TicketReason>('ALL')
  const [sourceFilter, setSourceFilter] = useState<'ALL' | TicketSource>('ALL')
  const [registrationFilter, setRegistrationFilter] = useState<CustomerRegistrationFilter>('ALL')

  const counts = useMemo(
    () => ({
      total: tickets.length,
      active: tickets.filter(TAB_PREDICATES[0]).length,
      pending: tickets.filter(TAB_PREDICATES[1]).length,
      onsite: tickets.filter(TAB_PREDICATES[2]).length,
      workshopParts: tickets.filter(isWorkshopOrParts).length,
      remote: tickets.filter(TAB_PREDICATES[4]).length,
      unregistered: tickets.filter(t => t.isUnregistered).length
    }),
    [tickets]
  )

  const filteredTickets = useMemo(
    () =>
      tickets.filter(
        t =>
          TAB_PREDICATES[currentTab](t) &&
          (reasonFilter === 'ALL' || t.reason === reasonFilter) &&
          (sourceFilter === 'ALL' || t.source === sourceFilter) &&
          matchesRegistrationFilter(t, registrationFilter) &&
          matchesTicketSearch(t, searchQuery)
      ),
    [tickets, currentTab, reasonFilter, sourceFilter, registrationFilter, searchQuery]
  )

  return {
    counts,
    filteredTickets,
    currentTab,
    setCurrentTab,
    searchQuery,
    setSearchQuery,
    reasonFilter,
    setReasonFilter,
    sourceFilter,
    setSourceFilter,
    registrationFilter,
    setRegistrationFilter
  }
}

export type TicketFiltersState = ReturnType<typeof useTicketFilters>
