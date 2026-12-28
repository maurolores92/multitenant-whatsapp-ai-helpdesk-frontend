import { describe, expect, it } from 'vitest'
import { buildErpOrderPreview, canGenerateErpOrder, resolveErpOrderCategory } from './erpOrderPreview'
import { mapApiTicket, resolveEquipmentErpId } from './ticketMapper'
import { TicketItem } from './types'

const createdAt = '2026-12-01T12:00:00Z'

const ticket = (overrides: Partial<TicketItem> = {}): TicketItem => ({
  ...mapApiTicket({
    id: 'abc-1877',
    customer: { name: 'Ana', companyName: 'Estudio Ledesma', externalCode: '1020' },
    equipmentId: 'eq-1',
    equipment: { name: 'Ricoh MP 301', externalCode: '4512' },
    problemType: { id: 'p-1', name: 'Atasco' },
    serviceType: 'ONSITE_PHYSICAL',
    priority: 'CRITICAL',
    createdAt
  }),
  ...overrides
})

describe('resolveEquipmentErpId', () => {
  it('toma el ID numérico del ERP, o el de specifications.erpId en equipos viejos', () => {
    expect(resolveEquipmentErpId({ externalCode: '4512' })).toBe('4512')
    expect(resolveEquipmentErpId({ externalCode: 'EQ-1020-1', specifications: { erpId: 88 } })).toBe('88')
    expect(resolveEquipmentErpId({ externalCode: null })).toBe('')
    expect(resolveEquipmentErpId(null)).toBe('')
  })
})

describe('vista previa de la orden en el ERP', () => {
  it('visita con equipo del ERP: Común, Crítica pasa a Urgente, sin avisos', () => {
    expect(buildErpOrderPreview(ticket())).toEqual({
      category: 'Común',
      priority: 'Urgente',
      customer: 'Estudio Ledesma [1020]',
      equipment: 'Ricoh MP 301 (ID ERP 4512)',
      problem: 'Atasco',
      warnings: []
    })
  })

  it('remoto: Trabajo Remoto', () => {
    expect(resolveErpOrderCategory(ticket({ serviceType: 'REMOTE_WHATSAPP' }))).toBe('Trabajo Remoto')
  })

  it('cliente TyM sin equipo del ERP: Sin ID, con avisos', () => {
    const preview = buildErpOrderPreview(
      ticket({ customerCode: '', equipmentErpId: '', reportedEquipment: 'HP M428', problemTypeName: '' })
    )

    expect(preview.category).toBe('Sin ID')
    expect(preview.equipment).toBe('Informado por el cliente: HP M428')
    expect(preview.problem).toBe('Sin problema asignado')
    expect(preview.warnings).toHaveLength(2)
  })

  it('el botón solo aparece en tickets abiertos sin orden', () => {
    expect(canGenerateErpOrder(ticket())).toBe(true)
    expect(canGenerateErpOrder(ticket({ serviceOrderNumber: '4521' }))).toBe(false)
    expect(canGenerateErpOrder(ticket({ status: 'RESOLVED' }))).toBe(false)
    expect(canGenerateErpOrder(ticket({ status: 'CANCELLED' }))).toBe(false)
    expect(canGenerateErpOrder(ticket({ rawId: undefined }))).toBe(false)
  })
})
