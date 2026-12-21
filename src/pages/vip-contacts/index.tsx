import VipContactsView from 'src/views/apps/vip-contacts/VipContactsView'

const VipContactsPage = () => <VipContactsView />

// Acción de Soporte Técnico en Configuración > Módulos: habilitada con el permiso Clientes VIP
VipContactsPage.acl = {
  action: 'manage',
  subject: 'vip-contacts'
}

export default VipContactsPage
