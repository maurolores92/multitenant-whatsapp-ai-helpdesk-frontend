import CollectionsDashboardView from 'src/views/dashboard/collections/CollectionsDashboardView'

const CollectionsDashboardPage = () => <CollectionsDashboardView />

CollectionsDashboardPage.acl = {
  action: 'read',
  subject: 'collections-dashboard'
}

export default CollectionsDashboardPage
