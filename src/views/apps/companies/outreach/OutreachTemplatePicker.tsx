// ** MUI Imports
import Box from '@mui/material/Box'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'

// ** Third Party Imports
import { Control, Controller } from 'react-hook-form'

// ** Custom Components
import CustomTextField from 'src/@core/components/mui/text-field'

// ** Types & Helpers
import { OutreachFormValues, OutreachTemplateMessage } from './types'
import { findTemplateOption, templateKey, toTemplateMessage } from './templateOptions'
import { OutreachTemplatesState } from './useOutreachTemplates'

export type TemplatePath = 'messages.initial' | `messages.insistences.${number}`

interface Props {
  control: Control<OutreachFormValues>
  path: TemplatePath
  templates: OutreachTemplatesState

  /** Error de validación del backend o del formulario para este mensaje */
  errorMessage?: string
}

const helperTextFor = (templates: OutreachTemplatesState, isMissing: boolean, errorMessage?: string) => {
  if (isMissing) return 'Esta plantilla ya no figura aprobada en Meta: elegí otra'
  if (errorMessage) return errorMessage
  if (templates.isLoading) return 'Leyendo las plantillas de Meta...'
  if (templates.options.length === 0) return 'No hay plantillas aprobadas en la cuenta de Meta de esta línea'

  return undefined
}

/**
 * Elige el mensaje entre las plantillas aprobadas en Meta: guarda el nombre, el idioma y el texto exactos,
 * así lo que se ve en el chat coincide con lo que recibe el cliente.
 */
const OutreachTemplatePicker = ({ control, path, templates, errorMessage }: Props) => (
  <Controller
    name={path}
    control={control}
    render={({ field }) => {
      const value = field.value as OutreachTemplateMessage
      const selected = findTemplateOption(templates.options, value)
      const isMissing = Boolean(value?.templateName) && !selected && !templates.isLoading

      return (
        <>
          <CustomTextField
            select
            fullWidth
            label='Plantilla aprobada en Meta'
            value={value?.templateName ? templateKey(value) : ''}
            disabled={templates.isLoading && templates.options.length === 0}
            onChange={event => {
              const option = templates.options.find(o => templateKey(o) === event.target.value)
              if (option) field.onChange(toTemplateMessage(option))
            }}
            error={isMissing || Boolean(errorMessage)}
            helperText={helperTextFor(templates, isMissing, errorMessage)}
            slotProps={{ select: { displayEmpty: true } }}
          >
            <MenuItem value='' disabled>
              Elegí una plantilla
            </MenuItem>
            {value?.templateName && !selected && (
              <MenuItem value={templateKey(value)} disabled>
                {value.templateName} ({value.languageCode})
              </MenuItem>
            )}
            {templates.options.map(option => (
              <MenuItem key={templateKey(option)} value={templateKey(option)} disabled={!option.supported}>
                <Box>
                  <Typography variant='body2'>
                    {option.name} ({option.languageCode})
                  </Typography>
                  {option.unsupportedReason && (
                    <Typography variant='caption' sx={{ color: 'text.secondary', whiteSpace: 'normal' }}>
                      No se puede usar: {option.unsupportedReason}
                    </Typography>
                  )}
                </Box>
              </MenuItem>
            ))}
          </CustomTextField>

          {value?.body && (
            <Box sx={{ mt: 3 }}>
              <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                Texto aprobado en Meta
                {selected?.usesClientName || value.body.includes('{{1}}')
                  ? ' ({{1}} se completa con el nombre del cliente)'
                  : ''}
              </Typography>
              <Box sx={{ mt: 1, p: 3, borderRadius: 1, bgcolor: 'action.hover', whiteSpace: 'pre-wrap' }}>
                <Typography variant='body2'>{value.body}</Typography>
              </Box>
            </Box>
          )}
        </>
      )
    }}
  />
)

export default OutreachTemplatePicker
