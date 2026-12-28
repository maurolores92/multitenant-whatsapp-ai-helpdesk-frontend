import WhatsAppChatView from 'src/views/apps/whatsapp-chat/WhatsAppChatView'

/** Chat Contadores: WhatsApp de Contadores (requiere el módulo y el permiso "Chats de Contadores"). */
const AccountingChatPage = () => <WhatsAppChatView area='ACCOUNTING' />

AccountingChatPage.contentHeightFixed = true
AccountingChatPage.fullBleedOnMobile = true

AccountingChatPage.acl = {
  action: 'read',
  subject: 'accounting-chat'
}

export default AccountingChatPage
