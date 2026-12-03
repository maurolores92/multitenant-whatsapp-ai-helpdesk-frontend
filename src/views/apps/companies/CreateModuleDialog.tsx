// ** React Imports
import { useState, FormEvent } from 'react'

// ** MUI Imports
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'

// ** Custom Components
import CustomTextField from 'src/@core/components/mui/text-field'

// ** Config & Types
import { ASSIGNABLE_AREAS } from 'src/configs/userAccess'
import { AgentArea } from './types'
import { CreateModuleInput } from './useModules'

interface Props {
  open: boolean
  onClose: () => void
  onCreate: (input: CreateModuleInput) => Promise<boolean>
}

const EMPTY_FORM: CreateModuleInput = { name: '', area: 'ACCOUNTING', whatsappPhone: '' }

/** Alta de un módulo nuevo: crea su línea de WhatsApp vacía, lista para configurar y entrenar. */
const CreateModuleDialog = ({ open, onClose, onCreate }: Props) => {
  const [form, setForm] = useState<CreateModuleInput>(EMPTY_FORM)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!form.name.trim()) return
    setIsSubmitting(true)
    const created = await onCreate({ ...form, name: form.name.trim() })
    setIsSubmitting(false)
    if (created) {
      setForm(EMPTY_FORM)
      onClose()
    }
  }

  return (
    <Dialog open={open} onClose={() => !isSubmitting && onClose()} maxWidth='xs' fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>Nuevo Módulo</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 3, pt: '8px !important' }}>
          <Typography variant='body2' sx={{ color: 'text.secondary' }}>
            Se crea con su propia línea de WhatsApp y una IA sin entrenar.
          </Typography>
          <CustomTextField
            fullWidth
            required
            label='Nombre del módulo'
            placeholder='Ej: Agente Contadores'
            value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })}
          />
          <CustomTextField
            select
            fullWidth
            label='Área'
            value={form.area}
            onChange={e => setForm({ ...form, area: e.target.value as AgentArea })}
          >
            {ASSIGNABLE_AREAS.map(area => (
              <MenuItem key={area.value} value={area.value}>
                {area.label}
              </MenuItem>
            ))}
          </CustomTextField>
          <CustomTextField
            fullWidth
            label='Número visible (opcional)'
            placeholder='+54 9 11 ...'
            value={form.whatsappPhone}
            onChange={e => setForm({ ...form, whatsappPhone: e.target.value })}
          />
        </DialogContent>
        <DialogActions sx={{ p: 4 }}>
          <Button onClick={onClose} color='secondary' variant='tonal' disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button type='submit' variant='contained' disabled={isSubmitting}>
            {isSubmitting ? 'Creando...' : 'Crear Módulo'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

export default CreateModuleDialog
