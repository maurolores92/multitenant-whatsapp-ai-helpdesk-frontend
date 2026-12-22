import ErpCustomersView from 'src/views/apps/erp-customers/ErpCustomersView'

const ErpCustomersPage = () => <ErpCustomersView />

// Soporte Técnico: habilitada con el permiso "Ver Equipos y Máquinas" (VIEW_EQUIPMENT)
ErpCustomersPage.acl = {
  action: 'read',
  subject: 'erp-customers'
}

export default ErpCustomersPage
