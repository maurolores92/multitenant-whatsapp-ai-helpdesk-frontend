export interface ResponseTimesSummary {
  ai: { medianSeconds: number | null; count: number }
  human: {

    /** Mediana de espera desde la derivación, contando solo el horario laboral */
    medianSeconds: number | null

    /** Derivaciones respondidas por una persona */
    count: number

    /** Porcentaje (0-100) respondidas dentro de la meta */
    withinTargetRate: number | null
  }
}

export interface ResolutionSummary {
  medianHours: number | null
  count: number

  /** Porcentaje (0-100) resuelto dentro de las 24 h */
  withinDayRate: number | null
}

export interface ResolutionComparison {
  current: ResolutionSummary
  previous: ResolutionSummary
}

export interface DemandHeatmap {

  /** counts[día][hora]: día 0 = lunes … 6 = domingo; hora 0-23 (hora argentina) */
  counts: number[][]
  total: number
  peak: { weekday: number; hour: number; count: number } | null
}

/** GET /dashboard/technical-service/performance (cada sección llega en null sin el permiso) */
export interface TechnicalPerformance {
  generatedAt: string
  workHours: { startMinutes: number; endMinutes: number }
  humanTargetSeconds: number
  responseTimes: { current: ResponseTimesSummary; previous: ResponseTimesSummary } | null
  demand: DemandHeatmap | null
  resolution: { support: ResolutionComparison | null; supplies: ResolutionComparison | null } | null
}
