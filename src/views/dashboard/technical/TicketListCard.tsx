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

// ** Custom Components, Helpers & Meta
import Icon from 'src/@core/components/icon'
import CustomChip from 'src/@core/components/mui/chip'
import { TICKET_STATUS_META } from 'src/views/apps/tickets/types'
import { formatDateTime } from '../shared/dashboardFormatters'
import { DashboardTicket, PRIORITY_META } from './types'

interface Props {
  title: string
  subheader: string
  tickets: DashboardTicket[]
  emptyText: string
}

/** Lista breve de tickets reales con estado y prioridad. */
const TicketListCard = ({ title, subheader, tickets, emptyText }: Props) => (
  <Card sx={{ height: '100%' }}>
    <CardHeader
      title={title}
      subheader={subheader}
      action={
        <Button component={Link} href='/tickets' size='small' variant='tonal' endIcon={<Icon icon='tabler:arrow-right' />}>
          Ver todos
        </Button>
      }
    />
    <CardContent>
      {tickets.length === 0 ? (
        <Typography variant='body2' sx={{ color: 'text.secondary' }}>
          {emptyText}
        </Typography>
      ) : (
        tickets.map((ticket, index) => (
          <Box key={ticket.id}>
            {index > 0 && <Divider sx={{ my: 2 }} />}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 2 }}>
              <Box sx={{ minWidth: 0 }}>
                <Typography variant='body2' sx={{ fontWeight: 600 }} noWrap>
                  {ticket.title}
                </Typography>
                <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                  {ticket.customer?.name || 'Cliente WhatsApp'}
                  {ticket.serviceOrderNumber ? ` · OS ${ticket.serviceOrderNumber}` : ''} · {formatDateTime(ticket.createdAt)}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', gap: 1, flexShrink: 0 }}>
                <CustomChip
                  rounded
                  skin='light'
                  size='small'
                  color={PRIORITY_META[ticket.priority].color}
                  label={PRIORITY_META[ticket.priority].label}
                />
                <CustomChip
                  rounded
                  skin='light'
                  size='small'
                  color={TICKET_STATUS_META[ticket.status].color}
                  label={TICKET_STATUS_META[ticket.status].label}
                />
              </Box>
            </Box>
          </Box>
        ))
      )}
    </CardContent>
  </Card>
)

export default TicketListCard
