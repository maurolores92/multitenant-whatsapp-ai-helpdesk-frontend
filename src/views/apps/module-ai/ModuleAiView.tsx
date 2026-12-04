// ** React Imports
import { useState } from 'react'
import Link from 'next/link'

// ** MUI Imports
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import CardHeader from '@mui/material/CardHeader'
import Typography from '@mui/material/Typography'
import CardContent from '@mui/material/CardContent'
import CircularProgress from '@mui/material/CircularProgress'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomChip from 'src/@core/components/mui/chip'
import CustomAvatar from 'src/@core/components/mui/avatar'

// ** Hooks, Helpers & Subcomponents
import { useModules } from 'src/views/apps/companies/useModules'
import { getModuleAreaMeta } from 'src/views/apps/companies/moduleMeta'
import { AgentArea } from 'src/views/apps/companies/types'
import TenantAiTrainingTab from 'src/views/apps/companies/TenantAiTrainingTab'
import AiActivationControl from './AiActivationControl'

interface Props {
  area: AgentArea
  defaultModuleName: string
}

/**
 * Configuración y entrenamiento de la IA de un módulo (una pantalla por área).
 * Siempre trabaja sobre la línea de su área: nunca sobre la de otro módulo.
 */
const ModuleAiView = ({ area, defaultModuleName }: Props) => {
  const { tenant, modules, isLoading, createModule } = useModules()
  const [isCreating, setIsCreating] = useState(false)
  const areaMeta = getModuleAreaMeta(area)
  const moduleExists = modules.some(m => m.area === area)

  // Contadores no responde con IA: solo envía mensajes programados (Módulos > Envíos programados).
  const hasAiActivation = area !== 'ACCOUNTING'

  const handleCreateModule = async () => {
    setIsCreating(true)
    await createModule({ name: defaultModuleName, area, whatsappPhone: '' })
    setIsCreating(false)
  }

  const renderContent = () => {
    if (isLoading) {
      return (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress size={32} />
        </Box>
      )
    }

    if (!tenant.id) {
      return <Alert severity='warning'>No se encontró la compañía asociada a tu sesión.</Alert>
    }

    if (!moduleExists) {
      return (
        <Alert
          severity='info'
          action={
            <Button color='inherit' size='small' disabled={isCreating} onClick={handleCreateModule}>
              {isCreating ? 'Creando...' : 'Crear módulo'}
            </Button>
          }
        >
          El módulo <strong>{areaMeta.label}</strong> todavía no existe. Al crearlo se genera su propia línea de
          WhatsApp con la IA desactivada y sin entrenamiento; no afecta a los demás módulos.
        </Alert>
      )
    }

    return <TenantAiTrainingTab tenant={tenant} agentArea={area} />
  }

  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Button component={Link} href='/companies' size='small' startIcon={<Icon icon='tabler:arrow-left' />}>
          Volver a Módulos
        </Button>
      </Grid>
      <Grid item xs={12} sx={{ pt: '12px !important' }}>
        <Card>
          <CardHeader
            avatar={
              <CustomAvatar skin='light' color='primary' variant='rounded' sx={{ width: 44, height: 44 }}>
                <Icon icon='tabler:robot' fontSize='1.5rem' />
              </CustomAvatar>
            }
            title={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                <Typography variant='h5' sx={{ fontWeight: 700 }}>
                  Agente IA — {areaMeta.label}
                </Typography>
                <CustomChip rounded skin='light' size='small' color={areaMeta.color} label={areaMeta.label} />
              </Box>
            }
            subheader={`Configuración, reglas, base de conocimiento y simulador del agente de WhatsApp de ${areaMeta.label}`}
            action={
              hasAiActivation && !isLoading && moduleExists && tenant.id ? (
                <AiActivationControl tenantId={tenant.id} area={area} moduleLabel={areaMeta.label} />
              ) : null
            }
          />
          <CardContent>{renderContent()}</CardContent>
        </Card>
      </Grid>
    </Grid>
  )
}

export default ModuleAiView
