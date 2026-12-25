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
import { formatDateTime } from '../shared/dashboardFormatters'
import { DashboardAccountingClient, outreachLevelLabel } from './types'

interface Props {
  title: string
  subheader: string
  clients: DashboardAccountingClient[]
  variant: 'to-call' | 'received'
  emptyText: string
}

const describeClient = (client: DashboardAccountingClient, variant: Props['variant']) =>
  variant === 'to-call'
    ? `${client.unansweredCount} mensajes sin respuesta · último ${formatDateTime(client.lastAiMessageAt)}`
    : `Mandó el contador ${formatDateTime(client.counterReceivedAt)}${
        client.repliedAtLevel !== null && client.repliedAtLevel !== undefined
          ? ` · ${outreachLevelLabel(client.repliedAtLevel)}`
          : ''
      }`

/** Lista breve de clientes contadores: a quién llamar o quién mandó el contador hoy. */
const AccountingClientListCard = ({ title, subheader, clients, variant, emptyText }: Props) => (
  <Card sx={{ height: '100%' }}>
    <CardHeader
      title={title}
      subheader={subheader}
      action={
        <Button
          component={Link}
          href='/accounting-clients'
          size='small'
          variant='tonal'
          endIcon={<Icon icon='tabler:arrow-right' />}
        >
          Ver clientes
        </Button>
      }
    />
    <CardContent>
      {clients.length === 0 ? (
        <Typography variant='body2' sx={{ color: 'text.secondary' }}>
          {emptyText}
        </Typography>
      ) : (
        clients.map((client, index) => (
          <Box key={client.id}>
            {index > 0 && <Divider sx={{ my: 2 }} />}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
              <Typography variant='body2' sx={{ fontWeight: 600 }}>
                {client.name}
              </Typography>
              <Typography
                component='a'
                href={`tel:${client.phone}`}
                variant='body2'
                sx={{ color: 'primary.main', textDecoration: 'none', whiteSpace: 'nowrap' }}
              >
                {client.phone}
              </Typography>
            </Box>
            <Typography variant='caption' sx={{ color: 'text.secondary' }}>
              {describeClient(client, variant)}
            </Typography>
          </Box>
        ))
      )}
    </CardContent>
  </Card>
)

export default AccountingClientListCard
