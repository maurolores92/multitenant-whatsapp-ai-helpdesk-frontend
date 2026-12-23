// ** React Imports
import { ReactNode } from 'react'

// ** MUI Imports
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'

// ** Third Party Imports
import { Control, Controller, FieldErrors } from 'react-hook-form'

// ** Custom Components
import CustomTextField from 'src/@core/components/mui/text-field'

// ** Types & Subcomponents
import { DEFAULT_AUTO_REPLY, OutreachFormValues } from './types'
import { OutreachTemplatesState } from './useOutreachTemplates'
import OutreachTemplatePicker, { TemplatePath } from './OutreachTemplatePicker'

interface TemplateProps {
  control: Control<OutreachFormValues>
  errors: FieldErrors<OutreachFormValues>
  title: string
  description: string
  path: TemplatePath
  templates: OutreachTemplatesState

  /** Hora del envío (o cuándo sale), a la derecha del título */
  schedule?: ReactNode
}

const getTemplateErrors = (errors: FieldErrors<OutreachFormValues>, path: TemplateProps['path']) => {
  if (path === 'messages.initial') return errors.messages?.initial
  const index = Number(path.split('.').pop())

  return errors.messages?.insistences?.[index]
}

/**
 * Mensaje que sale como plantilla aprobada por Meta. Se elige de las plantillas de la cuenta; solo si Meta no
 * responde (ej. falta el ID de la cuenta de WhatsApp Business) se carga a mano nombre, idioma y texto.
 */
export const OutreachTemplateFields = ({ control, errors, title, description, path, templates, schedule }: TemplateProps) => {
  const fieldErrors = getTemplateErrors(errors, path)
  const isManual = Boolean(templates.error) && templates.options.length === 0

  return (
    <Box sx={{ p: 4, borderRadius: 1, border: theme => `1px solid ${theme.palette.divider}` }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 3, mb: 3 }}>
        <Box>
          <Typography variant='subtitle2' sx={{ fontWeight: 700 }}>
            {title}
          </Typography>
          <Typography variant='caption' sx={{ color: 'text.secondary', display: 'block' }}>
            {description}
          </Typography>
        </Box>
        {schedule}
      </Box>
      {!isManual ? (
        <OutreachTemplatePicker
          control={control}
          path={path}
          templates={templates}
          errorMessage={fieldErrors?.templateName?.message}
        />
      ) : (
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 8 }}>
            <Controller
              name={`${path}.templateName`}
              control={control}
              render={({ field }) => (
                <CustomTextField
                  {...field}
                  fullWidth
                  label='Nombre de la plantilla en Meta'
                  placeholder='ej. contadores_recordatorio_mensual'
                  error={Boolean(fieldErrors?.templateName)}
                  helperText={fieldErrors?.templateName?.message}
                />
              )}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <Controller
              name={`${path}.languageCode`}
              control={control}
              render={({ field }) => (
                <CustomTextField
                  {...field}
                  fullWidth
                  label='Idioma'
                  error={Boolean(fieldErrors?.languageCode)}
                  helperText={fieldErrors?.languageCode?.message}
                />
              )}
            />
          </Grid>
          <Grid size={12}>
            <Controller
              name={`${path}.body`}
              control={control}
              render={({ field }) => (
                <CustomTextField
                  {...field}
                  fullWidth
                  multiline
                  rows={3}
                  label='Texto (igual al aprobado en Meta)'
                  error={Boolean(fieldErrors?.body)}
                  helperText={fieldErrors?.body?.message || 'Usá {{1}} para el nombre del cliente'}
                />
              )}
            />
          </Grid>
        </Grid>
      )}
    </Box>
  )
}

interface FinalProps {
  control: Control<OutreachFormValues>
  errors: FieldErrors<OutreachFormValues>
}

/** Confirmación del contador: texto libre, se envía cuando el cliente manda el contador. */
export const OutreachFinalMessageField = ({ control, errors }: FinalProps) => (
  <Box sx={{ p: 4, borderRadius: 1, border: theme => `1px solid ${theme.palette.divider}` }}>
    <Typography variant='subtitle2' sx={{ fontWeight: 700 }}>
      Confirmación del contador
    </Typography>
    <Typography variant='caption' sx={{ color: 'text.secondary', display: 'block', mb: 3 }}>
      Se envía cuando el cliente manda el contador (desde ahí no se le escribe más en el mes). Si responde sin el
      contador, no se le contesta. No necesita plantilla de Meta.
    </Typography>
    <Controller
      name='messages.final.body'
      control={control}
      render={({ field }) => (
        <CustomTextField
          {...field}
          fullWidth
          multiline
          rows={3}
          label='Texto de la confirmación'
          placeholder={DEFAULT_AUTO_REPLY}
          error={Boolean(errors.messages?.final?.body)}
          helperText={
            errors.messages?.final?.body?.message ||
            'Usá {{contador}} para el número recibido y {{1}} para el nombre del cliente'
          }
        />
      )}
    />
  </Box>
)
