import { AgentArea, WhatsAppAgentItem } from './types'

type ChipColor = 'warning' | 'info' | 'success' | 'secondary'

export const MODULE_AREA_META: Record<AgentArea, { label: string; color: ChipColor; icon: string }> = {
  TECHNICAL_SERVICE: { label: 'Soporte Técnico', color: 'warning', icon: 'tabler:tool' },
  ACCOUNTING: { label: 'Contadores', color: 'info', icon: 'tabler:calculator' },
  COLLECTIONS: { label: 'Cobranzas', color: 'success', icon: 'tabler:cash' },
  GENERAL: { label: 'General', color: 'secondary', icon: 'tabler:apps' }
}

/**
 * Módulos cuya IA usa memoria de conversación (ventana en horas y demora de respuesta).
 * Debe coincidir con CONVERSATION_MEMORY_AREAS del backend.
 */
const CONVERSATION_MEMORY_AREAS: AgentArea[] = ['TECHNICAL_SERVICE', 'ACCOUNTING', 'COLLECTIONS']

export const hasConversationMemory = (area: AgentArea) => CONVERSATION_MEMORY_AREAS.includes(area)

export const getModuleAreaMeta = (area: AgentArea) => MODULE_AREA_META[area] ?? MODULE_AREA_META.GENERAL

/** La sincronización con el ERP de HelpCopies es exclusiva de Soporte Técnico. */
export const hasErpSync = (module: WhatsAppAgentItem) => module.area === 'TECHNICAL_SERVICE'

/** Contadores no usa IA: solo envía plantillas de Meta y una respuesta automática fija. */
export const usesAi = (area: AgentArea) => area !== 'ACCOUNTING'

/**
 * Módulos con IA que todavía no se puede activar: se entrena, pero no contesta hasta definir sus reglas.
 * Debe coincidir con AI_LOCKED_AREAS del backend. Hoy no hay ninguno (Cobranzas ya tiene su protocolo).
 */
const AI_LOCKED_AREAS: readonly AgentArea[] = []

export const isAiLocked = (area: AgentArea) => AI_LOCKED_AREAS.includes(area)

/** La sincronización de estados de cuenta del ERP es exclusiva de Cobranzas. */
export const hasAccountStatementsSync = (module: WhatsAppAgentItem) => module.area === 'COLLECTIONS'

export const countTrainingItems = (module: WhatsAppAgentItem) =>
  !usesAi(module.area)
    ? 0
    : (module._count?.aiRules || 0) + (module._count?.aiKnowledgeItems || 0) + (module._count?.aiTrainingExamples || 0)

/**
 * Página de IA de cada módulo y la regla CASL que habilita la acción "IA" en Módulos
 * (debe coincidir con la ACL de pages/technical-ai). Contadores no tiene IA.
 */
export const MODULE_AI_ACCESS: Partial<
  Record<AgentArea, { path: string; action: 'read' | 'manage'; subject: string }>
> = {
  TECHNICAL_SERVICE: { path: '/technical-ai', action: 'read', subject: 'technical-ai' },
  COLLECTIONS: { path: '/collections-ai', action: 'read', subject: 'collections-ai' }
}

/** Regla CASL que habilita "Configurar WhatsApp" en cada módulo. */
export const MODULE_WHATSAPP_SUBJECT: Partial<Record<AgentArea, string>> = {
  TECHNICAL_SERVICE: 'technical-whatsapp',
  ACCOUNTING: 'accounting-whatsapp',
  COLLECTIONS: 'collections-whatsapp',
  GENERAL: 'companies'
}
