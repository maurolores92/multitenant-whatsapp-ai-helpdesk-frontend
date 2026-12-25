// ** Third Party Imports
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

// ** MUI Imports
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import Divider from '@mui/material/Divider'
import Typography from '@mui/material/Typography'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import { useTheme } from '@mui/material/styles'

// ** Shared
import ChangeBadge from '../shared/ChangeBadge'
import { AccountingPagesResponse, formatMonthKey, pickHighlightedMonth } from './printedPages'

interface Props {
  pages: NonNullable<AccountingPagesResponse['pages']>
}

const NUMBER = new Intl.NumberFormat('es-AR')

/**
 * Páginas impresas por los clientes contadores: contador del mes menos el del mes anterior.
 * El mes en curso es parcial (solo quienes ya mandaron el contador).
 */
const PrintedPagesCard = ({ pages }: Props) => {
  const theme = useTheme()
  const highlighted = pickHighlightedMonth(pages.months)
  const chart = pages.months.map(item => ({ ...item, label: formatMonthKey(item.month) }))

  return (
    <Card>
      <CardHeader title='Páginas impresas' subheader='Diferencia entre el contador de cada mes y el del mes anterior' />
      <CardContent>
        <Grid container spacing={6}>
          <Grid size={{ xs: 12, md: 8 }}>
            {highlighted && (
              <Box sx={{ mb: 4 }}>
                <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                  {highlighted.isCurrent ? 'Este mes, hasta ahora' : `En ${formatMonthKey(highlighted.month)}`}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                  <Typography variant='h4'>{NUMBER.format(highlighted.pages)} páginas</Typography>
                  {highlighted.change && <ChangeBadge change={highlighted.change} comparison='vs. el mes anterior' />}
                </Box>
                <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                  De {NUMBER.format(highlighted.clients)} clientes con contador en los dos meses
                  {highlighted.isCurrent ? ' · el mes todavía no cerró' : ''}
                  {pages.decreased > 0 ? ` · ${pages.decreased} con contador menor al anterior (no se suman)` : ''}
                </Typography>
              </Box>
            )}
            <ResponsiveContainer width='100%' height={240}>
              <BarChart data={chart} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray='3 3' stroke={theme.palette.divider} vertical={false} />
                <XAxis dataKey='label' tick={{ fontSize: 12, fill: theme.palette.text.secondary }} />
                <YAxis
                  tickFormatter={value => NUMBER.format(Number(value))}
                  tick={{ fontSize: 11, fill: theme.palette.text.secondary }}
                  width={56}
                />
                <Tooltip
                  formatter={value => [`${NUMBER.format(Number(value))} páginas`, 'Impresas']}
                  contentStyle={{
                    background: theme.palette.background.paper,
                    border: `1px solid ${theme.palette.divider}`
                  }}
                  cursor={{ fill: theme.palette.action.hover }}
                />
                <Bar dataKey='pages' fill={theme.palette.info.main} radius={[6, 6, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <Typography variant='subtitle1' sx={{ fontWeight: 500, mb: 3 }}>
              Los que más imprimieron
            </Typography>
            {pages.top.length === 0 ? (
              <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                Todavía no hay clientes con contador en los dos meses.
              </Typography>
            ) : (
              pages.top.map((client, index) => (
                <Box key={client.clientId}>
                  {index > 0 && <Divider sx={{ my: 2 }} />}
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography noWrap sx={{ fontWeight: 500 }}>
                        {client.name}
                      </Typography>
                      <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                        {client.previousPages === null
                          ? 'Sin dato del mes anterior'
                          : `Mes anterior: ${NUMBER.format(client.previousPages)}`}
                      </Typography>
                    </Box>
                    <Typography sx={{ fontWeight: 500, whiteSpace: 'nowrap' }}>
                      {NUMBER.format(client.pages)}
                    </Typography>
                  </Box>
                </Box>
              ))
            )}
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  )
}

export default PrintedPagesCard
