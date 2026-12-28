// ** Type import
import { VerticalNavItemsType } from 'src/@core/layouts/types'

const navigation = (): VerticalNavItemsType => {
  return [
    {
      sectionTitle: 'Dashboards',
      action: 'read',
      subject: 'dashboards-menu'
    },
    {
      title: 'Soporte Técnico',
      icon: 'tabler:headset',
      path: '/dashboard/technical-service',
      action: 'read',
      subject: 'technical-dashboard'
    },
    {
      title: 'Contadores',
      icon: 'tabler:calculator',
      path: '/dashboard/accounting',
      action: 'read',
      subject: 'accounting-dashboard'
    },
    {
      sectionTitle: 'Chats',
      action: 'read',
      subject: 'chats-menu'
    },
    {
      title: 'Chat Técnica',
      icon: 'tabler:brand-whatsapp',
      path: '/chat/technical',
      action: 'read',
      subject: 'technical-chat'
    },
    {
      title: 'Chat Contadores',
      icon: 'tabler:message-dollar',
      path: '/chat/accounting',
      action: 'read',
      subject: 'accounting-chat'
    },
    {
      sectionTitle: 'Tickets',
      action: 'read',
      subject: 'tickets-menu'
    },
    {
      title: 'Soporte Técnico',
      icon: 'tabler:ticket',
      path: '/tickets',
      action: 'read',
      subject: 'tickets'
    },
    {
      title: 'Insumos',
      icon: 'tabler:package',
      path: '/supplies-tickets',
      action: 'read',
      subject: 'supplies-tickets'
    },
    {
      title: 'Clientes y Equipos',
      icon: 'tabler:building-store',
      path: '/erp-customers',
      action: 'read',
      subject: 'erp-customers'
    },
    {
      sectionTitle: 'Contadores',
      action: 'read',
      subject: 'accounting-clients'
    },
    {
      title: 'Clientes Contadores',
      icon: 'tabler:address-book',
      path: '/accounting-clients',
      action: 'read',
      subject: 'accounting-clients'
    },
    {
      sectionTitle: 'Configuración',
      action: 'read',
      subject: 'companies'
    },
    {
      title: 'Módulos',
      icon: 'tabler:apps',
      path: '/companies',
      action: 'read',
      subject: 'companies'
    },
    {
      title: 'Usuarios y Permisos',
      icon: 'tabler:users',
      path: '/users',
      action: 'manage',
      subject: 'users'
    }
  ]
}

export default navigation
