// ** Third Party Imports
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

// ** MUI Imports
import { useTheme } from '@mui/material/styles'

// ** Helpers & Types
import { formatDayKey } from '../shared/dashboardFormatters'
import { ConversationSeriesPoint } from './types'

/** Barras apiladas por día: conversaciones resueltas solo por la IA vs con intervención humana. */
const ConversationsChart = ({ series }: { series: ConversationSeriesPoint[] }) => {
  const theme = useTheme()
  const data = series.map(point => ({ ...point, label: formatDayKey(point.day) }))

  return (
    <ResponsiveContainer width='100%' height={280}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray='3 3' stroke={theme.palette.divider} vertical={false} />
        <XAxis dataKey='label' tick={{ fontSize: 11, fill: theme.palette.text.secondary }} interval='preserveStartEnd' />
        <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: theme.palette.text.secondary }} />
        <Tooltip
          contentStyle={{ background: theme.palette.background.paper, border: `1px solid ${theme.palette.divider}` }}
        />
        <Legend wrapperStyle={{ fontSize: 13 }} />
        <Bar dataKey='aiOnly' name='Solo IA' stackId='chats' fill={theme.palette.info.main} />
        <Bar dataKey='withHuman' name='Con una persona' stackId='chats' fill={theme.palette.warning.main} />
      </BarChart>
    </ResponsiveContainer>
  )
}

export default ConversationsChart
