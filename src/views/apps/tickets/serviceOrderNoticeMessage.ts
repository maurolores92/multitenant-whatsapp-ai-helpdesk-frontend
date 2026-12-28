/** Aviso predeterminado al cliente cuando se genera la orden (igual que el backend): corto, solo el número. */
export const buildServiceOrderNoticeMessage = (orderNumber: string) =>
  `Se generó la orden N° ${orderNumber.trim() || '######'} para la atención técnica de su equipo.`
