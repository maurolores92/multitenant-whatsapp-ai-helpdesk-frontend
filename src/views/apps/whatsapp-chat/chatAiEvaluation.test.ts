import { describe, expect, it } from 'vitest'

import {
  ChatEvaluationPreview,
  describeEvaluationAction,
  describeEvaluationResult,
  describeProposedTicket
} from './chatAiEvaluation'

const ticket: NonNullable<ChatEvaluationPreview['ticket']> = {
  category: 'SUPPLIES',
  reason: 'Reponer tóner',
  ticketReason: 'TONER_SUPPLIES',
  priority: 'MEDIUM',
  serviceType: 'ONSITE_PHYSICAL',
  equipment: null,
  problemType: null,
  diagnosticSummary: 'Usa el tóner de repuesto'
}
const preview = (overrides: Partial<ChatEvaluationPreview>): ChatEvaluationPreview => ({
  evaluationId: 'eval-1',
  action: 'CREATE',
  explanation: null,
  ticket,
  existingTicket: null,
  ...overrides
})

describe('evaluar chat con IA', () => {
  it('muestra el ticket propuesto en español', () => {
    expect(describeProposedTicket(ticket)).toEqual([
      { label: 'Módulo', value: 'Insumos' },
      { label: 'Motivo', value: 'Tóner / Insumos' },
      { label: 'Prioridad', value: 'Media' },
      { label: 'Atención', value: 'Visita presencial' },
      { label: 'Equipo', value: 'Sin equipo identificado' },
      { label: 'Problema', value: 'Sin tipo de problema del ERP' }
    ])
  })

  it('el botón dice qué se va a hacer, y no hay botón si no corresponde ticket', () => {
    expect(describeEvaluationAction(preview({})).confirmLabel).toBe('Crear ticket')
    expect(
      describeEvaluationAction(
        preview({ action: 'APPEND_NOTES', existingTicket: { id: 't', code: 'AB12', title: 'No imprime' } })
      )
    ).toEqual({ title: 'La IA agregaría una nota al Ticket #AB12', confirmLabel: 'Agregar nota' })
    expect(describeEvaluationAction(preview({ action: 'NONE', ticket: null })).confirmLabel).toBeNull()
  })

  it('avisa qué se creó', () => {
    expect(describeEvaluationResult('CREATE', { ticketId: 't', code: 'AB12', category: 'SUPPLIES' })).toBe(
      'Ticket #AB12 creado en Insumos'
    )
    expect(describeEvaluationResult('APPEND_NOTES', { ticketId: 't', code: 'AB12', category: 'SUPPLIES' })).toBe(
      'Nota agregada al Ticket #AB12'
    )
  })
})
