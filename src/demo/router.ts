// ** Types & Helpers
import { getAccountingClientStatus } from 'src/views/apps/accounting-clients/accountingClientStatus'
import { isConfirmedReading, StageFilter } from 'src/views/apps/accounting-clients/types'
import { AccountingDashboardSummary } from 'src/views/dashboard/accounting/types'
import { TechnicalDashboardSummary } from 'src/views/dashboard/technical/types'
import {
  DEMO_LINES,
  DEMO_PERMISSIONS,
  DEMO_PROBLEM_TYPES,
  DEMO_TENANT,
  DEMO_USER_ID,
  DemoAccountingClient,
  DemoConversation,
  DemoCustomer,
  DemoDatabase,
  DemoMessage,
  DemoTicket
} from './seed'
import {
  findDemoCollectionDebtor,
  getDemoCollectionDebtors,
  getDemoCollectionsPortfolio,
  getDemoCollectionsSync,
  updateDemoCollectionsSyncSettings
} from './collections'
import { getDemoCollectionVisits, updateDemoCollectionVisit } from './collectionVisits'
import { getDemoImpact, getDemoSavingsSettings, updateDemoSavingsSettings } from './impact'
import { getDemoAccountingReport, getDemoPerformance, getDemoPrintedPages } from './performance'

type Fields = Record<string, any>

export interface DemoRequest {
  method: string
  path: string
  params?: Fields
  body?: Fields
}

export class DemoHttpError extends Error {
  constructor(
    readonly status: number,
    message: string
  ) {
    super(message)
  }
}

interface Context {
  db: DemoDatabase
  id: string
  subId: string
  params: Fields
  body: Fields
}

type Handler = (context: Context) => unknown

const DAY_MS = 24 * 60 * 60 * 1000

const now = () => new Date().toISOString()

const findOrFail = <T extends { id: string }>(items: T[], id: string): T => {
  const item = items.find(candidate => candidate.id === id)
  if (!item) throw new DemoHttpError(404, 'No encontrado')

  return item
}

const remove = <T extends { id: string }>(items: T[], id: string) => {
  items.splice(items.indexOf(findOrFail(items, id)), 1)
}

const createId = (db: DemoDatabase, prefix: string) => `${prefix}-${db.nextId++}`

const byNewest = <T extends { createdAt: string }>(items: T[]) =>
  [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt))

const paginate = <T>(items: T[], { page = 1, pageSize = 10 }: Fields) => {
  const start = (Number(page) - 1) * Number(pageSize)

  return { items: items.slice(start, start + Number(pageSize)), total: items.length }
}

const includesText = (values: (string | null | undefined)[], search?: string) =>
  !search || values.some(value => value?.toLowerCase().includes(search.toLowerCase()))

const isClosed = (ticket: DemoTicket) =>
  ticket.status === 'ATTENDED' || ticket.status === 'RESOLVED' || ticket.status === 'CANCELLED'

/** Como el backend: con su primera orden de servicio el ticket pasa a Atendida (salvo que esté cancelado). */
const assignServiceOrder = (ticket: DemoTicket, serviceOrderNumber: string) => {
  if (!ticket.serviceOrderNumber && serviceOrderNumber && ticket.status !== 'CANCELLED') ticket.status = 'ATTENDED'
  ticket.serviceOrderNumber = serviceOrderNumber
}

const getUserRef = (db: DemoDatabase, id: string | null) => {
  const user = db.users.find(candidate => candidate.id === id)

  return user ? { id: user.id, name: user.name, role: user.role } : null
}

// ** Tickets

const toTicket = (db: DemoDatabase, ticket: DemoTicket) => {
  const customer = db.customers.find(candidate => candidate.id === ticket.customerId) ?? null
  const equipment = customer?.equipments.find(candidate => candidate.id === ticket.equipmentId)

  return {
    ...ticket,
    customer,
    equipment: equipment ? { ...equipment, specifications: { machineType: equipment.contractTypeName } } : null,
    problemType: DEMO_PROBLEM_TYPES.find(problem => problem.id === ticket.problemTypeId) ?? null
  }
}

const listTickets = (db: DemoDatabase, category: DemoTicket['category']) =>
  byNewest(db.tickets.filter(ticket => ticket.category === category)).map(ticket => toTicket(db, ticket))

const updateTicket: Handler = ({ db, id, body }) => toTicket(db, Object.assign(findOrFail(db.tickets, id), body))

