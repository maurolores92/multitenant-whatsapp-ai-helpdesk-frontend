import AccountingDashboardView from 'src/views/dashboard/accounting/AccountingDashboardView'

const AccountingDashboardPage = () => <AccountingDashboardView />

AccountingDashboardPage.acl = {
  action: 'read',
  subject: 'accounting-dashboard'
}

export default AccountingDashboardPage
