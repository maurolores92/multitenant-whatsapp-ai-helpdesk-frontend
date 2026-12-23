// ** MUI Imports
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import FormHelperText from '@mui/material/FormHelperText'

// ** Third Party Imports
import { Control, FieldErrors, useController } from 'react-hook-form'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomChip from 'src/@core/components/mui/chip'

// ** Helpers & Subcomponents
import { MAX_SEND_TIMES, OutreachFormValues } from './types'
import { describeSlot, nextSendTime } from './sendSlots'
import { OutreachTemplatesState } from './useOutreachTemplates'
import { OutreachTemplateFields } from './OutreachMessageFields'
import OutreachSendTimeField from './OutreachSendTimeField'

interface Props {
  control: Control<OutreachFormValues>
  errors: FieldErrors<OutreachFormValues>
  templates: OutreachTemplatesState

  /** Ids de las insistencias del useFieldArray (una tarjeta por cada una) */
  insistenceIds: string[]
  campaignSends: number
}

const slotTitle = (index: number) => (index === 0 ? 'Mensaje inicial' : `Insistencia nivel ${index}`)

/**
 * Envíos de cada día: una tarjeta por horario con su hora y su plantilla. Los mensajes avanzan de a uno por
 * horario (inicial, insistencia 1, insistencia 2) y desde ahí se repite la última insistencia, también en los
 * mismos horarios de los días siguientes, hasta que el cliente mande el contador.
 */
const OutreachSendSlots = ({ control, errors, templates, insistenceIds, campaignSends }: Props) => {
  const {
    field: { value, onChange }
  } = useController({ control, name: 'sendTimes' })
  const times = value ?? []
  const templateCount = insistenceIds.length + 1
  const lastLevel = insistenceIds.length
  const slotCount = Math.max(times.length, templateCount)
  const repeatsLast = campaignSends > templateCount

  const timeErrors = Array.isArray(errors.sendTimes) ? errors.sendTimes : []
  const listError = Array.isArray(errors.sendTimes) ? '' : (errors.sendTimes?.message ?? '')

  const updateAt = (index: number, time: string) => onChange(times.map((t, i) => (i === index ? time : t)))
  const removeAt = (index: number) => onChange(times.filter((_, i) => i !== index))

  // Hora editable si el envío sale el primer día; si hay menos horarios que mensajes, sale otro día
  const renderSchedule = (index: number) => {
    if (index < times.length) {
      return (
        <OutreachSendTimeField
          index={index}
          value={times[index]}
          error={timeErrors[index]?.message}
          canRemove={times.length > 1}
          onChange={time => updateAt(index, time)}
          onRemove={() => removeAt(index)}
        />
      )
    }
    const { day, time } = describeSlot(index, times)

    return <CustomChip rounded size='small' skin='light' color='secondary' label={`Día ${day} · ${time} hs`} />
  }

  const describeTemplate = (index: number) => {
    const base =
      index === 0
        ? 'Primer mensaje de la campaña a cada cliente activo.'
        : `Si sigue sin mandar el contador después del ${index === 1 ? 'mensaje inicial' : `nivel ${index - 1}`}.`

    return index === lastLevel && repeatsLast
      ? `${base} Se repite en los envíos siguientes y en los horarios de los días siguientes, hasta que mande el contador.`
      : base
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <Typography variant='body2' sx={{ color: 'text.secondary' }}>
        Cada tarjeta es un envío del día, a la hora indicada (hora de Argentina). Los días siguientes se usan los
        mismos horarios. Son {campaignSends} envíos en total para quien no manda el contador.
      </Typography>

      {Array.from({ length: slotCount }, (_, index) =>
        index < templateCount ? (
          <OutreachTemplateFields
            key={index === 0 ? 'initial' : insistenceIds[index - 1]}
            control={control}
            errors={errors}
            templates={templates}
            path={index === 0 ? 'messages.initial' : `messages.insistences.${index - 1}`}
            title={slotTitle(index)}
            description={describeTemplate(index)}
            schedule={renderSchedule(index)}
          />
        ) : (
          <Box
            key={`extra-${index}`}
            sx={{
              p: 4,
              borderRadius: 1,
              border: theme => `1px dashed ${theme.palette.divider}`,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              gap: 3
            }}
          >
            <Box>
              <Typography variant='subtitle2' sx={{ fontWeight: 700 }}>
                Envío {index + 1}
              </Typography>
              <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                Repite la plantilla de {slotTitle(lastLevel).toLowerCase()}.
              </Typography>
            </Box>
            {renderSchedule(index)}
          </Box>
        )
      )}

      <Box>
        <Button
          size='small'
          variant='tonal'
          startIcon={<Icon icon='tabler:plus' />}
          disabled={times.length >= MAX_SEND_TIMES}
          onClick={() => onChange([...times, nextSendTime(times)])}
        >
          Agregar envío diario
        </Button>
        {listError && <FormHelperText error>{listError}</FormHelperText>}
      </Box>
    </Box>
  )
}

export default OutreachSendSlots
