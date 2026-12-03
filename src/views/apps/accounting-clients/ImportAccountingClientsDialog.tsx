// ** MUI Imports
import Box from '@mui/material/Box'
import List from '@mui/material/List'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import ListItem from '@mui/material/ListItem'
import Typography from '@mui/material/Typography'
import DialogTitle from '@mui/material/DialogTitle'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'

// ** Custom Components
import Icon from 'src/@core/components/icon'

// ** Hooks
import { MAX_IMPORT_FILE_MB, useAccountingClientsImport } from './useAccountingClientsImport'

const EXPECTED_COLUMNS = 'Telefono, Nombre, Respondio, Fecha_Respuesta, Ultimo_Envio, Envios_Count'

interface Props {
  open: boolean
  onClose: () => void
  onImported: () => void
}

/** Importación del listado de Clientes Contadores desde Excel, con el resultado fila por fila. */
const ImportAccountingClientsDialog = ({ open, onClose, onImported }: Props) => {
  const { file, selectFile, isImporting, result, importFile, reset } = useAccountingClientsImport(onImported)

  const handleClose = () => {
    if (isImporting) return
    reset()
    onClose()
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth='sm' fullWidth>
      <DialogTitle>Importar clientes desde Excel</DialogTitle>
      <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <Alert severity='info'>
          Columnas esperadas en la primera fila: <strong>{EXPECTED_COLUMNS}</strong>. Si un teléfono ya existe, solo se
          actualiza el nombre: el seguimiento de envíos y respuestas se conserva.
        </Alert>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
          <Button component='label' variant='outlined' startIcon={<Icon icon='tabler:file-spreadsheet' />}>
            Elegir archivo .xlsx
            <input
              hidden
              type='file'
              accept='.xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
              onChange={e => {
                selectFile(e.target.files?.[0] ?? null)
                e.target.value = ''
              }}
            />
          </Button>
          <Typography variant='body2' sx={{ color: file ? 'text.primary' : 'text.secondary' }}>
            {file ? file.name : `Ningún archivo seleccionado (máx. ${MAX_IMPORT_FILE_MB} MB)`}
          </Typography>
        </Box>

        {result && (
          <Alert severity={result.errors.length ? 'warning' : 'success'}>
            {result.totalRows} filas leídas: {result.created} clientes nuevos, {result.updated} actualizados
            {result.errors.length ? `, ${result.errors.length} con errores (no se importaron).` : '.'}
          </Alert>
        )}

        {result && result.errors.length > 0 && (
          <List dense sx={{ maxHeight: 220, overflow: 'auto', border: theme => `1px solid ${theme.palette.divider}`, borderRadius: 1 }}>
            {result.errors.map(error => (
              <ListItem key={`${error.row}-${error.message}`}>
                <Typography variant='body2'>
                  <strong>Fila {error.row}:</strong> {error.message}
                </Typography>
              </ListItem>
            ))}
          </List>
        )}
      </DialogContent>
      <DialogActions>
        <Button color='secondary' disabled={isImporting} onClick={handleClose}>
          {result ? 'Cerrar' : 'Cancelar'}
        </Button>
        {!result && (
          <Button variant='contained' disabled={!file || isImporting} onClick={importFile}>
            {isImporting ? 'Importando...' : 'Importar'}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  )
}

export default ImportAccountingClientsDialog
