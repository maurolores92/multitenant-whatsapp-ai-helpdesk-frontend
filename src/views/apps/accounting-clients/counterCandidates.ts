/** Fechas ("23/12", "23-12-2026"): no son contadores. */
const DATE_PATTERN = /\b\d{1,2}[/-]\d{1,2}(?:[/-]\d{2,4})?\b/g

/** Número entero, con o sin separador de miles ("45.320", "45,320" o "45320"). */
const NUMBER_PATTERN = /(?<![\d.,])(?:\d{1,3}(?:[.,]\d{3})+|\d+)(?![\d]|[.,]\d)/g

/** Texto que pone el sistema para un adjunto sin epígrafe, ej. "[Documento: IMG_20261223.pdf]" */
const MEDIA_PLACEHOLDER = /^\[[^\]]*\]$/

/** El mensaje es solo la etiqueta de un adjunto (no lo escribió el cliente). */
export const isMediaPlaceholder = (text: string) => MEDIA_PLACEHOLDER.test(text.trim())

/**
 * Números de un mensaje que pueden ser un contador (3 a 9 cifras, sin fechas ni repetidos), con el mismo
 * criterio que usa el servidor al leer las respuestas. Sirven para cargarlos con un clic.
 */
export const extractCounterCandidates = (text?: string | null): number[] => {
  if (!text || isMediaPlaceholder(text)) return []
  const matches: string[] = text.replace(DATE_PATTERN, ' ').match(NUMBER_PATTERN) ?? []
  const values = matches
    .map(raw => raw.replace(/[.,]/g, ''))
    .filter(digits => digits.length >= 3 && digits.length <= 9)
    .map(Number)

  return [...new Set(values)]
}