const updateSupportTicket: Handler = ({ db, id, body }) => {
  const ticket = findOrFail(db.tickets, id)
  const { serviceOrderNumber, ...changes } = body
  Object.assign(ticket, changes)
  if (typeof serviceOrderNumber === 'string') assignServiceOrder(ticket, serviceOrderNumber)

  return toTicket(db, ticket)
}

const moveTicketTo =
  (category: DemoTicket['category']): Handler =>
  ({ db, id }) =>
    toTicket(db, Object.assign(findOrFail(db.tickets, id), { category }))

// ** Chats

const lastMessageOf = (conversation: DemoConversation) => conversation.messages[conversation.messages.length - 1]

const toConversation = (db: DemoDatabase, { messages, ...conversation }: DemoConversation) => {
  const lastMessage = messages[messages.length - 1]
  const customer = findOrFail(db.customers, conversation.customerId)

  return {
    ...conversation,
    customer,
    isVip:
      conversation.area === 'TECHNICAL_SERVICE' &&
      db.vipContacts.some(vip => vip.isActive && vip.phone === customer.phone),
    assignedUser: getUserRef(db, conversation.assignedUserId),
    lastReadBy: getUserRef(db, conversation.lastReadById),
    tickets: byNewest(db.tickets.filter(ticket => ticket.conversationId === conversation.id)),
    messages: [lastMessage],
    lastMessageAt: lastMessage.createdAt,
    _count: { messages: messages.length }
  }
}

const listConversations = (db: DemoDatabase, area?: string) =>
  db.conversations
    .filter(conversation => !area || conversation.area === area)
    .sort((a, b) => lastMessageOf(b).createdAt.localeCompare(lastMessageOf(a).createdAt))
    .map(conversation => toConversation(db, conversation))

const addMessage = (
  db: DemoDatabase,
  conversation: DemoConversation,
  senderType: DemoMessage['senderType'],
  content: string
): DemoMessage => {
  const message: DemoMessage = {
    id: createId(db, 'message'),
    senderType,
    content,
    deliveryStatus: senderType === 'AGENT' ? 'DELIVERED' : null,
    createdAt: now(),
    ...(senderType === 'AGENT' && { senderUser: { name: findOrFail(db.users, DEMO_USER_ID).name } })
  }
  conversation.messages.push(message)

  return message
}

const replyAsAgent = (db: DemoDatabase, id: string, content: string) => {
  const conversation = findOrFail(db.conversations, id)
  Object.assign(conversation, { status: 'AGENT_HANDLING', assignedUserId: DEMO_USER_ID, unreadCount: 0 })

  return addMessage(db, conversation, 'AGENT', content)
}

const notifyServiceOrder: Handler = ({ db, id, body }) => {
  const ticket = findOrFail(db.tickets, id)
  assignServiceOrder(ticket, body.serviceOrderNumber)
  if (!ticket.conversationId) return { deliveryStatus: null }
  addMessage(db, findOrFail(db.conversations, ticket.conversationId), 'AGENT', body.customMessage)

  return { deliveryStatus: 'SENT' }
}

/** Simula el alta en el ERP: el número es el siguiente al mayor que ya existe. */
const generateErpServiceOrder: Handler = ({ db, id }) => {
  const ticket = findOrFail(db.tickets, id)
  if (ticket.serviceOrderNumber) return { serviceOrderNumber: ticket.serviceOrderNumber, created: false }
  const lastNumber = Math.max(0, ...db.tickets.map(item => Number(item.serviceOrderNumber) || 0))
  assignServiceOrder(ticket, String(lastNumber + 1))

  return { serviceOrderNumber: ticket.serviceOrderNumber, created: true }
}

// ** Clientes y equipos

const getContractTypes = (customer: DemoCustomer) =>
  [...new Map(customer.equipments.map(item => [item.contractTypeName, item.contractKind]))].map(([name, kind]) => ({
    name,
    kind
  }))

