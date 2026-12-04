import VipContactsView from 'src/views/apps/vip-contacts/VipContactsView'

const VipContactsPage = () => <VipContactsView />

// Acción de Soporte Técnico en Configuración > Módulos: misma ACL que esa pantalla (solo superadministrador)
VipContactsPage.acl = {
  action: 'manage',
  subject: 'companies'
}

export default VipContactsPage
