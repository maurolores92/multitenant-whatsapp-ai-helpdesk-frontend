import { describe, expect, it } from 'vitest'
import { extractCounterCandidates, isMediaPlaceholder } from './counterCandidates'

describe('extractCounterCandidates', () => {
  it('encuentra los contadores escritos, con o sin separador de miles', () => {
    expect(extractCounterCandidates('La Ricoh marca 45.320 y la otra 98551')).toEqual([45320, 98551])
  })

  it('ignora fechas, números cortos y repetidos', () => {
    expect(extractCounterCandidates('El 23/12 te paso los 2 equipos: 1200, 1200')).toEqual([1200])
  })

  it('no toma los números del nombre de un archivo', () => {
    expect(extractCounterCandidates('[Documento: IMG_20261223.pdf]')).toEqual([])
    expect(isMediaPlaceholder('[Imagen enviada por el cliente]')).toBe(true)
  })
})
