/**
 * Chat seleccionado después de recargar la bandeja: se mantiene si sigue en la lista; si no, no queda
 * ninguno abierto. Nunca se abre un chat solo: el operador elige cuál atender (o llega por `?chat=<id>`).
 */
export const keepSelectedConversation = (selectedId: string, list: Array<{ id: string }>): string =>
  selectedId && list.some(item => item.id === selectedId) ? selectedId : ''
