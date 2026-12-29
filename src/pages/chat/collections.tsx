import WhatsAppChatView from 'src/views/apps/whatsapp-chat/WhatsAppChatView'

/** Chat Cobranzas: WhatsApp de Cobranzas (requiere el módulo y el permiso "Chats de Cobranzas"). */
const CollectionsChatPage = () => <WhatsAppChatView area='COLLECTIONS' />

CollectionsChatPage.contentHeightFixed = true
CollectionsChatPage.fullBleedOnMobile = true

CollectionsChatPage.acl = {
  action: 'read',
  subject: 'collections-chat'
}

export default CollectionsChatPage
