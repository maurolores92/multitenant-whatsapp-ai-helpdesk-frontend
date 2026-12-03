// ** MUI Imports
import Box from '@mui/material/Box'
import Table from '@mui/material/Table'
import Tooltip from '@mui/material/Tooltip'
import TableRow from '@mui/material/TableRow'
import TableHead from '@mui/material/TableHead'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import TableContainer from '@mui/material/TableContainer'
import CircularProgress from '@mui/material/CircularProgress'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomChip from 'src/@core/components/mui/chip'
import CustomAvatar from 'src/@core/components/mui/avatar'

// ** Types & Helpers
import { WhatsAppAgentItem } from './types'
import { countTrainingItems, getModuleAreaMeta, hasErpSync } from './moduleMeta'

export type ModuleAction = 'whatsapp' | 'erp' | 'outreach'

interface Props {
  modules: WhatsAppAgentItem[]
  isLoading: boolean
  onAction: (action: ModuleAction, module: WhatsAppAgentItem) => void
}

const ModulesTable = ({ modules, isLoading, onAction }: Props) => (
  <TableContainer>
    <Table>
      <TableHead>
        <TableRow>
          <TableCell>Módulo</TableCell>
          <TableCell>Línea WhatsApp</TableCell>
          <TableCell>Actividad</TableCell>
          <TableCell>Entrenamiento IA</TableCell>
          <TableCell align='right'>Acciones</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {isLoading ? (
          <TableRow>
            <TableCell colSpan={5} align='center' sx={{ py: 8 }}>
              <CircularProgress size={32} />
            </TableCell>
          </TableRow>
        ) : modules.length === 0 ? (
          <TableRow>
            <TableCell colSpan={5} align='center' sx={{ py: 8 }}>
              <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                Aún no hay módulos configurados.
              </Typography>
            </TableCell>
          </TableRow>
        ) : (
          modules.map(module => {
            const areaMeta = getModuleAreaMeta(module.area)
            const isConnected = module.whatsappStatus === 'CONNECTED'

            return (
              <TableRow key={module.id} hover>
                <TableCell>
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
                <TableCell>
                  <Typography variant='body2'>
                    {module._count?.conversations || 0} chats • {module._count?.tickets || 0} tickets
                  </Typography>
                </TableCell>
                <TableCell>
                  <CustomChip
                    rounded
                    skin='light'
                    size='small'
                    color='primary'
                    label={`${countTrainingItems(module)} elementos`}
                  />
                </TableCell>
                <TableCell align='right'>
                  <Tooltip title='Configurar WhatsApp'>
                    <IconButton
                      size='small'
                      color='success'
                      aria-label='Configurar WhatsApp'
                      onClick={() => onAction('whatsapp', module)}
                    >
                      <Icon icon='tabler:brand-whatsapp' fontSize='1.125rem' />
                    </IconButton>
                  </Tooltip>
                  {module.area === 'ACCOUNTING' && (
                    <Tooltip title='Envíos programados'>
                      <IconButton
                        size='small'
                        color='info'
                        aria-label='Envíos programados'
                        onClick={() => onAction('outreach', module)}
                      >
                        <Icon icon='tabler:calendar-time' fontSize='1.125rem' />
                      </IconButton>
                    </Tooltip>
                  )}
                  {hasErpSync(module) && (
                    <Tooltip title='Sincronización HelpCopies ERP'>
                      <IconButton
                        size='small'
                        color='warning'
                        aria-label='Sincronización ERP'
                        onClick={() => onAction('erp', module)}
                      >
                        <Icon icon='tabler:database-import' fontSize='1.125rem' />
                      </IconButton>
                    </Tooltip>
                  )}
                </TableCell>
              </TableRow>
            )
          })
        )}
      </TableBody>
    </Table>
  </TableContainer>
)

export default ModulesTable
