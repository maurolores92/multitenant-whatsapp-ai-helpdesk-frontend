// ** Config & Types
import { PERMISSIONS, PermissionCode, ROLE_DEFAULT_PERMISSIONS } from 'src/configs/permissions'
import { AccountingClientItem, AccountingCounterReading } from 'src/views/apps/accounting-clients/types'
import { ContractKind } from 'src/views/apps/erp-customers/types'
import {
  TicketPriority,
  TicketReason,
  TicketServiceType,
  TicketSource,
  TicketStatus
} from 'src/views/apps/tickets/types'
import { UserItem } from 'src/views/apps/users/types'
import { VipContactItem } from 'src/views/apps/vip-contacts/types'
import { ConversationItem, MessageDeliveryStatus } from 'src/views/apps/whatsapp-chat/types'

export type DemoArea = 'TECHNICAL_SERVICE' | 'ACCOUNTING'

export interface DemoEquipment {
  id: string
  name: string
  brand: string
  model: string
  serialNumber: string
  contractTypeName: string
  contractKind: ContractKind
  status: 'OPERATIONAL' | 'IN_INCIDENCE'
}

export interface DemoCustomer {
  id: string
  externalCode: string | null
  name: string
  companyName: string | null
  cuit: string | null
  phone: string
  email: string | null
  address: string | null
  locality: string | null
  equipments: DemoEquipment[]
}

export interface DemoTicket {
  id: string
  category: 'TECHNICAL_SUPPORT' | 'SUPPLIES'
  title: string
  description: string
  customerId: string
  equipmentId: string | null
  reportedEquipment: string | null
  serviceType: TicketServiceType
  priority: TicketPriority
  status: TicketStatus
  source: TicketSource
  reason: TicketReason
  problemTypeId: string | null
  serviceOrderNumber: string | null
  scheduledDate: string | null
  aiDiagnostic: string
  resolutionNotes: string | null
  conversationId: string | null
  createdAt: string
}

export interface DemoMessage {
  id: string
  senderType: 'CUSTOMER' | 'BOT' | 'AGENT' | 'SYSTEM'
  senderUser?: { name: string }
  content: string
  deliveryStatus: MessageDeliveryStatus | null
  createdAt: string
}

export interface DemoConversation {
  id: string
  area: DemoArea
  customerId: string
  status: ConversationItem['status']
  assignedUserId: string | null
  unreadCount: number
  lastReadById: string | null
  messages: DemoMessage[]
}

export interface DemoAccountingClient extends AccountingClientItem {
  counterReadings: AccountingCounterReading[]
  previousCounterReadings: AccountingCounterReading[]
  messages: { id: string; content: string; createdAt: string }[]
}

export interface DemoDatabase {
  nextId: number
  customers: DemoCustomer[]
  tickets: DemoTicket[]
  conversations: DemoConversation[]
  accountingClients: DemoAccountingClient[]
  vipContacts: VipContactItem[]
  users: UserItem[]
}

export const DEMO_TENANT = { id: 'tenant-demo', name: 'Copias del Sur (demo)', slug: 'demo' }
export const DEMO_USER_ID = 'user-1'

/** Pantallas que necesitan servicios externos (Meta, el ERP o la IA): no están en la demo. */
const EXTERNAL_SERVICE_PERMISSIONS: PermissionCode[] = [
  PERMISSIONS.MANAGE_TECHNICAL_AI,
  PERMISSIONS.MANAGE_TECHNICAL_WHATSAPP,
  PERMISSIONS.MANAGE_ERP_SYNC,
  PERMISSIONS.MANAGE_ACCOUNTING_WHATSAPP,
  PERMISSIONS.MANAGE_ACCOUNTING_OUTREACH
]

export const DEMO_PERMISSIONS = ROLE_DEFAULT_PERMISSIONS.ADMIN.filter(
  code => !EXTERNAL_SERVICE_PERMISSIONS.includes(code)
)

