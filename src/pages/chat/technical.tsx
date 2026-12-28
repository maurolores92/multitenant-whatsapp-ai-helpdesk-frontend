import WhatsAppChatView from 'src/views/apps/whatsapp-chat/WhatsAppChatView'

/** Chat Técnica: WhatsApp de Soporte Técnico (requiere el módulo y el permiso "Chats de IA"). */
const TechnicalChatPage = () => <WhatsAppChatView area='TECHNICAL_SERVICE' />

TechnicalChatPage.contentHeightFixed = true
TechnicalChatPage.fullBleedOnMobile = true

TechnicalChatPage.acl = {
  action: 'read',
  subject: 'technical-chat'
}

export default TechnicalChatPage
