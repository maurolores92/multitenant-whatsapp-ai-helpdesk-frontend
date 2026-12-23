import { describe, expect, it } from 'vitest'
import { findTemplateOption, OutreachTemplateOption, toTemplateMessage } from './templateOptions'

const option = (overrides: Partial<OutreachTemplateOption> = {}): OutreachTemplateOption => ({
  name: 'contadores_recordatorio',
  languageCode: 'es_AR',
  category: 'UTILITY',
  body: 'Hola {{1}}, ¿nos enviás los contadores?',
  usesClientName: true,
  supported: true,
  unsupportedReason: null,
  ...overrides
})

describe('templateOptions', () => {
  it('encuentra la plantilla guardada por nombre e idioma', () => {
    const options = [option({ languageCode: 'en_US' }), option()]

    const result = findTemplateOption(options, {
      templateName: 'contadores_recordatorio',
      languageCode: 'es_AR',
      body: ''
    })

    expect(result?.languageCode).toBe('es_AR')
  })

  it('no encuentra una plantilla que ya no está aprobada en Meta', () => {
    const result = findTemplateOption([option()], { templateName: 'borrada', languageCode: 'es_AR', body: '' })

    expect(result).toBeUndefined()
  })

  it('copia nombre, idioma y texto exactos de Meta al elegirla', () => {
    expect(toTemplateMessage(option())).toEqual({
      templateName: 'contadores_recordatorio',
      languageCode: 'es_AR',
      body: 'Hola {{1}}, ¿nos enviás los contadores?'
    })
  })
})