export const DEMO_LINES = [
  { id: 'line-1', area: 'TECHNICAL_SERVICE' as const, name: 'Agente Servicio Técnico', phone: '+54 9 11 5550-0100' },
  { id: 'line-2', area: 'ACCOUNTING' as const, name: 'Línea Contadores', phone: '+54 9 11 5550-0200' }
]

export const DEMO_PROBLEM_TYPES = [
  { id: 'problem-1', name: 'Atasco de papel', defaultReason: 'MECHANICAL_FAILURE' },
  { id: 'problem-2', name: 'Manchas o rayas en la copia', defaultReason: 'MECHANICAL_FAILURE' },
  { id: 'problem-3', name: 'Código de error en pantalla', defaultReason: 'ELECTRICAL_ERROR' },
  { id: 'problem-4', name: 'No imprime desde la red', defaultReason: 'CALIBRATION_SOFTWARE' },
  { id: 'problem-5', name: 'Mantenimiento preventivo', defaultReason: 'PREVENTIVE_MAINTENANCE' }
].map(problem => ({ ...problem, defaultServiceType: 'ONSITE_PHYSICAL' }))

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

const createCustomers = (): DemoCustomer[] => {
  const equipment = (
    id: number,
    brand: string,
    model: string,
    contractTypeName: string,
    contractKind: ContractKind,
    status: DemoEquipment['status'] = 'OPERATIONAL'
  ): DemoEquipment => ({
    id: `equipment-${id}`,
    name: `${brand} ${model}`,
    brand,
    model,
    serialNumber: `DEMO-${4100 + id}`,
    contractTypeName,
    contractKind,
    status
  })

  const customer = (
    id: number,
    name: string,
    companyName: string,
    address: string,
    locality: string,
    equipments: DemoEquipment[]
  ): DemoCustomer => ({
    id: `customer-${id}`,
    externalCode: `C-${1000 + id}`,
    name,
    companyName,
    cuit: `30-0000000${id}-0`,
    phone: `+54 9 11 5550-010${id}`,
    email: `contacto${id}@ejemplo.test`,
    address,
    locality,
    equipments
  })

  return [
    customer(1, 'Marina Costa', 'Estudio Costa', 'Av. del Faro 120', 'Villa Serena', [
      equipment(1, 'Ricoh', 'IM 430F', 'CLIENTE ABONADO 1', 'SUBSCRIBER', 'IN_INCIDENCE'),
      equipment(2, 'Brother', 'HL-L6400DW', 'CLIENTE ABONADO 1', 'SUBSCRIBER')
    ]),
    customer(2, 'Bruno Salas', 'Escuela Los Álamos', 'Calle 8 N° 455', 'Puerto Norte', [
      equipment(3, 'Kyocera', 'TASKalfa 3554ci', 'CLIENTE ABONADO 2', 'SUBSCRIBER', 'IN_INCIDENCE')
    ]),
    customer(3, 'Lucía Ferreyra', 'Clínica Ferreyra', 'San Martín 980', 'Villa Serena', [
      equipment(4, 'Lexmark', 'MX622', 'CLIENTE ABONADO 2', 'SUBSCRIBER'),
      equipment(5, 'Ricoh', 'MP 305', 'TYM 1', 'TYM', 'IN_INCIDENCE')
    ]),
    customer(4, 'Diego Luna', 'Gráfica Impulso', 'Belgrano 33', 'Las Lomas', [
      equipment(6, 'Konica Minolta', 'bizhub C258', 'TYM 2', 'TYM')
    ]),
    customer(5, 'Paula Ríos', 'Inmobiliaria Ríos', 'Mitre 1540', 'Puerto Norte', [
      equipment(7, 'HP', 'LaserJet M528', 'CLIENTE ABONADO 1', 'SUBSCRIBER')
    ]),
    {
      ...customer(6, 'Tomás Aguirre', '', '', '', []),
      externalCode: null,
      companyName: null,
      cuit: null,
      email: null,
      address: null,
      locality: null
    }
  ]
}

