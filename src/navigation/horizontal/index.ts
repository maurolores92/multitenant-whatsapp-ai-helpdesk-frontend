// ** Type import
import { HorizontalNavItemsType } from 'src/@core/layouts/types'

const navigation = (): HorizontalNavItemsType => {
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
        },
        {
          title: 'Cobranzas',
          icon: 'tabler:cash',
          path: '/dashboard/collections',
          action: 'read',
          subject: 'collections-dashboard'
        }
      ]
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
      title: 'Chat Cobranzas',
      icon: 'tabler:message-2-dollar',
      path: '/chat/collections',
      action: 'read',
      subject: 'collections-chat'
    },
    {
      title: 'Tickets',
      icon: 'tabler:ticket',
      children: [
        {
          title: 'Soporte Técnico',
          icon: 'tabler:headset',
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
          title: 'Agenda de cobros',
          icon: 'tabler:calendar-dollar',
          path: '/collection-visits',
          action: 'read',
          subject: 'collection-visits'
        }
      ]
    },
    {
      title: 'Clientes',
      icon: 'tabler:address-book',
      children: [
        {
          title: 'Clientes y Equipos',
          icon: 'tabler:building-store',
          path: '/erp-customers',
          action: 'read',
          subject: 'erp-customers'
        },
        {
          title: 'Clientes Contadores',
          icon: 'tabler:address-book',
          path: '/accounting-clients',
          action: 'read',
          subject: 'accounting-clients'
        },
        {
          title: 'Clientes con deuda',
          icon: 'tabler:receipt-2',
          path: '/collections-debtors',
          action: 'read',
          subject: 'collections-debtors'
        }
      ]
    },
    {
      title: 'Configuración',
      icon: 'tabler:settings',
      children: [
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
  ]
}

export default navigation
