import ModuleAiView from 'src/views/apps/module-ai/ModuleAiView'

const TechnicalAiPage = () => <ModuleAiView area='TECHNICAL_SERVICE' defaultModuleName='Agente Servicio Técnico' />

TechnicalAiPage.acl = {
  action: 'read',
  subject: 'technical-ai'
}

export default TechnicalAiPage
