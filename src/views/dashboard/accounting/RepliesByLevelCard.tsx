// ** MUI Imports
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import Typography from '@mui/material/Typography'
import CardContent from '@mui/material/CardContent'
import LinearProgress from '@mui/material/LinearProgress'

// ** Helpers
import { outreachLevelLabel } from './types'

interface Props {
  repliesByLevel: { level: number | null; count: number }[]
  importedCount: number
}

/** Con qué mensaje respondió cada cliente este mes: muestra cuántas insistencias valen la pena. */
const RepliesByLevelCard = ({ repliesByLevel, importedCount }: Props) => {
  const total = repliesByLevel.reduce((sum, row) => sum + row.count, 0)

  return (
    <Card sx={{ height: '100%' }}>
      <CardHeader title='¿Con qué mensaje respondieron?' subheader={`${total} respuestas por WhatsApp este mes`} />
      <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {total === 0 ? (
          <Typography variant='body2' sx={{ color: 'text.secondary' }}>
            Todavía no hay respuestas por WhatsApp este mes.
          </Typography>
        ) : (
          repliesByLevel.map(row => {
            const label = outreachLevelLabel(row.level)
            const share = Math.round((row.count / total) * 100)

            return (
              <Box key={String(row.level)}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant='body2'>{label}</Typography>
                  <Typography variant='body2' sx={{ fontWeight: 600 }}>
                    {row.count} ({share}%)
                  </Typography>
                </Box>
                <LinearProgress
                  variant='determinate'
                  value={share}
                  color={row.level === null ? 'secondary' : 'success'}
                  aria-label={`${label}: ${share}%`}
                  sx={{ height: 8, borderRadius: 4 }}
                />
              </Box>
            )
          })
        )}
        {importedCount > 0 && (
          <Typography variant='caption' sx={{ color: 'text.secondary' }}>
            No incluye {importedCount} respuestas importadas del Excel: el Excel no indica con qué mensaje respondieron.
          </Typography>
        )}
      </CardContent>
    </Card>
  )
}

export default RepliesByLevelCard
