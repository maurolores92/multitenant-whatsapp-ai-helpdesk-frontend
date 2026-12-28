// ** Next Imports
import Link from 'next/link'

// ** MUI Imports
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import CardHeader from '@mui/material/CardHeader'
import Typography from '@mui/material/Typography'
import CardContent from '@mui/material/CardContent'

// ** Custom Components & Helpers
import Icon from 'src/@core/components/icon'
import { formatElapsed } from '../shared/dashboardFormatters'
import { WaitingChat } from './types'

/** Chats derivados por la IA que esperan a una persona, del que más espera al más reciente. */
const WaitingChatsCard = ({ chats }: { chats: WaitingChat[] }) => (
  <Card sx={{ height: '100%' }}>
    <CardHeader
      title='Esperando a una persona'
      subheader='La IA los derivó: el más antiguo primero'
      action={
        <Button component={Link} href='/chat/technical' size='small' variant='tonal' endIcon={<Icon icon='tabler:arrow-right' />}>
          Ir al chat
        </Button>
      }
    />
    <CardContent>
      {chats.length === 0 ? (
        <Typography variant='body2' sx={{ color: 'text.secondary' }}>
          No hay chats esperando a una persona.
        </Typography>
      ) : (
        chats.map((chat, index) => (
          <Box key={chat.id}>
            {index > 0 && <Divider sx={{ my: 2 }} />}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
              <Typography variant='body2' sx={{ fontWeight: 600 }}>
                {chat.customer.name || chat.customer.phone}
              </Typography>
              <Typography variant='caption' sx={{ color: 'warning.main', whiteSpace: 'nowrap' }}>
                {formatElapsed(chat.updatedAt)}
              </Typography>
            </Box>
            {chat.aiDiagnostic && (
              <Typography
                variant='caption'
                sx={{
                  color: 'text.secondary',
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden'
                }}
              >
                {chat.aiDiagnostic}
              </Typography>
            )}
          </Box>
        ))
      )}
    </CardContent>
  </Card>
)

export default WaitingChatsCard
