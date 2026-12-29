import CollectionDebtorsView from 'src/views/apps/collections/CollectionDebtorsView'

const CollectionDebtorsPage = () => <CollectionDebtorsView />

CollectionDebtorsPage.acl = {
  action: 'read',
  subject: 'collections-debtors'
}

export default CollectionDebtorsPage
