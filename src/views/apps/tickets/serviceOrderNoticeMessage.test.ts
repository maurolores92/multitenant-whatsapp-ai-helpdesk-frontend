import { describe, expect, it } from 'vitest'
import { buildServiceOrderNoticeMessage } from './serviceOrderNoticeMessage'

describe('buildServiceOrderNoticeMessage', () => {
  it('arma el aviso corto con el número de orden', () => {
    expect(buildServiceOrderNoticeMessage(' 4521 ')).toBe(
      'Se generó la orden N° 4521 para la atención técnica de su equipo.'
    )
  })

  it('sin número deja la marca para completarlo', () => {
    expect(buildServiceOrderNoticeMessage('')).toBe(
      'Se generó la orden N° ###### para la atención técnica de su equipo.'
    )
  })
})