const listCustomers: Handler = ({ db, params }) => {
  const customers = db.customers.filter(
    customer =>
      (params.origin === 'whatsapp') === (customer.externalCode === null) &&
      (!params.contractType || customer.equipments.some(item => item.contractTypeName === params.contractType)) &&
      (params.origin === 'whatsapp' || (params.equipment === 'without') === (customer.equipments.length === 0)) &&
      includesText(
        [
          customer.name,
          customer.companyName,
          customer.externalCode,
          customer.cuit,
          customer.phone,
          ...customer.equipments.map(item => item.serialNumber)
        ],
        params.search
      )
  )
  const { items, total } = paginate(customers, params)

  return {
    total,
    lastSyncAt: new Date(Date.now() - DAY_MS / 4).toISOString(),
    lastSyncStatus: 'SUCCESS',
    items: items.map(({ equipments, ...customer }) => ({
      ...customer,
      equipmentsCount: equipments.length,
      openTicketsCount: db.tickets.filter(ticket => ticket.customerId === customer.id && !isClosed(ticket)).length,
      contractKinds: [...new Set(equipments.map(item => item.contractKind))],
      contractTypes: getContractTypes({ ...customer, equipments })
    }))
  }
}

const listContractTypes: Handler = ({ db }) => {
  const equipments = db.customers.flatMap(customer => customer.equipments)
  const kinds = new Map(equipments.map(item => [item.contractTypeName, item.contractKind]))

  return [...kinds].map(([name, kind]) => ({
    name,
    kind,
    equipmentsCount: equipments.filter(item => item.contractTypeName === name).length
  }))
}

const getCustomerDetail: Handler = ({ db, id }) => {
  const customer = findOrFail(db.customers, id)
  const syncedAt = new Date(Date.now() - DAY_MS / 4).toISOString()

  return {
    ...customer,
    notes: null,
    updatedAt: syncedAt,
    equipments: customer.equipments.map((item, index) => ({
      ...item,
      internalCode: item.serialNumber.replace('DEMO', 'INT'),
      address: customer.address,
      location: index === 0 ? 'Recepción' : 'Administración',
      isLocalEquipment: true,
      contract: {
        contractTypeName: item.contractTypeName,
        contractKind: item.contractKind,
        includesTechnicalService: true,
        includesParts: item.contractKind === 'SUBSCRIBER',
        includesToner: item.contractKind === 'SUBSCRIBER',
        contractStatus: 'ACTIVE',
        fixedCopies: item.contractKind === 'SUBSCRIBER' ? 3000 : null,
        contracts: [],
        syncedAt
      },
      coverage: {
        technicalService: item.contractKind !== 'TYM',
        parts: item.contractKind === 'SUBSCRIBER',
        toner: item.contractKind === 'SUBSCRIBER',
        hasOverride: false
      },
      coverageOverride: null
    })),
    tickets: byNewest(db.tickets.filter(ticket => ticket.customerId === id)).map(ticket => ({
      ...ticket,
      equipmentName: customer.equipments.find(item => item.id === ticket.equipmentId)?.name ?? null
    }))
  }
}

// ** Clientes Contadores

const getStage = (client: DemoAccountingClient): StageFilter | null => {
  switch (getAccountingClientStatus(client).key) {
    case 'waiting':
      return 'missing'
    case 'media':
    case 'review':
      return 'media'
    case 'no_data':
      return 'no_data'
    case 'counter':
      return 'done'
    default:
      return null
  }
}

const matchesClientStatus = (client: DemoAccountingClient, status?: string) => {
  if (status === 'opted_out') return Boolean(client.optedOutAt)
  if (status === 'active') return client.isActive && !client.optedOutAt
  if (status === 'inactive') return !client.isActive

  return true
}

const searchClients = (db: DemoDatabase, search?: string) =>
  db.accountingClients.filter(client => includesText([client.name, client.phone], search))

const summarizeClients: Handler = ({ db, params }) => {
  const stages = searchClients(db, params.search).map(getStage)
  const count = (stage: StageFilter) => stages.filter(candidate => candidate === stage).length

  return { missing: count('missing'), media: count('media'), noData: count('no_data'), done: count('done') }
}

/** Con al menos un contador confirmado, el cliente ya cumplió con el mes. */
const refreshCounter = (client: DemoAccountingClient) => {
  client.counterReceivedAt = client.counterReadings.some(isConfirmedReading) ? now() : null

  return client.counterReadings
}

const isToday = (value?: string | null) =>
  Boolean(value) && new Date(value as string).toDateString() === new Date().toDateString()

// ** Paneles

const getLines = (area: string) =>
  DEMO_LINES.filter(line => line.area === area).map(line => ({
    id: line.id,
    name: line.name,
    whatsappPhone: line.phone,
    whatsappStatus: 'CONNECTED' as const,
    isActive: true,
    aiEnabled: line.area === 'TECHNICAL_SERVICE'
  }))