const createTickets = (ago: (ms: number) => string): DemoTicket[] => {
  const defaults = {
    category: 'TECHNICAL_SUPPORT',
    reportedEquipment: null,
    serviceType: 'ONSITE_PHYSICAL',
    source: 'AI_WHATSAPP',
    problemTypeId: null,
    serviceOrderNumber: null,
    scheduledDate: null,
    resolutionNotes: null,
    conversationId: null
  } as const

  const supplies = {
    ...defaults,
    category: 'SUPPLIES',
    serviceType: 'REMOTE_WHATSAPP',
    reason: 'TONER_SUPPLIES'
  } as const

  return [
    {
      ...defaults,
      id: 'ticket-1048',
      title: 'Atasco de papel en la bandeja 2',
      description: 'El papel se traba cada pocas hojas.',
      customerId: 'customer-1',
      equipmentId: 'equipment-1',
      priority: 'HIGH',
      status: 'OPEN',
      reason: 'MECHANICAL_FAILURE',
      problemTypeId: 'problem-1',
      aiDiagnostic:
        'Atasco repetido en la bandeja 2. El cliente ya retiró el papel y reinició el equipo. Posible desgaste de los rodillos de arrastre: conviene una visita.',
      conversationId: 'conversation-1',
      createdAt: ago(35 * MINUTE)
    },
    {
      ...defaults,
      id: 'ticket-1047',
      title: 'Código de error en pantalla',
      description: 'La pantalla muestra un código y no deja copiar.',
      customerId: 'customer-2',
      equipmentId: 'equipment-3',
      priority: 'CRITICAL',
      status: 'SCHEDULED_VISIT',
      reason: 'ELECTRICAL_ERROR',
      problemTypeId: 'problem-3',
      serviceOrderNumber: '20418',
      scheduledDate: ago(-DAY),
      aiDiagnostic: 'El equipo no arranca y muestra un código de error. Sigue igual después de reiniciarlo.',
      conversationId: 'conversation-2',
      createdAt: ago(5 * HOUR)
    },
    {
      ...defaults,
      id: 'ticket-1046',
      title: 'No imprime desde una computadora',
      description: 'La impresora no aparece en la red.',
      customerId: 'customer-5',
      equipmentId: 'equipment-7',
      serviceType: 'REMOTE_WHATSAPP',
      priority: 'MEDIUM',
      status: 'IN_PROGRESS',
      source: 'WHATSAPP_AGENT',
      reason: 'CALIBRATION_SOFTWARE',
      problemTypeId: 'problem-4',
      aiDiagnostic: 'La impresora cambió de dirección en la red. Se puede resolver a distancia.',
      createdAt: ago(DAY)
    },
    {
      ...defaults,
      id: 'ticket-1045',
      title: 'Manchas en las copias',
      description: 'Las copias salen con una raya negra.',
      customerId: 'customer-3',
      equipmentId: 'equipment-5',
      priority: 'HIGH',
      status: 'WORKSHOP',
      reason: 'MECHANICAL_FAILURE',
      problemTypeId: 'problem-2',
      serviceOrderNumber: '20411',
      aiDiagnostic: 'Raya vertical en todas las copias. Hay que revisar la unidad de imagen.',
      createdAt: ago(3 * DAY)
    },
    {
      ...defaults,
      id: 'ticket-1044',
      title: 'Consulta de un equipo sin registrar',
      description: 'Imprime muy claro.',
      customerId: 'customer-6',
      equipmentId: null,
      reportedEquipment: 'Brother DCP-L5650',
      serviceType: 'REMOTE_WHATSAPP',
      priority: 'LOW',
      status: 'OPEN',
      reason: 'OTHER',
      aiDiagnostic: 'El contacto no figura como cliente. Dice tener una Brother DCP-L5650 que imprime claro.',
      conversationId: 'conversation-4',
      createdAt: ago(4 * DAY)
    },
    {
      ...defaults,
      id: 'ticket-1043',
      title: 'Mantenimiento preventivo',
      description: 'Visita programada de mantenimiento.',
      customerId: 'customer-4',
      equipmentId: 'equipment-6',
      priority: 'LOW',
      status: 'RESOLVED',
      source: 'MANUAL_INTERNAL',
      reason: 'PREVENTIVE_MAINTENANCE',
      problemTypeId: 'problem-5',
      serviceOrderNumber: '20397',
      aiDiagnostic: 'Mantenimiento de rutina, sin fallas informadas.',
      resolutionNotes: 'Limpieza general y cambio de rodillos.',
      createdAt: ago(8 * DAY)
    },
    {
      ...supplies,
      id: 'ticket-2012',
      title: 'Pedido de tóner negro',
      description: 'Necesita dos cartuchos de tóner negro.',
      customerId: 'customer-4',
      equipmentId: 'equipment-6',
      priority: 'HIGH',
      status: 'OPEN',
      aiDiagnostic: 'Pide 2 cartuchos de tóner negro. Le queda uno por terminar.',
      conversationId: 'conversation-3',
      createdAt: ago(2 * HOUR)
    },
    {
      ...supplies,
      id: 'ticket-2011',
      title: 'Presupuesto de unidad de imagen',
      description: 'Pide precio de una unidad de imagen.',
      customerId: 'customer-3',
      equipmentId: 'equipment-5',
      priority: 'MEDIUM',
      status: 'IN_PROGRESS',
      aiDiagnostic: 'Consulta precio y plazo de entrega de una unidad de imagen.',
      createdAt: ago(2 * DAY)
    },
    {
      ...supplies,
      id: 'ticket-2010',
      title: 'Compra de tóner',
      description: 'Consulta por un tóner compatible.',
      customerId: 'customer-6',
      equipmentId: null,
      reportedEquipment: 'Brother DCP-L5650',
      priority: 'LOW',
      status: 'RESOLVED',
      aiDiagnostic: 'No es cliente. Consulta por un tóner para una Brother DCP-L5650.',
      resolutionNotes: 'Se envió el presupuesto por WhatsApp.',
      createdAt: ago(6 * DAY)
    }
  ]
}

