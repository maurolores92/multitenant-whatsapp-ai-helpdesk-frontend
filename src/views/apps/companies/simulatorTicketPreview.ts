/** Ticket que crearía WhatsApp con la conversación del simulador (el simulador no crea ninguno). */
export interface SimulatorTicketPreview {
  action: 'CREATE' | 'APPEND_NOTES'
  existingTicketId: string | null
  category: 'TECHNICAL_SUPPORT' | 'SUPPLIES'
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'
  summary: string
  customerName: string | null
  equipmentName: string | null
}

const PRIORITY_LABEL: Record<SimulatorTicketPreview['priority'], string> = {
  CRITICAL: 'crítica',
  HIGH: 'alta',
  MEDIUM: 'media',
  LOW: 'baja'
}

/** Título y detalle del aviso que muestra el simulador. */
export const describeTicketPreview = (preview: SimulatorTicketPreview) => {
  const area = preview.category === 'SUPPLIES' ? 'Insumos' : 'Soporte Técnico'
  const code = preview.existingTicketId?.slice(-4).toUpperCase()

  return {
    title:
      preview.action === 'APPEND_NOTES'
        ? `Agregaría una nota al ticket #${code} de ${area}`
        : `Crearía un ticket en ${area}`,
    detail: [
      preview.summary,
      `Cliente: ${preview.customerName || 'el contacto del chat'}`,
      `Equipo: ${preview.equipmentName || 'sin identificar'}`,
      `Prioridad: ${PRIORITY_LABEL[preview.priority]}`
    ].join(' • ')
  }
}
