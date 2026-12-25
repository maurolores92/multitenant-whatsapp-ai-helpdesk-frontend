// ** React Imports
import { ReactNode } from 'react'

// ** Layout & View
import BlankLayout from 'src/@core/layouts/BlankLayout'
import TechnicalReportView from 'src/views/dashboard/report/TechnicalReportView'

/** Informe mensual imprimible (sin menú, para guardarlo como PDF). */
const TechnicalReportPage = () => <TechnicalReportView />

TechnicalReportPage.getLayout = (page: ReactNode) => <BlankLayout>{page}</BlankLayout>

TechnicalReportPage.acl = {
  action: 'read',
  subject: 'technical-dashboard'
}

export default TechnicalReportPage
