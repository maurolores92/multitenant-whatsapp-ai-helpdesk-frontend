// ** Type import
import { VerticalNavItemsType } from 'src/@core/layouts/types'

const navigation = (): VerticalNavItemsType => {
  return [
    {
      title: 'Dashboards',
      icon: 'tabler:smart-home',
      children: [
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
        }
      ]
    },
    {
      title: 'Chats de IA',
      icon: 'tabler:brand-whatsapp',
      path: '/chat',
      action: 'read',
      subject: 'chat'
    },
    {
      sectionTitle: 'Servicio Técnico',
      action: 'read',
      subject: 'tickets'
    },
    {
      title: 'Tickets',
      icon: 'tabler:ticket',
      path: '/tickets',
      action: 'read',
      subject: 'tickets'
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