const countBy = <T, K extends string>(items: T[], getKey: (item: T) => K) =>
  items.reduce<Partial<Record<K, number>>>((counts, item) => {
    const key = getKey(item)

    return { ...counts, [key]: (counts[key] ?? 0) + 1 }
  }, {})

const CHART_DAYS = 30

/** Chats de cada día de la semana, de domingo a sábado: [solo IA, con una persona]. */
const CHATS_BY_WEEKDAY = [
  [1, 0],
  [6, 2],
  [7, 2],
  [5, 2],
  [6, 1],
  [5, 2],
  [2, 1]
]

const getChatSeries = () =>
  Array.from({ length: CHART_DAYS }, (_, index) => {
    const date = new Date(Date.now() - (CHART_DAYS - 1 - index) * DAY_MS)
    const [aiOnly, withHuman] = CHATS_BY_WEEKDAY[date.getUTCDay()]

    return { day: date.toISOString().slice(0, 10), aiOnly: aiOnly + (index % 3), withHuman }
  })

const getTechnicalDashboard = ({ db }: Context): TechnicalDashboardSummary => {
  const chats = listConversations(db, 'TECHNICAL_SERVICE').filter(chat => chat.status !== 'RESOLVED')
  const tickets = listTickets(db, 'TECHNICAL_SUPPORT')
  const openTickets = tickets.filter(ticket => !isClosed(ticket))
  const byReason = countBy(openTickets, ticket => ticket.reason)

  return {
    generatedAt: now(),
    chats: {
      open: countBy(chats, chat => chat.status),
      waiting: chats
        .filter(chat => chat.status === 'WAITING_AGENT')
        .map(chat => ({
          id: chat.id,
          updatedAt: chat.lastMessageAt,
          aiDiagnostic: chat.tickets[0]?.aiDiagnostic,
          customer: chat.customer
        })),
      resolved: 164,
      resolvedByAi: 121,
      derivedByAi: 28,
      previous: { resolved: 141, resolvedByAi: 98, derivedByAi: 24 },
      series: getChatSeries()
    },
    tickets: {
      open: countBy(openTickets, ticket => ticket.status),
      created: tickets.length,
      resolved: tickets.filter(ticket => ticket.status === 'ATTENDED' || ticket.status === 'RESOLVED').length,
      previous: { created: tickets.length + 3, resolved: Math.max(tickets.length - 2, 0) },
      byReason: (Object.keys(byReason) as DemoTicket['reason'][]).map(reason => ({
        reason,
        count: byReason[reason] ?? 0
      })),
      urgent: openTickets.filter(ticket => ticket.priority === 'CRITICAL' || ticket.priority === 'HIGH'),
      recent: tickets.slice(0, 5)
    },
    lines: getLines('TECHNICAL_SERVICE')
  }
}

/** Curva de recepción simulada: este mes llega a los recibidos de hoy; el anterior, al total de activos. */
const getCollectionCurve = (receivedNow: number, activeCount: number) => {
  const today = new Date().getDate()
  const lastDay = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate()
  const ease = (day: number, total: number, days: number) => Math.round(total * Math.min(1, (day / days) ** 0.7))

  return Array.from({ length: lastDay }, (_, index) => {
    const day = index + 1

    return {
      day,
      current: day <= today ? ease(day, receivedNow, today) : null,
      previous: ease(day, Math.round(activeCount * 0.9), lastDay)
    }
  })
}

