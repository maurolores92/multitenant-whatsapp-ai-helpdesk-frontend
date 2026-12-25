// ** MUI Imports
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import Typography from '@mui/material/Typography'
import CardContent from '@mui/material/CardContent'
import LinearProgress from '@mui/material/LinearProgress'

// ** Types & Meta
import { TICKET_REASON_META, TicketReason } from 'src/views/apps/tickets/types'

interface Props {
  byReason: { reason: TicketReason; count: number }[]

  /** "Este mes", "Mes anterior"... */
  periodLabel: string
}

/** Motivos de los tickets creados en el período: qué se rompe más. */
const TicketsByReasonCard = ({ byReason, periodLabel }: Props) => {
  const total = byReason.reduce((sum, row) => sum + row.count, 0)

  return (
    <Card sx={{ height: '100%' }}>
      <CardHeader title='Motivos de los tickets' subheader={`${total} tickets creados · ${periodLabel}`} />
      <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {total === 0 ? (
          <Typography variant='body2' sx={{ color: 'text.secondary' }}>
            No hay tickets creados en este período.
          </Typography>
        ) : (
          byReason.map(row => {
            const meta = TICKET_REASON_META[row.reason]
            const share = Math.round((row.count / total) * 100)

            return (
              <Box key={row.reason}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant='body2'>{meta?.label ?? row.reason}</Typography>
                  <Typography variant='body2' sx={{ fontWeight: 600 }}>
                    {row.count} ({share}%)
                  </Typography>
                </Box>
                <LinearProgress
                  variant='determinate'
                  value={share}
                  color={meta?.color ?? 'secondary'}
                  aria-label={`${meta?.label ?? row.reason}: ${share}%`}
                  sx={{ height: 8, borderRadius: 4 }}
                />
              </Box>
            )
          })
        )}
      </CardContent>
    </Card>
  )
}

export default TicketsByReasonCard
