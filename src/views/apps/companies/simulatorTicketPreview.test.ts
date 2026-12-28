import { describe, expect, it } from 'vitest'
import { describeTicketPreview, SimulatorTicketPreview } from './simulatorTicketPreview'

const preview: SimulatorTicketPreview = {
  action: 'CREATE',
  existingTicketId: null,
  category: 'SUPPLIES',
  priority: 'HIGH',
  summary: 'Pide tóner negro',
  customerName: 'Copias SA',
  equipmentName: null
}

describe('describeTicketPreview', () => {
  it('debe decir en qué módulo se crearía el ticket y con qué datos', () => {
    const result = describeTicketPreview(preview)

    expect(result).toEqual({
      title: 'Crearía un ticket en Insumos',
      detail: 'Pide tóner negro • Cliente: Copias SA • Equipo: sin identificar • Prioridad: alta'
    })
  })

  it('debe indicar el ticket abierto que recibiría la nota', () => {
    const result = describeTicketPreview({
      ...preview,
      action: 'APPEND_NOTES',
      existingTicketId: 'uuid-ab12',
      category: 'TECHNICAL_SUPPORT'
    })

    expect(result.title).toBe('Agregaría una nota al ticket #AB12 de Soporte Técnico')
  })
})
