import { HAS_BACKEND } from 'src/configs/api'

type Brand = {

  /** Línea debajo del nombre del sistema. */
  byline: string

  /** Empresa que usa la instalación; la demo pública no tiene. */
  company: { name: string; url: string } | null
  erpName: string
}

const HELPCOPIES: Brand = {
  byline: 'by: HelpCopies SRL',
  company: { name: 'HelpCopies SRL', url: 'https://helpcopies.com.ar/' },
  erpName: 'HelpCopies ERP'
}

const DEMO: Brand = {
  byline: 'Atención por WhatsApp con IA',
  company: null,
  erpName: 'ERP'
}

/** Compilada sin API, la aplicación es la demo pública y no muestra la marca de ninguna empresa. */
const brand = HAS_BACKEND ? HELPCOPIES : DEMO

export default brand