const createConversations = (ago: (ms: number) => string): DemoConversation[] => {
  type Line = [sender: DemoMessage['senderType'], content: string, agentName?: string]

  /** Un mensaje cada dos minutos; el último llegó hace `lastMinutes`. */
  const thread = (id: number, lastMinutes: number, lines: Line[]): DemoMessage[] =>
    lines.map(([senderType, content, agentName], index) => ({
      id: `message-${id}-${index + 1}`,
      senderType,
      ...(agentName && { senderUser: { name: agentName } }),
      content,
      deliveryStatus: senderType === 'BOT' || senderType === 'AGENT' ? 'READ' : null,
      createdAt: ago((lastMinutes + (lines.length - 1 - index) * 2) * MINUTE)
    }))

  return [
    {
      id: 'conversation-1',
      area: 'TECHNICAL_SERVICE',
      customerId: 'customer-1',
      status: 'WAITING_AGENT',
      assignedUserId: null,
      unreadCount: 2,
      lastReadById: null,
      messages: thread(1, 6, [
        ['CUSTOMER', 'Hola, la impresora se traba todo el tiempo'],
        ['BOT', 'Hola Marina, soy el asistente de soporte. ¿Es la Ricoh IM 430F o la Brother HL-L6400DW?'],
        ['CUSTOMER', 'La Ricoh. Se atasca en la bandeja 2'],
        [
          'BOT',
          'Gracias. Probá lo siguiente:\n1. Sacá la bandeja 2 y retirá cualquier resto de papel.\n2. Emparejá las hojas antes de volver a colocarlas.\n3. Apagá el equipo, esperá 30 segundos y encendelo.\n\n¿Se solucionó?'
        ],
        ['CUSTOMER', 'Ya hice todo eso y sigue igual'],
        [
          'BOT',
          'Entiendo. Generé el ticket 1048 y le paso la conversación a una persona del equipo para coordinar la visita.'
        ],
        ['CUSTOMER', 'Dale, gracias'],
        ['CUSTOMER', '¿Pueden venir hoy? Tengo que entregar unos papeles']
      ])
    },
    {
      id: 'conversation-3',
      area: 'TECHNICAL_SERVICE',
      customerId: 'customer-4',
      status: 'BOT_HANDLING',
      assignedUserId: null,
      unreadCount: 0,
      lastReadById: DEMO_USER_ID,
      messages: thread(3, 110, [
        ['CUSTOMER', 'Buenas, necesito tóner negro para la Konica'],
        ['BOT', 'Hola Diego. ¿Cuántos cartuchos necesitás para la bizhub C258?'],
        ['CUSTOMER', 'Dos'],
        ['BOT', 'Listo, cargué el pedido de 2 cartuchos. El equipo de insumos te confirma precio y entrega por acá.']
      ])
    },
    {
      id: 'conversation-2',
      area: 'TECHNICAL_SERVICE',
      customerId: 'customer-2',
      status: 'AGENT_HANDLING',
      assignedUserId: 'user-2',
      unreadCount: 0,
      lastReadById: 'user-2',
      messages: thread(2, 240, [
        ['CUSTOMER', 'La fotocopiadora muestra un código de error y no copia'],
        ['BOT', 'Hola Bruno. ¿Probaste apagarla un minuto y volver a encenderla?'],
        ['CUSTOMER', 'Sí, vuelve a aparecer'],
        ['BOT', 'Gracias por probarlo. Te paso con una persona del equipo.'],
        ['AGENT', 'Hola Bruno, soy Ana. Vamos mañana a la mañana, la orden de servicio es la 20418.', 'Ana Suárez'],
        ['CUSTOMER', 'Perfecto, los espero']
      ])
    },
    {
      id: 'conversation-4',
      area: 'TECHNICAL_SERVICE',
      customerId: 'customer-6',
      status: 'BOT_HANDLING',
      assignedUserId: null,
      unreadCount: 1,
      lastReadById: null,
      messages: thread(4, 400, [
        ['CUSTOMER', 'Hola, tengo una Brother que imprime muy claro'],
        ['BOT', 'Hola, ¿me pasás el modelo? Suele estar en el frente del equipo.'],
        ['CUSTOMER', 'DCP-L5650']
      ])
    },
    {
      id: 'conversation-5',
      area: 'ACCOUNTING',
      customerId: 'customer-3',
      status: 'WAITING_AGENT',
      assignedUserId: null,
      unreadCount: 1,
      lastReadById: null,
      messages: thread(5, 45, [
        ['BOT', 'Hola Lucía, ¿nos pasás el contador de este mes? Podés mandar el número o una foto de la pantalla.'],
        ['CUSTOMER', 'Hola, ¿dónde lo veo?']
      ])
    },
    {
      id: 'conversation-6',
      area: 'ACCOUNTING',
      customerId: 'customer-5',
      status: 'RESOLVED',
      assignedUserId: null,
      unreadCount: 0,
      lastReadById: 'user-3',
      messages: thread(6, 180, [
        ['BOT', 'Hola Paula, ¿nos pasás el contador de este mes? Podés mandar el número o una foto de la pantalla.'],
        ['CUSTOMER', '45.320'],
        ['BOT', '¡Gracias! Registramos el contador: 45.320.']
      ])
    }
  ]
}

