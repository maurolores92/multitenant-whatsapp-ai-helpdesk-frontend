// ** React Imports
import { useContext } from 'react'

// ** Next Imports
import Link from 'next/link'

// ** MUI Imports
import Grid from '@mui/material/Grid'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'

// ** Context
import { AbilityContext } from 'src/layouts/components/acl/Can'

// ** Shared
import DashboardHeader from './shared/DashboardHeader'
import DashboardStatus from './shared/DashboardStatus'
import PeriodSelector from './shared/PeriodSelector'
import AiImpactCard from './shared/impact/AiImpactCard'
import ModuleImpactCard from './shared/impact/ModuleImpactCard'
import { comparisonLabel } from './shared/period'
import { useDashboardPeriod } from './shared/useDashboardPeriod'
import { useDashboardSummary } from './shared/useDashboardSummary'
import { AiImpactSummary, IMPACT_AREA_META } from './shared/impact/types'
import { cardGridSizes } from './shared/gridLayout'

/** Dashboards por módulo que puede abrir el usuario. */
const MODULE_DASHBOARDS = Object.values(IMPACT_AREA_META)

/**
 * /dashboard (inicio después del login): el impacto de la IA en todos los módulos del usuario
 * (horas y pesos ahorrados, atención fuera de horario) y el acceso a cada dashboard.
 */
const DashboardLandingView = () => {
  const ability = useContext(AbilityContext)
  const dashboards = MODULE_DASHBOARDS.filter(dashboard => ability?.can('read', dashboard.subject))
  const { period, setPeriod, withPeriod } = useDashboardPeriod()
  const { data, isLoading, error, reload } = useDashboardSummary<AiImpactSummary>(
    dashboards.length > 0 ? withPeriod('/dashboard/impact') : null
  )
  const comparison = comparisonLabel(period)

  if (dashboards.length === 0) {
    return <Alert severity='info'>Todavía no tenés módulos asignados. Pedile a un administrador que te habilite uno.</Alert>
  }

  return (
    <Grid container spacing={6}>
      <Grid size={12}>
        <DashboardHeader
          title='Impacto de la IA'
          subtitle='Tiempo y dinero que el sistema le ahorró a tu equipo'
          icon='tabler:sparkles'
          color='primary'
          updatedAt={data?.generatedAt}
          isLoading={isLoading}
          onRefresh={reload}
          actions={[]}
          periodSelector={<PeriodSelector value={period} onChange={setPeriod} />}
        />
      </Grid>

      {!data ? (
        <Grid size={12}>
          <DashboardStatus isLoading={isLoading} error={error} onRetry={reload} />
        </Grid>
      ) : data.modules.length === 0 ? (
        <Grid size={12}>
          <Alert
            severity='info'
            action={dashboards.map(dashboard => (
              <Button key={dashboard.dashboard} component={Link} href={dashboard.dashboard} color='inherit' size='small'>
                {dashboard.label}
              </Button>
            ))}
          >
            Tus módulos todavía no tienen ahorro calculado.
          </Alert>
        </Grid>
      ) : (
        <>
          <Grid size={12}>
            <AiImpactCard summary={data} comparison={comparison} />
          </Grid>
          {data.modules.map((module, index) => (
            <Grid key={module.area} size={cardGridSizes(data.modules.length, 3)[index]}>
              <ModuleImpactCard module={module} comparison={comparison} />
            </Grid>
          ))}
        </>
      )}
    </Grid>
  )
}

export default DashboardLandingView
