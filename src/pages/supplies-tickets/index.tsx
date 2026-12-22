import SuppliesTicketsView from 'src/views/apps/supplies-tickets/SuppliesTicketsView'

const SuppliesTicketsPage = () => <SuppliesTicketsView />

SuppliesTicketsPage.acl = {
  action: 'manage',
  subject: 'supplies-tickets'
}

export default SuppliesTicketsPage
