// ** React Imports
import { useEffect } from 'react'

// ** MUI Imports
import Box from '@mui/material/Box'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Switch from '@mui/material/Switch'
import Divider from '@mui/material/Divider'
import Typography from '@mui/material/Typography'
import FormControlLabel from '@mui/material/FormControlLabel'
import CircularProgress from '@mui/material/CircularProgress'

// ** Third Party Imports
import { Controller, Resolver, useFieldArray, useForm, useWatch } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'

// ** Hooks, Helpers & Subcomponents
import { useAccountingOutreachConfig } from './useAccountingOutreachConfig'
import { useOutreachTemplates } from './useOutreachTemplates'
import { outreachSchema } from './outreachSchema'
import OutreachScheduleFields from './OutreachScheduleFields'
import { OutreachFinalMessageField, OutreachTemplateFields } from './OutreachMessageFields'
import { emptyTemplateMessage, OutreachConfig, OutreachFormValues, requiredTemplateMessages, totalSends } from './types'

const toFormValues = (config: OutreachConfig): OutreachFormValues => ({
  isEnabled: config.isEnabled,
  firstSendDay: config.firstSendDay,
  sendDays: config.sendDays,
  sendTimes: config.sendTimes,
  messages: config.messages
})

const formatRunDate = (value?: string | null) =>
  value ? new Date(value).toLocaleString('es-AR', { timeZone: 'America/Argentina/Buenos_Aires', hourCycle: 'h23' }) : ''

/**
 * Envíos programados del módulo Contadores: cuándo se escribe (día, horas, insistencias) y qué se envía.
 * Solo reglas: la IA no genera los textos.
 */
const AccountingOutreachForm = ({ agentId }: { agentId: string }) => {
  const { config, isLoading, saveConfig } = useAccountingOutreachConfig(agentId)
  const templates = useOutreachTemplates(agentId)
  const {
    control,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty }
  } = useForm<OutreachFormValues>({ resolver: yupResolver(outreachSchema) as unknown as Resolver<OutreachFormValues> })
  const { fields, append, remove } = useFieldArray({ control, name: 'messages.insistences' })
  const sendDays = useWatch({ control, name: 'sendDays' })
  const sendTimes = useWatch({ control, name: 'sendTimes' })
  const sendTimesCount = sendTimes?.length ?? 0
  const campaignSends = totalSends(Number(sendDays) || 1, sendTimesCount)

  useEffect(() => {
    if (config) reset(toFormValues(config))
  }, [config, reset])

  // Un mensaje por horario de envío: después del inicial, una insistencia por cada horario siguiente (hasta 2)
  useEffect(() => {
    const target = requiredTemplateMessages(Number(sendDays) || 1, sendTimesCount) - 1
    if (fields.length < target) append(Array.from({ length: target - fields.length }, emptyTemplateMessage))
    if (fields.length > target) remove(Array.from({ length: fields.length - target }, (_, i) => target + i))
  }, [sendDays, sendTimesCount, fields.length, append, remove])

  if (isLoading || !config) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress size={32} />
      </Box>
    )
  }

  const submit = async (values: OutreachFormValues) => {
    const ok = await saveConfig(values)
    if (ok) reset(values)
  }

  return (
    <Box
      component='form'
      noValidate
      onSubmit={handleSubmit(submit)}
      sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}
    >
      <Alert severity='info'>
        En cada horario de envío se manda el mensaje siguiente a cada cliente que todavía no mandó el contador: primero
        el inicial, después las insistencias, un mensaje por cada horario configurado (desde el 4.º envío se repite la
        insistencia nivel 2). Como inician la conversación, WhatsApp exige que sean{' '}
        <strong>plantillas aprobadas en Meta</strong>: creálas en WhatsApp Manager y elegílas acá. Cuando el cliente
        manda el contador se le confirma el número y no se le escribe más en el mes. Si responde sin el contador, no se
        le contesta y se le vuelve a escribir al día siguiente. Al principio de cada mes se reinicia el seguimiento de
        todos los clientes. Los clientes inactivos o dados de baja no reciben mensajes.
      </Alert>

      <Controller
        name='isEnabled'
        control={control}
        render={({ field }) => (
          <FormControlLabel
            control={<Switch checked={Boolean(field.value)} onChange={e => field.onChange(e.target.checked)} />}
            label={<Typography sx={{ fontWeight: 600 }}>Envíos automáticos activos</Typography>}
          />
        )}
      />
      {config.lastRunSummary && (
        <Alert severity={config.lastRunSummary.includes('Error') ? 'warning' : 'success'}>
          Última ejecución ({formatRunDate(config.lastRunAt)}): {config.lastRunSummary}
        </Alert>
      )}

      <Divider textAlign='left'>Programación</Divider>
      <OutreachScheduleFields control={control} errors={errors} />

      <Divider textAlign='left'>Mensajes</Divider>
      {templates.error ? (
        <Alert
          severity='warning'
          action={
            <Button color='inherit' size='small' disabled={templates.isLoading} onClick={() => templates.reload()}>
              Reintentar
            </Button>
          }
        >
          {templates.error}.{' '}
          {templates.options.length === 0 &&
            'Mientras tanto podés cargar cada plantilla a mano, tal como figura en Meta.'}
        </Alert>
      ) : (
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
          <Typography variant='body2' sx={{ color: 'text.secondary' }}>
            {templates.isLoading
              ? 'Leyendo las plantillas aprobadas en Meta...'
              : `${templates.options.length} plantilla(s) aprobada(s) en la cuenta de Meta de esta línea.`}
          </Typography>
          <Button size='small' disabled={templates.isLoading} onClick={() => templates.reload()}>
            Actualizar plantillas
          </Button>
        </Box>
      )}
      <OutreachTemplateFields
        control={control}
        errors={errors}
        path='messages.initial'
        templates={templates}
        title='Mensaje inicial (1.er envío)'
        description='Se envía en el primer horario de la campaña a cada cliente activo.'
      />
      {fields.map((field, index) => (
        <OutreachTemplateFields
          key={field.id}
          control={control}
          errors={errors}
          path={`messages.insistences.${index}`}
          templates={templates}
          title={`Insistencia nivel ${index + 1} (${index + 2}.º envío)`}
          description={`Se envía en el horario siguiente al ${index === 0 ? 'mensaje inicial' : 'nivel 1'} si el cliente sigue sin responder.${
            index === fields.length - 1 && campaignSends > fields.length + 1
              ? ' Se repite en los horarios siguientes mientras no responda.'
              : ''
          }`}
        />
      ))}
      <OutreachFinalMessageField control={control} errors={errors} />

      <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Button type='submit' variant='contained' disabled={isSubmitting || !isDirty}>
          {isSubmitting ? 'Guardando...' : 'Guardar configuración'}
        </Button>
      </Box>
    </Box>
  )
}

export default AccountingOutreachForm