const createAccountingClients = (ago: (ms: number) => string): DemoAccountingClient[] => {
  const client = (id: number, name: string, fields: Partial<DemoAccountingClient> = {}): DemoAccountingClient => ({
    id: `accounting-${id}`,
    name,
    phone: `+54 9 11 5550-02${10 + id}`,
    notes: null,
    isActive: true,
    aiMessageCount: 1,
    unansweredCount: 0,
    hasReplied: false,
    lastAiMessageAt: ago(DAY),
    lastReplyAt: null,
    optedOutAt: null,
    optOutOrigin: null,
    counterReceivedAt: null,
    pendingMediaAt: null,
    counterReadings: [],
    previousCounterReadings: [reading(`${id}-previous`, 30_000 + id * 1_250, 30 * DAY)],
    messages: [],
    createdAt: ago(120 * DAY),
    ...fields
  })

  const reading = (
    id: string,
    value: number,
    msAgo: number,
    fields: Partial<AccountingCounterReading> = {}
  ): AccountingCounterReading => ({
    id: `reading-${id}`,
    value,
    source: 'WHATSAPP',
    status: 'CONFIRMED',
    createdAt: ago(msAgo),
    ...fields
  })

  const replied = (id: number, content: string, msAgo: number) => ({
    hasReplied: true,
    lastReplyAt: ago(msAgo),
    messages: [{ id: `reply-${id}`, content, createdAt: ago(msAgo) }]
  })

  return [
    client(1, 'Inmobiliaria Ríos', {
      ...replied(1, '45.320', 3 * HOUR),
      counterReceivedAt: ago(3 * HOUR),
      counterReadings: [reading('1', 45_320, 3 * HOUR)],
      previousCounterReadings: [reading('1-previous', 43_870, 30 * DAY)]
    }),
    client(2, 'Clínica Ferreyra', replied(2, 'Hola, ¿dónde lo veo?', 45 * MINUTE)),
    client(3, 'Estudio Costa', {
      ...replied(3, 'Serían 33980 más o menos', 5 * HOUR),
      counterReadings: [
        reading('3', 33_980, 5 * HOUR, {
          status: 'PENDING_REVIEW',
          reviewReason: 'El cliente no está seguro del número'
        })
      ]
    }),
    client(4, 'Gráfica Impulso', { aiMessageCount: 4, unansweredCount: 4 }),
    client(5, 'Escuela Los Álamos', { aiMessageCount: 3, unansweredCount: 3 }),
    client(6, 'Panadería La Espiga', { unansweredCount: 1 }),
    client(7, 'Hotel Las Dunas', {
      ...replied(7, 'Buen día, 39.410', DAY + 2 * HOUR),
      counterReceivedAt: ago(DAY + 2 * HOUR),
      counterReadings: [reading('7', 39_410, DAY + 2 * HOUR)]
    }),
    client(8, 'Óptica del Faro', { isActive: false, aiMessageCount: 0, lastAiMessageAt: null }),
    client(9, 'Librería Bianchi', {
      aiMessageCount: 0,
      lastAiMessageAt: ago(40 * DAY),
      optedOutAt: ago(38 * DAY),
      optOutOrigin: 'WHATSAPP'
    })
  ]
}

