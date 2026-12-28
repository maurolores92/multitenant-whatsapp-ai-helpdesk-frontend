// ** React Imports
import { useEffect } from 'react'

// ** MUI Imports
import Box from '@mui/material/Box'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'
import DialogTitle from '@mui/material/DialogTitle'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'

// ** Third Party Imports
import * as yup from 'yup'
import toast from 'react-hot-toast'
import { Controller, useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'

// ** Custom Components & Configs
import Icon from 'src/@core/components/icon'
import CustomTextField from 'src/@core/components/mui/text-field'
import api from 'src/configs/api'
import { getErrorMessage } from 'src/configs/apiErrorMessage'

// ** Types & Helpers
import { CustomerEquipment } from './types'
import {
  COVERAGE_ITEMS,
  CoverageChoice,
  CoverageOverrideForm,
  contractIncludes,
  toCoverageForm,
  toCoveragePayload
} from './coverageOverrideForm'

const CHOICES: CoverageChoice[] = ['ERP', 'YES', 'NO']

const schema: yup.ObjectSchema<CoverageOverrideForm> = yup.object({
  includesTechnicalService: yup.mixed<CoverageChoice>().oneOf(CHOICES).required(),
  includesParts: yup.mixed<CoverageChoice>().oneOf(CHOICES).required(),
  includesToner: yup.mixed<CoverageChoice>().oneOf(CHOICES).required(),
  note: yup.string().trim().max(500, 'Máximo 500 caracteres').default('')
})

/** "Según el ERP (incluido)" para que se vea qué pasa si no se carga una excepción. */
const erpLabel = (included: boolean | null) =>
  included === null ? 'Según el ERP' : `Según el ERP (${included ? 'incluido' : 'no incluido'})`

interface Props {
  equipment: CustomerEquipment | null
  onClose: () => void
  onSaved: () => void
}

/**
 * Excepción de cobertura de un equipo: pisa lo que dice el ERP para decidir si un pedido va a Soporte
 * Técnico o a Insumos, y lo que lee la IA. La sincronización diaria con el ERP no la borra.
 */
const EquipmentCoverageDialog = ({ equipment, onClose, onSaved }: Props) => {
  const open = equipment !== null

  const {
    control,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<CoverageOverrideForm>({ defaultValues: toCoverageForm(null), resolver: yupResolver(schema) })

  useEffect(() => {
    if (equipment) reset(toCoverageForm(equipment.coverageOverride))
  }, [equipment, reset])

  const submit = async (values: CoverageOverrideForm) => {
    if (!equipment) return
    try {
      const payload = toCoveragePayload(values)
      await api.put(`/erp-customers/equipments/${equipment.id}/coverage-override`, payload)
      const removed = [payload.includesTechnicalService, payload.includesParts, payload.includesToner].every(
        value => value === null
      )
      toast.success(removed ? 'Se quitó la excepción: vuelve a valer el ERP' : 'Excepción de cobertura guardada')
      onSaved()
      onClose()
    } catch (error) {
      toast.error(getErrorMessage(error, 'No se pudo guardar la cobertura del equipo'))
    }
  }

  return (
    <Dialog open={open} onClose={() => !isSubmitting && onClose()} maxWidth='sm' fullWidth>
      <form noValidate onSubmit={handleSubmit(submit)}>
        <DialogTitle>
          Editar cobertura
          {equipment && (
            <Typography variant='body2' sx={{ color: 'text.secondary' }}>
              {equipment.name}
              {equipment.contract?.contractTypeName ? ` · ${equipment.contract.contractTypeName}` : ''}
            </Typography>
          )}
        </DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 4, pt: '8px !important' }}>
          <Alert severity='info' icon={<Icon icon='tabler:info-circle' />}>
            Lo que cargues acá manda sobre el ERP: decide si un pedido va a Soporte Técnico o a Insumos y es lo que lee
            la IA. La sincronización diaria no lo borra.
          </Alert>

          {equipment &&
            COVERAGE_ITEMS.map(item => (
              <Controller
                key={item.key}
                name={item.key}
                control={control}
                render={({ field }) => (
                  <CustomTextField {...field} select fullWidth label={item.label}>
                    <MenuItem value='ERP'>{erpLabel(contractIncludes(equipment, item.key))}</MenuItem>
                    <MenuItem value='YES'>
                      <Box component='span' sx={{ color: 'success.main' }}>
                        Incluye (excepción)
                      </Box>
                    </MenuItem>
                    <MenuItem value='NO'>
                      <Box component='span' sx={{ color: 'error.main' }}>
                        No incluye (excepción)
                      </Box>
                    </MenuItem>
                  </CustomTextField>
                )}
              />
            ))}

          <Controller
            name='note'
            control={control}
            render={({ field }) => (
              <CustomTextField
                {...field}
                fullWidth
                multiline
                rows={2}
                label='Motivo (opcional)'
                placeholder='Ej.: acuerdo comercial, tóner bonificado hasta marzo'
                error={Boolean(errors.note)}
                helperText={errors.note?.message}
              />
            )}
          />
        </DialogContent>
        <DialogActions>
          <Button color='secondary' disabled={isSubmitting} onClick={onClose}>
            Cancelar
          </Button>
          <Button type='submit' variant='contained' disabled={isSubmitting}>
            {isSubmitting ? 'Guardando...' : 'Guardar'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

export default EquipmentCoverageDialog
