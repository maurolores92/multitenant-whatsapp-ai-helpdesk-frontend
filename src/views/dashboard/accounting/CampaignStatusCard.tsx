// ** MUI Imports
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import Alert from '@mui/material/Alert'
import CardHeader from '@mui/material/CardHeader'
import Typography from '@mui/material/Typography'
import CardContent from '@mui/material/CardContent'

// ** Custom Components & Helpers
import CustomChip from 'src/@core/components/mui/chip'
import { formatDateTime } from '../shared/dashboardFormatters'
import { CAMPAIGN_PHASE_META, CampaignStatus } from './types'

const Row = ({ label, value }: { label: string; value: string }) => (
  <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
    <Typography variant='body2' sx={{ color: 'text.secondary' }}>
      {label}
    </Typography>
    <Typography variant='body2' sx={{ fontWeight: 600, textAlign: 'right' }}>
      {value}
    </Typography>
  </Box>
)

/** Estado de la campaña mensual: fase, días, horarios, próximo envío y resultado del último. */
const CampaignStatusCard = ({ status }: { status: CampaignStatus }) => {
  const meta = CAMPAIGN_PHASE_META[status.phase]
  const isConfigured = status.phase !== 'NOT_CONFIGURED'

  return (
    <Card sx={{ height: '100%' }}>
      <CardHeader
        title='Campaña del mes'
        subheader='Se configura en Módulos › Contadores › Envíos programados'
        action={<CustomChip rounded skin='light' color={meta.color} label={meta.label} />}
      />
      <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
        {!isConfigured ? (
          <Alert severity='info'>Todavía no se configuraron los envíos programados.</Alert>
        ) : (
          <>
            <Row
              label='Días de envío'
              value={`Del ${status.firstSendDay} al ${status.lastDay} de cada mes (${status.sendDays} ${
                status.sendDays === 1 ? 'día hábil' : 'días hábiles'
              }, lun–vie)`}
            />
            <Row label='Horarios' value={(status.sendTimes ?? []).join(' y ') || '—'} />
            <Row label='Próximo envío' value={status.nextSendAt ? formatDateTime(status.nextSendAt) : '—'} />
            <Row label='Último envío' value={status.lastRunAt ? formatDateTime(status.lastRunAt) : 'Sin envíos todavía'} />
            {status.lastRunSummary && (
              <Alert severity={status.hasError ? 'error' : 'success'}>{status.lastRunSummary}</Alert>
            )}
            {status.phase === 'DISABLED' && (
              <Alert severity='warning'>Los envíos automáticos están desactivados: no se escribe a ningún cliente.</Alert>
            )}
          </>
        )}
      </CardContent>
    </Card>
  )
}

export default CampaignStatusCard