const createUsers = (ago: (ms: number) => string): UserItem[] => [
  {
    id: DEMO_USER_ID,
    name: 'Invitado Demo',
    email: 'invitado@demo.test',
    role: 'ADMIN',
    areas: [],
    isActive: true,
    permissions: [...DEMO_PERMISSIONS],
    createdAt: ago(200 * DAY)
  },
  {
    id: 'user-2',
    name: 'Ana Suárez',
    email: 'ana@demo.test',
    role: 'OPERATOR',
    areas: ['TECHNICAL_SERVICE'],
    isActive: true,
    permissions: ROLE_DEFAULT_PERMISSIONS.OPERATOR.filter(code => !code.includes('ACCOUNTING')),
    createdAt: ago(150 * DAY)
  },
  {
    id: 'user-3',
    name: 'Martín Paz',
    email: 'martin@demo.test',
    role: 'OPERATOR',
    areas: ['ACCOUNTING'],
    isActive: true,
    permissions: ROLE_DEFAULT_PERMISSIONS.OPERATOR.filter(code => code.includes('ACCOUNTING')),
    createdAt: ago(90 * DAY)
  }
]

/** Datos inventados, con fechas relativas al momento en que se abre la demo. */
export const createSeed = (now = Date.now()): DemoDatabase => {
  const ago = (ms: number) => new Date(now - ms).toISOString()

  return {
    nextId: 3000,
    customers: createCustomers(),
    tickets: createTickets(ago),
    conversations: createConversations(ago),
    accountingClients: createAccountingClients(ago),
    vipContacts: [
      { id: 'vip-1', name: 'Lucía Ferreyra', phone: '5491155500103', isActive: true, createdAt: ago(60 * DAY) },
      { id: 'vip-2', name: 'Paula Ríos', phone: '5491155500105', isActive: false, createdAt: ago(20 * DAY) }
    ],
    users: createUsers(ago)
  }
}
