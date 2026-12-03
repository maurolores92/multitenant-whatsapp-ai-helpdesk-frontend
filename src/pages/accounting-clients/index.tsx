import AccountingClientsView from 'src/views/apps/accounting-clients/AccountingClientsView'

const AccountingClientsPage = () => <AccountingClientsView />

AccountingClientsPage.acl = {
  action: 'read',
  subject: 'accounting-clients'
}

export default AccountingClientsPage
