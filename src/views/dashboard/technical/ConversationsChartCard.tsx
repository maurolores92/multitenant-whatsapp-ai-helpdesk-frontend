// ** Next Imports
import dynamic from 'next/dynamic'

// ** MUI Imports
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import Typography from '@mui/material/Typography'
import CardContent from '@mui/material/CardContent'

// ** Types
import { ConversationSeriesPoint } from './types'

// El gráfico mide el contenedor en el navegador: no se renderiza en la exportación estática
const ConversationsChart = dynamic(() => import('./ConversationsChart'), { ssr: false })

/** Conversaciones de los últimos 30 días. */
const ConversationsChartCard = ({ series }: { series: ConversationSeriesPoint[] }) => {
  const total = series.reduce((sum, point) => sum + point.aiOnly + point.withHuman, 0)

  return (
    <Card sx={{ height: '100%' }}>
      <CardHeader title='Conversaciones de los últimos 30 días' subheader={`${total} conversaciones nuevas`} />
      <CardContent>
        {total === 0 ? (
          <Typography variant='body2' sx={{ color: 'text.secondary' }}>
            Todavía no hay conversaciones en este período.
          </Typography>
        ) : (
          <ConversationsChart series={series} />
        )}
      </CardContent>
    </Card>
  )
}

export default ConversationsChartCard
