// ** MUI Imports
import Box from '@mui/material/Box'
import Table from '@mui/material/Table'
import TableRow from '@mui/material/TableRow'
import TableHead from '@mui/material/TableHead'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import Typography from '@mui/material/Typography'
import TableContainer from '@mui/material/TableContainer'
import CircularProgress from '@mui/material/CircularProgress'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomChip from 'src/@core/components/mui/chip'
import CustomAvatar from 'src/@core/components/mui/avatar'

// ** Types, Helpers & Subcomponents
import { WhatsAppAgentItem } from './types'
import { countTrainingItems, getModuleAreaMeta, usesAi } from './moduleMeta'
import ModuleRowActions, { ModuleAction } from './ModuleRowActions'

interface Props {
  modules: WhatsAppAgentItem[]
  isLoading: boolean

  /** Superadmin: puede crear módulos nuevos. */
  canCreateModule: boolean

  /** Actividad y entrenamiento: el backend solo los envía a superadmin y admin. */
  showStats: boolean
  canRunAction: (action: ModuleAction, module: WhatsAppAgentItem) => boolean
  onAction: (action: ModuleAction, module: WhatsAppAgentItem) => void
}

const FullWidthRow = ({ colSpan, children }: { colSpan: number; children: React.ReactNode }) => (
  <TableRow>
    <TableCell colSpan={colSpan} align='center' sx={{ py: 8 }}>
      {children}
    </TableCell>
  </TableRow>
)

const ModuleIdentity = ({ module }: { module: WhatsAppAgentItem }) => {
  const areaMeta = getModuleAreaMeta(module.area)

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5 }}>
      <CustomAvatar skin='light' color={areaMeta.color} variant='rounded' sx={{ width: 38, height: 38 }}>
        <Icon icon={areaMeta.icon} />
      </CustomAvatar>
      <Box>
        <Typography variant='body2' sx={{ fontWeight: 700 }}>
          {areaMeta.label}
        </Typography>
        <Typography variant='caption' sx={{ color: 'text.secondary' }}>
          {module.name}
        </Typography>
      </Box>
    </Box>
  )
}

const ModulesTable = ({ modules, isLoading, canCreateModule, showStats, canRunAction, onAction }: Props) => {
  const columnCount = showStats ? 5 : 3

  const renderBody = () => {
    if (isLoading) {
      return (
        <FullWidthRow colSpan={columnCount}>
          <CircularProgress size={32} />
        </FullWidthRow>
      )
    }
    if (modules.length === 0) {
      return (
        <FullWidthRow colSpan={columnCount}>
          <Typography variant='body2' sx={{ color: 'text.secondary' }}>
            {canCreateModule ? 'Aún no hay módulos configurados.' : 'No tenés módulos habilitados.'}
          </Typography>
        </FullWidthRow>
      )
    }

    return modules.map(module => {
      const isConnected = module.whatsappStatus === 'CONNECTED'

      return (
        <TableRow key={module.id} hover>
          <TableCell>
            <ModuleIdentity module={module} />
          </TableCell>
          <TableCell>
            <Typography variant='body2'>{module.whatsappPhone || 'Sin número'}</Typography>
            <CustomChip
              rounded
              skin='light'
              size='small'
              label={isConnected ? 'Meta API Conectada' : 'Pendiente Meta API'}
              color={isConnected ? 'success' : 'secondary'}
            />
          </TableCell>
          {showStats && (
            <>
              <TableCell>
                <Typography variant='body2'>
                  {module._count?.conversations || 0} chats • {module._count?.tickets || 0} tickets
                </Typography>
              </TableCell>
              <TableCell>
                {usesAi(module.area) ? (
                  <CustomChip
                    rounded
                    skin='light'
                    size='small'
                    color='primary'
                    label={`${countTrainingItems(module)} elementos`}
                  />
                ) : (
                  <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                    No usa IA
                  </Typography>
                )}
              </TableCell>
            </>
          )}
          <TableCell align='right'>
            <ModuleRowActions module={module} canRunAction={canRunAction} onAction={onAction} />
          </TableCell>
        </TableRow>
      )
    })
  }

  return (
    <TableContainer>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Módulo</TableCell>
            <TableCell>Línea WhatsApp</TableCell>
            {showStats && <TableCell>Actividad</TableCell>}
            {showStats && <TableCell>Entrenamiento IA</TableCell>}
            <TableCell align='right'>Acciones</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>{renderBody()}</TableBody>
      </Table>
    </TableContainer>
  )
}

export default ModulesTable