const getAccountingDashboard = ({ db }: Context): AccountingDashboardSummary => {
  const active = db.accountingClients.filter(client => client.isActive && !client.optedOutAt)
  const replied = active.filter(client => client.hasReplied)
  const received = active.filter(client => client.counterReceivedAt)
  const receivedToday = received.filter(client => isToday(client.counterReceivedAt))
  const toReview = active.filter(client => client.counterReadings.some(reading => !isConfirmedReading(reading)))

  return {
    generatedAt: now(),
    campaign: {
      status: {
        phase: 'RUNNING',
        firstSendDay: 20,
        lastDay: 28,
        sendDays: 9,
        sendTimes: ['09:00', '15:00'],
        nextSendAt: new Date(Date.now() + DAY_MS / 2).toISOString(),
        lastRunAt: new Date(Date.now() - DAY_MS / 4).toISOString(),
        lastRunSummary: 'Se enviaron 4 mensajes, sin errores.',
        hasError: false
      },
      clients: {
        active: active.length,
        inactive: db.accountingClients.filter(client => !client.isActive).length,
        optedOut: db.accountingClients.filter(client => client.optedOutAt).length,
        received: received.length,
        toReview: toReview.length,
        replied: replied.length,
        repliedViaWhatsApp: replied.length,
        repliedImported: 0,
        pending: active.length - received.length
      },
      repliesByLevel: [{ level: 0, count: replied.length }],
      collectionCurve: getCollectionCurve(received.length, active.length),
      receivedTodayCount: receivedToday.length,
      receivedToday,
      toCall: active.filter(client => !client.counterReceivedAt && client.unansweredCount > 0)
    },
    chats: { open: listConversations(db, 'ACCOUNTING').filter(chat => chat.status !== 'RESOLVED').length },
    lines: getLines('ACCOUNTING')
  }
}

const listLines: Handler = ({ db }) =>
  DEMO_LINES.map(line => {
    const isTechnical = line.area === 'TECHNICAL_SERVICE'

    return {
      ...getLines(line.area)[0],
      tenantId: DEMO_TENANT.id,
      code: line.id,
      area: line.area,
      isDefault: isTechnical,
      hasWhatsAppToken: true,
      _count: {
        conversations: db.conversations.filter(conversation => conversation.area === line.area).length,
        tickets: isTechnical ? db.tickets.length : 0,
        aiRules: isTechnical ? 8 : 0,
        aiKnowledgeItems: isTechnical ? 24 : 0,
        aiTrainingExamples: isTechnical ? 12 : 0
      }
    }
  })

// ** Usuarios

const assertFreeEmail = (db: DemoDatabase, email: unknown, ownId?: string) => {
  if (db.users.some(user => user.email === email && user.id !== ownId)) {
    throw new DemoHttpError(400, 'Ya existe un usuario con ese correo')
  }
}

const createUser: Handler = ({ db, body }) => {
  assertFreeEmail(db, body.email)
  const { name, email, role, areas, permissions } = body
  const user = { id: createId(db, 'user'), name, email, role, areas, permissions, isActive: true, createdAt: now() }
  db.users.push(user)

  return user
}

/** Quien prueba la demo no puede quitarse el acceso a sí mismo. */
const assertNotSelf = (id: string) => {
  if (id === DEMO_USER_ID) throw new DemoHttpError(400, 'En la demo no podés cambiar el acceso de tu propio usuario')
}

const updateUser: Handler = ({ db, id, body }) => {
  assertFreeEmail(db, body.email, id)
  const user = findOrFail(db.users, id)
  if (id === DEMO_USER_ID) return Object.assign(user, { name: body.name, email: body.email })

  return Object.assign(user, body)
}

