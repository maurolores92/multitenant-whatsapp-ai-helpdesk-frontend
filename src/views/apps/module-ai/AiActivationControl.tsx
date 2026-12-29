// ** React Imports
import { useState } from 'react'

// ** MUI Imports
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Tooltip from '@mui/material/Tooltip'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomChip from 'src/@core/components/mui/chip'

// ** Hooks & Types
import { useModuleAiStatus } from './useModuleAiStatus'
import { AgentArea } from 'src/views/apps/companies/types'
import { isAiLocked } from 'src/views/apps/companies/moduleMeta'

interface Props {
  tenantId: string
  area: AgentArea
  moduleLabel: string
}

/**
 * Botón para habilitar o pausar las respuestas automáticas de la IA del módulo (con confirmación).
 */
const AiActivationControl = ({ tenantId, area, moduleLabel }: Props) => {
  const { aiEnabled, isSaving, changeStatus } = useModuleAiStatus(tenantId, area)
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)

  if (aiEnabled === null) return null

  // Se entrena, pero no contesta hasta definir sus reglas (el backend también rechaza activarla)
  if (isAiLocked(area)) {
    return (
      <Tooltip title='Se activa cuando estén definidas las reglas de cobro. Mientras tanto, los chats los atiende una persona.'>
        <span>
          <CustomChip
            rounded
            skin='light'
            size='small'
            color='secondary'
            label='IA en preparación: no responde chats'
            icon={<Icon icon='tabler:lock' fontSize='1rem' />}
          />
        </span>
      </Tooltip>
    )
  }

  const nextEnabled = !aiEnabled

  const handleConfirm = async () => {
    const ok = await changeStatus(nextEnabled)
    if (ok) setIsConfirmOpen(false)
  }

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
      <CustomChip
        rounded
        skin='light'
        size='small'
        color={aiEnabled ? 'success' : 'secondary'}
        label={aiEnabled ? 'IA respondiendo chats' : 'IA desactivada'}
        icon={<Icon icon={aiEnabled ? 'tabler:robot' : 'tabler:robot-off'} fontSize='1rem' />}
      />
      <Button
        size='small'
        variant={aiEnabled ? 'outlined' : 'contained'}
        color={aiEnabled ? 'error' : 'success'}
        startIcon={<Icon icon={aiEnabled ? 'tabler:player-pause' : 'tabler:player-play'} />}
        onClick={() => setIsConfirmOpen(true)}
      >
        {aiEnabled ? 'Desactivar IA' : 'Activar IA'}
      </Button>

      <Dialog open={isConfirmOpen} onClose={() => !isSaving && setIsConfirmOpen(false)} maxWidth='xs' fullWidth>
        <DialogTitle>{nextEnabled ? 'Activar IA' : 'Desactivar IA'} — {moduleLabel}</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {nextEnabled
              ? `La IA empezará a responder automáticamente los chats de WhatsApp de ${moduleLabel} con el entrenamiento actual.`
              : `La IA dejará de responder los chats de ${moduleLabel}. Los mensajes nuevos quedarán en espera para que los atienda un operador. El entrenamiento no se borra.`}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button color='secondary' disabled={isSaving} onClick={() => setIsConfirmOpen(false)}>
            Cancelar
          </Button>
          <Button
            variant='contained'
            color={nextEnabled ? 'success' : 'error'}
            disabled={isSaving}
            onClick={handleConfirm}
          >
            {isSaving ? 'Guardando...' : nextEnabled ? 'Activar' : 'Desactivar'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default AiActivationControl
