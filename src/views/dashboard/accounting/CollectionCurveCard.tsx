// ** Third Party Imports
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

// ** MUI Imports
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import { useTheme } from '@mui/material/styles'

// ** Types
import { CollectionCurvePoint } from './types'

interface Props {
  curve: CollectionCurvePoint[]
  activeClients: number
}

/** Ritmo de recolección: clientes con contador acumulados por día, este mes contra el anterior. */
const CollectionCurveCard = ({ curve, activeClients }: Props) => {
  const theme = useTheme()

  return (
    <Card sx={{ height: '100%' }}>
      <CardHeader
        title='Ritmo de recolección'
        subheader={`Clientes con contador por día del mes (de ${activeClients} activos)`}
      />
      <CardContent>
        <ResponsiveContainer width='100%' height={280}>
          <LineChart data={curve} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray='3 3' stroke={theme.palette.divider} vertical={false} />
            <XAxis dataKey='day' tick={{ fontSize: 11, fill: theme.palette.text.secondary }} interval='preserveStartEnd' />
            <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: theme.palette.text.secondary }} />
            <Tooltip
              labelFormatter={day => `Día ${day}`}
              contentStyle={{ background: theme.palette.background.paper, border: `1px solid ${theme.palette.divider}` }}
            />
            <Legend wrapperStyle={{ fontSize: 13 }} />
            <Line
              type='monotone'
              dataKey='previous'
              name='Mes anterior'
              stroke={theme.palette.text.disabled}
              strokeDasharray='5 5'
              dot={false}
              connectNulls={false}
            />
            <Line
              type='monotone'
              dataKey='current'
              name='Este mes'
              stroke={theme.palette.primary.main}
              strokeWidth={3}
              dot={false}
              connectNulls={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

export default CollectionCurveCard