/** Mismas rutas que el backend. Se usa la primera que coincide. */
const ROUTES: [route: string, handler: Handler][] = [
  [
    'get /auth/me',
    ({ db }) => ({ user: findOrFail(db.users, DEMO_USER_ID), tenant: DEMO_TENANT, permissions: DEMO_PERMISSIONS })
  ],

  ['get /dashboard/technical-service/performance', () => getDemoPerformance()],
  ['get /dashboard/accounting/pages', ({ db }) => getDemoPrintedPages(db)],
  ['get /dashboard/accounting/report', ({ db, params }) => getDemoAccountingReport(db, params.month)],
  ['get /dashboard/technical-service', getTechnicalDashboard],
  ['get /dashboard/accounting', getAccountingDashboard],

  // Cobranzas: sin línea ni chats; deudores de ejemplo de HC y BK
  [
    'get /dashboard/collections',
    () => ({
      generatedAt: new Date().toISOString(),
      lines: [],
      chats: { waiting: 0 },
      portfolio: getDemoCollectionsPortfolio()
    })
  ],
  ['get /collections/debtors', () => getDemoCollectionDebtors()],
  [
    'get /collections/debtors/:id',
    ({ id }) => {
      const detail = findDemoCollectionDebtor(id)
      if (!detail) throw new DemoHttpError(404, 'El cliente no tiene deuda registrada')

      return detail
    }
  ],
  ['get /collections/visits', () => getDemoCollectionVisits()],
  [
    'patch /collections/visits/:id',
    ({ id, body }) => {
      const visit = updateDemoCollectionVisit(id, body)
      if (!visit) throw new DemoHttpError(404, 'Visita de cobro no encontrada')

      return visit
    }
  ],
  ['get /tenants/:id/collections-sync', () => getDemoCollectionsSync()],
  ['patch /tenants/:id/collections-sync/settings', ({ body }) => updateDemoCollectionsSyncSettings(body)],
  [
    'post /tenants/:id/collections-sync',
    () => ({
      results: getDemoCollectionsSync().companies.map(company => ({
        company: company.company,
        ok: true,
        accounts: company.accountsCount
      })),
      companies: getDemoCollectionsSync().companies
    })
  ],
  ['get /dashboard/impact', ({ params }) => getDemoImpact(params.period)],
  ['get /dashboard/savings-settings', () => getDemoSavingsSettings()],
  ['patch /dashboard/savings-settings', ({ body }) => updateDemoSavingsSettings(body)],
  ['get /agents', listLines],

  ['get /chat/conversations', ({ db, params }) => listConversations(db, params.area)],
  [
    'get /chat/conversations/:id/messages',
    ({ db, id, params }) => (params.before ? [] : findOrFail(db.conversations, id).messages)
  ],
  ['post /chat/conversations/:id/messages', ({ db, id, body }) => replyAsAgent(db, id, body.content)],
  [
    'post /chat/conversations/:id/greeting',
    ({ db, id }) => replyAsAgent(db, id, 'Hola, te escribimos de Soporte Técnico. ¿Seguimos con tu consulta?')
  ],
  [
    'post /chat/conversations/:id/ai-evaluation',
    () => ({
      evaluationId: null,
      action: 'NONE',
      explanation: 'En la demo la IA no evalúa chats: en la versión real propone el ticket que haya faltado.',
      ticket: null,
      existingTicket: null
    })
  ],
  [
    'patch /chat/conversations/:id/read',
    ({ db, id }) => void Object.assign(findOrFail(db.conversations, id), { unreadCount: 0, lastReadById: DEMO_USER_ID })
  ],
  [
    'patch /chat/conversations/:id/take-over',
    ({ db, id }) => {
      const conversation = findOrFail(db.conversations, id)
      Object.assign(conversation, { status: 'AGENT_HANDLING', assignedUserId: DEMO_USER_ID })
      addMessage(db, conversation, 'SYSTEM', 'Una persona tomó la conversación. La IA se silenció para este chat.')
    }
  ],
  [
    'patch /chat/conversations/:id/resolve',
    ({ db, id }) => void Object.assign(findOrFail(db.conversations, id), { status: 'RESOLVED' })
  ],
  [
    'patch /chat/conversations/:id/release-to-bot',
    ({ db, id }) => {
      const conversation = findOrFail(db.conversations, id)
      Object.assign(conversation, { status: 'BOT_HANDLING', assignedUserId: null })
      addMessage(db, conversation, 'SYSTEM', 'La conversación fue devuelta a la IA.')
    }
  ],

  ['get /tickets', ({ db }) => listTickets(db, 'TECHNICAL_SUPPORT')],
  ['get /tickets/catalogs', ({ db }) => ({ customers: db.customers, problemTypes: DEMO_PROBLEM_TYPES })],
  ['get /tickets/supplies', ({ db }) => listTickets(db, 'SUPPLIES')],
  ['patch /tickets/supplies/:id/move-to-support', moveTicketTo('TECHNICAL_SUPPORT')],
  ['patch /tickets/:id/move-to-supplies', moveTicketTo('SUPPLIES')],
  ['patch /tickets/supplies/:id', updateTicket],
  ['patch /tickets/:id', updateSupportTicket],
  ['post /tickets/:id/notify-service-order', notifyServiceOrder],
  ['post /tickets/:id/erp-service-order', generateErpServiceOrder],

  ['get /erp-customers', listCustomers],
  ['get /erp-customers/contract-types', listContractTypes],
  ['get /erp-customers/:id', getCustomerDetail],

  [
    'get /accounting-clients',
    ({ db, params }) =>
      paginate(
        searchClients(db, params.search).filter(
          client => matchesClientStatus(client, params.status) && (!params.stage || getStage(client) === params.stage)
        ),
        params
      )
  ],
  ['get /accounting-clients/summary', summarizeClients],
  ['get /accounting-clients/:id/messages', ({ db, id }) => byNewest(findOrFail(db.accountingClients, id).messages)],
  [
    'post /accounting-clients',
    ({ db, body }) => {
      const client: DemoAccountingClient = {
        id: createId(db, 'accounting'),
        name: body.name,
        phone: body.phone,
        notes: body.notes,
        isActive: true,
        aiMessageCount: 0,
        unansweredCount: 0,
        hasReplied: false,
        counterReadings: [],
        previousCounterReadings: [],
        messages: [],
        createdAt: now()
      }
      db.accountingClients.push(client)

      return client
    }
  ],
  ['patch /accounting-clients/:id', ({ db, id, body }) => Object.assign(findOrFail(db.accountingClients, id), body)],
  ['delete /accounting-clients/:id', ({ db, id }) => remove(db.accountingClients, id)],
  [
    'patch /accounting-clients/:id/status',
    ({ db, id, body }) => Object.assign(findOrFail(db.accountingClients, id), { isActive: body.isActive })
  ],
  [
    'patch /accounting-clients/:id/opt-out',
    ({ db, id, body }) =>
      Object.assign(findOrFail(db.accountingClients, id), {
        optedOutAt: body.optedOut ? now() : null,
        optOutOrigin: body.optedOut ? 'OPERATOR' : null
      })
  ],
  [
    'patch /accounting-clients/:id/reset-reply',
    ({ db, id }) =>
      Object.assign(findOrFail(db.accountingClients, id), {
        hasReplied: false,
        lastReplyAt: null,
        counterReceivedAt: null,
        pendingMediaAt: null,
        counterReadings: []
      })
  ],
  [
    'post /accounting-clients/:id/counters',
    ({ db, id, body }) => {
      const client = findOrFail(db.accountingClients, id)
      client.counterReadings.push({
        id: createId(db, 'reading'),
        value: body.value,
        source: 'OPERATOR',
        status: 'CONFIRMED',
        createdAt: now()
      })

      return refreshCounter(client)
    }
  ],
  [
    'delete /accounting-clients/:id/counters/:subId',
    ({ db, id, subId }) => {
      const client = findOrFail(db.accountingClients, id)
      remove(client.counterReadings, subId)

      return refreshCounter(client)
    }
  ],
  [
    'patch /accounting-clients/:id/counters/:subId/confirm',
    ({ db, id, subId }) => {
      const client = findOrFail(db.accountingClients, id)
      Object.assign(findOrFail(client.counterReadings, subId), { status: 'CONFIRMED', reviewReason: null })

      return refreshCounter(client)
    }
  ],

  ['get /vip-contacts', ({ db }) => db.vipContacts],
  [
    'post /vip-contacts',
    ({ db, body }) => {
      const contact = {
        id: createId(db, 'vip'),
        name: body.name,
        phone: body.phone,
        isActive: true,
        createdAt: now()
      }
      db.vipContacts.push(contact)

      return contact
    }
  ],
  ['patch /vip-contacts/:id', ({ db, id, body }) => Object.assign(findOrFail(db.vipContacts, id), body)],
  ['patch /vip-contacts/:id/status', ({ db, id, body }) => Object.assign(findOrFail(db.vipContacts, id), body)],
  ['delete /vip-contacts/:id', ({ db, id }) => remove(db.vipContacts, id)],

  ['get /users', ({ db }) => db.users],
  ['post /users', createUser],
  ['patch /users/:id', updateUser],
  ['patch /users/:id/password', ({ db, id }) => void findOrFail(db.users, id)],
  [
    'patch /users/:id/toggle-status',
    ({ db, id }) => {
      assertNotSelf(id)
      const user = findOrFail(db.users, id)

      return Object.assign(user, { isActive: !user.isActive })
    }
  ]
]

const COMPILED_ROUTES = ROUTES.map(([route, handler]) => ({
  pattern: new RegExp(`^${route.replace(/:(\w+)/g, '(?<$1>[^/]+)')}$`),
  handler
}))

export const handleDemoRequest = (db: DemoDatabase, { method, path, params = {}, body = {} }: DemoRequest): unknown => {
  const request = `${method.toLowerCase()} ${path}`

  for (const { pattern, handler } of COMPILED_ROUTES) {
    const match = pattern.exec(request)
    if (match) return handler({ db, id: match.groups?.id ?? '', subId: match.groups?.subId ?? '', params, body })
  }

  throw new DemoHttpError(404, 'La demo no incluye esta función')
}
