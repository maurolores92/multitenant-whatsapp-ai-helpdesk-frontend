// ** MUI Imports
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import Table from '@mui/material/Table'
import TableRow from '@mui/material/TableRow'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableHead from '@mui/material/TableHead'
import Typography from '@mui/material/Typography'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import LinearProgress from '@mui/material/LinearProgress'

// ** Helpers & Types
import { percentage } from '../shared/dashboardFormatters'
import { AccountingReportResponse, CounterSource, SOURCE_META } from './types'

type Report = NonNullable<AccountingReportResponse['report']>

const NUMBER = new Intl.NumberFormat('es-AR')
const SOURCES: CounterSource[] = ['WHATSAPP', 'AI_PHOTO', 'OPERATOR']

/** Por qué vía llegó el contador de cada cliente. */
export const CounterSourcesCard = ({ report }: { report: Report }) => (
  <Card sx={{ height: '100%' }}>
    <CardHeader title='¿Cómo llegaron los contadores?' subheader={`${NUMBER.format(report.received)} clientes`} />
    <CardContent>
      {SOURCES.map(source => {
        const count = report.bySource[source]
        const share = percentage(count, report.received) ?? 0

        return (
          <Box key={source} sx={{ mb: 4 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant='body2'>{SOURCE_META[source].label}</Typography>
              <Typography variant='body2' sx={{ fontWeight: 500 }}>
                {NUMBER.format(count)} · {share}%
              </Typography>
            </Box>
            <LinearProgress
              variant='determinate'
              value={share}
              color={SOURCE_META[source].color}
              sx={{ height: 8, borderRadius: 4 }}
            />
          </Box>
        )
      })}
    </CardContent>
  </Card>
)

/** Los clientes que más imprimieron en el mes. */
export const TopPrintersCard = ({ report }: { report: Report }) => (
  <Card sx={{ height: '100%' }}>
    <CardHeader title='Los que más imprimieron' subheader='Páginas del mes y del mes anterior' />
    {report.pages.top.length === 0 ? (
      <CardContent>
        <Typography variant='body2' sx={{ color: 'text.secondary' }}>
          No hay clientes con contador en los dos meses.
        </Typography>
      </CardContent>
    ) : (
      <Table size='small'>
        <TableHead>
          <TableRow>
            <TableCell>Cliente</TableCell>
            <TableCell align='right'>Páginas</TableCell>
            <TableCell align='right'>Mes anterior</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {report.pages.top.map(client => (
            <TableRow key={client.clientId}>
              <TableCell>{client.name}</TableCell>
              <TableCell align='right'>{NUMBER.format(client.pages)}</TableCell>
              <TableCell align='right'>
                {client.previousPages === null ? '—' : NUMBER.format(client.previousPages)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    )}
  </Card>
)

/** Clientes activos que no mandaron el contador del mes (la lista puede ocupar varias páginas). */
export const MissingClientsCard = ({ report }: { report: Report }) => (
  <Card className='report-breakable'>
    <CardHeader
      title='Clientes sin contador'
      subheader={
        report.missingCount === 0
          ? 'Todos los clientes activos mandaron su contador'
          : `${NUMBER.format(report.missingCount)} clientes activos no lo mandaron${
              report.missingCount > report.missing.length ? ` (se listan los primeros ${report.missing.length})` : ''
            }`
      }
    />
    {report.missing.length > 0 && (
      <Table size='small'>
        <TableHead>
          <TableRow>
            <TableCell>Cliente</TableCell>
            <TableCell>Teléfono</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {report.missing.map(client => (
            <TableRow key={client.id} sx={{ breakInside: 'avoid' }}>
              <TableCell>{client.name}</TableCell>
              <TableCell>{client.phone}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    )}
  </Card>
)
