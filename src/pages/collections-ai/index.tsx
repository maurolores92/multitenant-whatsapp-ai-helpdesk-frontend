import ModuleAiView from 'src/views/apps/module-ai/ModuleAiView'

const CollectionsAiPage = () => <ModuleAiView area='COLLECTIONS' defaultModuleName='Agente Cobranzas' />

CollectionsAiPage.acl = {
  action: 'read',
  subject: 'collections-ai'
}

export default CollectionsAiPage
