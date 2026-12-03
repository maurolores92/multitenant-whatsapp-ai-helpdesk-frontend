// ** React Imports
import { useContext, useEffect } from 'react'

// ** Next Imports
import { useRouter } from 'next/router'

// ** MUI Imports
import Box from '@mui/material/Box'
import Alert from '@mui/material/Alert'
import CircularProgress from '@mui/material/CircularProgress'

// ** Context
import { AbilityContext } from 'src/layouts/components/acl/Can'

/** Dashboards por módulo, en el orden en que se abren al entrar. */
const MODULE_DASHBOARDS = [
  { subject: 'technical-dashboard', path: '/dashboard/technical-service' },
  { subject: 'accounting-dashboard', path: '/dashboard/accounting' }
]

/** /dashboard (inicio después del login): abre el dashboard del primer módulo del usuario. */
const DashboardLandingView = () => {
  const ability = useContext(AbilityContext)
  const router = useRouter()
  const target = MODULE_DASHBOARDS.find(dashboard => ability?.can('read', dashboard.subject))?.path

  useEffect(() => {
    if (target) router.replace(target)
  }, [target, router])

  if (!target) {
    return <Alert severity='info'>Todavía no tenés módulos asignados. Pedile a un administrador que te habilite uno.</Alert>
  }

  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
      <CircularProgress size={36} />
    </Box>
  )
}

export default DashboardLandingView
