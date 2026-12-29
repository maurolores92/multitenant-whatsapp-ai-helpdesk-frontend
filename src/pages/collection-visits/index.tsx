import CollectionVisitsView from 'src/views/apps/collection-visits/CollectionVisitsView'

const CollectionVisitsPage = () => <CollectionVisitsView />

CollectionVisitsPage.acl = {
  action: 'manage',
  subject: 'collection-visits'
}

export default CollectionVisitsPage
