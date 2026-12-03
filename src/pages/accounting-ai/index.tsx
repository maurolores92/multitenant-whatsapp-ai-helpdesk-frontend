import ModuleAiView from 'src/views/apps/module-ai/ModuleAiView'

// Configuración de la IA del módulo Contadores (solo Superadmin)
const AccountingAiPage = () => <ModuleAiView area='ACCOUNTING' defaultModuleName='Agente Contadores' />

AccountingAiPage.acl = {
  action: 'manage',
  subject: 'accounting-ai'
}

export default AccountingAiPage
