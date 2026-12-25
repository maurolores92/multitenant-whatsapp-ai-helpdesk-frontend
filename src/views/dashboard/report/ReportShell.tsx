// ** React Imports
import { ReactNode } from 'react'

// ** Next Import
import Link from 'next/link'

// ** MUI Imports
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'
import GlobalStyles from '@mui/material/GlobalStyles'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomTextField from 'src/@core/components/mui/text-field'

// ** Hooks & Helpers
import { useAuth } from 'src/hooks/useAuth'
import { formatDateTime } from '../shared/dashboardFormatters'
import { monthLabel, reportMonthOptions, shiftMonth } from './reportMonth'

interface Props {
  moduleName: string
  month: string
  onMonthChange: (month: string) => void
  backHref: string

  /** Se puede descargar cuando cargaron los datos */
  isReady: boolean
  isPartial: boolean
  children: ReactNode
}

/** Estilos de impresión: A4, sin sombras, sin la barra de acciones y sin cortar tarjetas al medio. */
const printStyles = (
  <GlobalStyles
    styles={{
      '@page': { size: 'A4', margin: '12mm' },
      '@media print': {
        body: { background: '#fff !important' },
        '*': { WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' },
        '.report-no-print, .report-content .MuiButton-root': { display: 'none !important' },
        '.report-content .MuiCard-root': {
          boxShadow: 'none !important',
          border: '1px solid #dcdcdc',
          breakInside: 'avoid'
        },
        '.report-content .report-breakable': { breakInside: 'auto' }
      }
    }}
  />
)

/**
 * Informe mensual imprimible de un módulo: barra para elegir el mes y descargar (no se imprime),
 * encabezado con la empresa y el mes, y el contenido. "Descargar PDF" abre la impresión del navegador.
 */
const ReportShell = ({ moduleName, month, onMonthChange, backHref, isReady, isPartial, children }: Props) => {
  const tenant = useAuth().user?.tenant

  return (
    <Box sx={{ maxWidth: 1040, mx: 'auto', p: { xs: 4, md: 8 }, '@media print': { p: 0, maxWidth: 'none' } }}>
      {printStyles}
      <Box className='report-no-print' sx={{ display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap', mb: 6 }}>
        <Button
          component={Link}
          href={backHref}
          variant='tonal'
          color='secondary'
          startIcon={<Icon icon='tabler:arrow-left' />}
        >
          Volver al dashboard
        </Button>
        <CustomTextField
          select
          size='small'
          label='Mes'
          value={month}
          onChange={event => onMonthChange(event.target.value)}
          sx={{ minWidth: 220 }}
        >
          {reportMonthOptions().map(option => (
            <MenuItem key={option.key} value={option.key}>
              {option.label}
            </MenuItem>
          ))}
        </CustomTextField>
        <Box sx={{ flexGrow: 1 }} />
        <Button
          variant='contained'
          startIcon={<Icon icon='tabler:file-type-pdf' />}
          disabled={!isReady}
          onClick={() => window.print()}
        >
          Descargar PDF
        </Button>
      </Box>
      <Typography className='report-no-print' variant='body2' sx={{ color: 'text.secondary', mb: 6 }}>
        Se abre la ventana de impresión: elegí &quot;Guardar como PDF&quot; como destino.
      </Typography>

      <Box className='report-content'>
        <Box
          sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 4, flexWrap: 'wrap' }}
        >
          <Box>
            <Typography variant='overline' sx={{ color: 'text.secondary' }}>
              Informe mensual · {moduleName}
            </Typography>
            <Typography variant='h3'>{monthLabel(month)}</Typography>
            {tenant?.name && <Typography sx={{ color: 'text.secondary' }}>{tenant.name}</Typography>}
          </Box>
          <Box sx={{ textAlign: 'right' }}>
            <Typography variant='body2' sx={{ color: 'text.secondary' }}>
              Generado el {formatDateTime(new Date().toISOString())}
            </Typography>
            <Typography variant='body2' sx={{ color: 'text.secondary' }}>
              Comparado con {monthLabel(shiftMonth(month, -1))}
            </Typography>
          </Box>
        </Box>
        {isPartial && (
          <Typography variant='body2' sx={{ mt: 2, color: 'warning.main' }}>
            El mes todavía no terminó: los datos son parciales y se comparan con los mismos días del mes anterior.
          </Typography>
        )}
        <Divider sx={{ my: 6 }} />
        {children}
      </Box>
    </Box>
  )
}

export default ReportShell
