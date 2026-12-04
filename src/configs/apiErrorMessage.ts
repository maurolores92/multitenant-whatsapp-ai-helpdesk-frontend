/** Extrae el mensaje de error que devuelve la API (NestJS envía un texto o una lista de validaciones). */
export const getErrorMessage = (error: unknown, fallback: string) => {
  const message = (error as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message

  return Array.isArray(message) ? message[0] : message || fallback
}
