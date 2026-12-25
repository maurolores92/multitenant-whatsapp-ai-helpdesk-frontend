// ** React Imports
import { ReactNode } from 'react'

// ** Layout & View
import BlankLayout from 'src/@core/layouts/BlankLayout'
import AccountingReportView from 'src/views/dashboard/report/AccountingReportView'

/** Informe mensual imprimible (sin menú, para guardarlo como PDF). */
const AccountingReportPage = () => <AccountingReportView />

AccountingReportPage.getLayout = (page: ReactNode) => <BlankLayout>{page}</BlankLayout>

AccountingReportPage.acl = {
  action: 'read',
  subject: 'accounting-dashboard'
}

export default AccountingReportPage
