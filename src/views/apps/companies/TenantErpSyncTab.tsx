// ** React Imports
import { useState } from 'react'

// ** MUI Imports
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Alert from '@mui/material/Alert'
import Paper from '@mui/material/Paper'
import Switch from '@mui/material/Switch'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import Typography from '@mui/material/Typography'
import FormControlLabel from '@mui/material/FormControlLabel'
import CircularProgress from '@mui/material/CircularProgress'
import LinearProgress from '@mui/material/LinearProgress'

// ** Third Party Imports
import toast from 'react-hot-toast'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomChip from 'src/@core/components/mui/chip'

// ** API & Types
import api from 'src/configs/api'
import { useSocket } from 'src/hooks/useSocket'
import { TenantRef } from './types'
import { useErpSyncConfig } from './useErpSyncConfig'
import brand from 'src/configs/brand'

interface Props {
  tenant: TenantRef
  onRefresh?: () => void
}

const TenantErpSyncTab = ({ tenant, onRefresh }: Props) => {
  const [saving, setSaving] = useState(false)
  const [testing, setTesting] = useState(false)
  const [syncing, setSyncing] = useState(false)

  const {
    form,
    setForm,
    isLoading: loading,
    reload: loadConfig,
    connection,
    stats,
    problems,
    lastSyncAt,
    lastSyncStatus,
    lastSyncSummary
  } = useErpSyncConfig(tenant.id)
  const connectionReady = connection.missing.length === 0
  const [testResult, setTestResult] = useState<any>(null)
  const [syncProgress, setSyncProgress] = useState<number>(0)
  const [syncLogs, setSyncLogs] = useState<
    Array<{ timestamp: string; level: 'info' | 'success' | 'warn' | 'error'; message: string }>
  >([])

  useSocket({
    onErpSyncProgress: data => {
      if (data?.tenantId !== tenant.id) return
      if (typeof data.progress === 'number') {
        setSyncProgress(data.progress)
      }
      if (data.message) {
        setSyncLogs(prev => [
          ...prev.slice(-49),
          {
            timestamp: data.timestamp || new Date().toISOString(),
            level: data.level || 'info',
            message: data.message
          }
        ])
      }
    }
  })

  const handleSave = async () => {
    setSaving(true)
    try {
      await api.patch(`/tenants/${tenant.id}/erp-sync/config`, {
        isActive: form.isActive,
        autoSyncMonthly: form.autoSyncMonthly
      })
      toast.success(`Configuración de ${brand.erpName} guardada`)
      loadConfig()
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Error al guardar configuración ERP')
    } finally {
      setSaving(false)
    }
  }

  const handleTest = async () => {
    setTesting(true)
    setTestResult(null)
    try {
      const res = await api.post(`/tenants/${tenant.id}/erp-sync/test-connection`)
      setTestResult(res.data)
      toast.success(`Conexión verificada contra ${brand.erpName}`)
    } catch (err: any) {
      toast.error(err?.response?.data?.message || `Falló la prueba de conexión con ${brand.erpName}`)
    } finally {
      setTesting(false)
    }
  }

  const handleRunSync = async () => {
    setSyncing(true)
    setSyncProgress(2)
    setSyncLogs([
      {
        timestamp: new Date().toISOString(),
        level: 'info',
        message: `Iniciando sincronización ETL contra ${brand.erpName}...`
      }
    ])
    try {
      const res = await api.post(`/tenants/${tenant.id}/erp-sync/run`)
      const s = res.data
      setSyncProgress(100)
      toast.success(
        `ETL completado: +${s.customersCreated} clientes, +${s.equipmentsCreated} equipos, +${s.problemsCreated} problemas`
      )
      loadConfig()
      onRefresh?.()
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Error al ejecutar sincronización ETL')
    } finally {
      setSyncing(false)
    }
  }

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
        <CircularProgress size={32} />
      </Box>
    )
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Alert severity='info'>
        Una vez por día (00:00 hs, Argentina) se copian desde <strong>{brand.erpName}</strong> a WhatsApp IA los{' '}
        <strong>Clientes</strong> (por código externo / <code>COD_CLIENT</code>), <strong>Equipos</strong> asociados a
        cada cliente, el <strong>Catálogo de Problemas</strong> que usa la IA al crear tickets y el{' '}
        <strong>tipo de contrato y cobertura</strong> de cada equipo (Abonado / TyM), que define si un pedido va a
        Soporte Técnico o a Insumos.
      </Alert>

      <Grid container spacing={2}>
        <Grid size={{ xs: 6, md: 3 }}>
          <Paper variant='outlined' sx={{ p: 2.5, textAlign: 'center' }}>
            <Typography variant='h5' sx={{ fontWeight: 700, color: 'primary.main' }}>
              {stats.customersCount}
            </Typography>
            <Typography variant='caption' sx={{ color: 'text.secondary' }}>
              Clientes Locales
            </Typography>
          </Paper>
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <Paper variant='outlined' sx={{ p: 2.5, textAlign: 'center' }}>
            <Typography variant='h5' sx={{ fontWeight: 700, color: 'info.main' }}>
              {stats.equipmentsCount}
            </Typography>
            <Typography variant='caption' sx={{ color: 'text.secondary' }}>
              Equipos Vinculados
            </Typography>
          </Paper>
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <Paper variant='outlined' sx={{ p: 2.5, textAlign: 'center' }}>
            <Typography variant='h5' sx={{ fontWeight: 700, color: 'success.main' }}>
              {stats.problemsCount}
            </Typography>
            <Typography variant='caption' sx={{ color: 'text.secondary' }}>
              Problemas ERP
            </Typography>
          </Paper>
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <Paper variant='outlined' sx={{ p: 2.5, textAlign: 'center' }}>
            <Typography variant='h5' sx={{ fontWeight: 700, color: 'warning.main' }}>
              {stats.snapshotsCount}
            </Typography>
            <Typography variant='caption' sx={{ color: 'text.secondary' }}>
              Equipos con Contrato
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {connectionReady ? (
        <Alert severity='success' icon={<Icon icon='tabler:plug-connected' />}>
          Conexión configurada por variables de entorno del servidor: <strong>{connection.baseUrl}</strong>. La clave (
          <code>ERP_SYNC_API_KEY</code>) no se muestra ni se edita desde aquí.
        </Alert>
      ) : (
        <Alert severity='warning'>
          Falta configurar en el servidor de WhatsApp IA: <strong>{connection.missing.join(', ')}</strong>. La clave
          debe ser la misma que <code>WHATSAPP_AI_SYNC_KEY</code> del backend del ERP. Después de cargarlas, reiniciá el
          servicio.
        </Alert>
      )}

      <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
        <FormControlLabel
          control={<Switch checked={form.isActive} onChange={e => setForm({ ...form, isActive: e.target.checked })} />}
          label='Integración Activa'
        />
        <FormControlLabel
          control={
            <Switch
              checked={form.autoSyncMonthly}
              onChange={e => setForm({ ...form, autoSyncMonthly: e.target.checked })}
            />
          }
          label='Sincronización automática diaria (00:00 hs)'
        />
      </Box>

      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        <Button variant='outlined' onClick={handleSave} disabled={saving}>
          {saving ? 'Guardando...' : 'Guardar Configuración'}
        </Button>
        <Button
          variant='tonal'
          color='info'
          startIcon={<Icon icon='tabler:plug-connected' />}
          onClick={handleTest}
          disabled={testing || !connectionReady}
        >
          {testing ? 'Probando...' : 'Probar Conexión'}
        </Button>
        <Button
          variant='contained'
          color='success'
          startIcon={<Icon icon='tabler:refresh' />}
          onClick={handleRunSync}
          disabled={syncing || !connectionReady}
        >
          {syncing ? 'Sincronizando ETL...' : 'Sincronizar Ahora'}
        </Button>
      </Box>

      {(syncing || syncLogs.length > 0) && (
        <Paper
          variant='outlined'
          sx={{
            p: 2.5,
            bgcolor: '#0f172a',
            color: '#e2e8f0',
            borderColor: '#334155'
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
            <Typography variant='subtitle2' sx={{ fontWeight: 700, color: '#f8fafc' }}>
              {syncing ? 'Progreso de Sincronización en Vivo' : 'Registro de Última Sincronización'}
            </Typography>
            <Typography variant='caption' sx={{ color: '#94a3b8', fontWeight: 600 }}>
              {syncProgress}%
            </Typography>
          </Box>
          <LinearProgress
            variant='determinate'
            value={syncProgress}
            color={syncLogs[syncLogs.length - 1]?.level === 'error' ? 'error' : 'success'}
            sx={{ mb: 2, height: 6, borderRadius: 3 }}
          />
          <Box
            sx={{
              maxHeight: 200,
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: 0.75,
              fontFamily: 'monospace',
              fontSize: '0.78rem'
            }}
          >
            {syncLogs.map((entry, idx) => {
              const color =
                entry.level === 'success'
                  ? '#4ade80'
                  : entry.level === 'warn'
                    ? '#fbbf24'
                    : entry.level === 'error'
                      ? '#f87171'
                      : '#cbd5e1'

              return (
                <Box key={`${entry.timestamp}-${idx}`} sx={{ color, lineHeight: 1.4 }}>
                  <span style={{ color: '#64748b', marginRight: 8 }}>
                    [{new Date(entry.timestamp).toLocaleTimeString('es-AR')}]
                  </span>
                  {entry.message}
                </Box>
              )
            })}
          </Box>
        </Paper>
      )}

      {testResult && (
        <Alert severity='success'>
          <strong>Conexión OK:</strong> {testResult.customersDetected} clientes, {testResult.equipmentsDetected} equipos
          y {testResult.problemsDetected} problemas detectados en el backend ERP.
          {Array.isArray(testResult.detectedContractTypes) && testResult.detectedContractTypes.length > 0 && (
            <Box sx={{ mt: 1, display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
              <Typography variant='caption' sx={{ fontWeight: 700 }}>
                Tipos de contrato detectados:
              </Typography>
              {testResult.detectedContractTypes.map((label: string) => (
                <CustomChip key={label} rounded skin='light' size='small' color='info' label={label} />
              ))}
            </Box>
          )}
        </Alert>
      )}

      {lastSyncAt && (
        <Paper variant='outlined' sx={{ p: 2.5 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Typography variant='subtitle2' sx={{ fontWeight: 700 }}>
              Último ETL Ejecutado: {new Date(lastSyncAt).toLocaleString('es-AR')}
            </Typography>
            <CustomChip
              rounded
              skin='light'
              size='small'
              color={lastSyncStatus === 'SUCCESS' ? 'success' : lastSyncStatus === 'PARTIAL' ? 'warning' : 'error'}
              label={lastSyncStatus || 'DESCONOCIDO'}
            />
          </Box>
          {lastSyncSummary && (
            <Typography variant='caption' sx={{ color: 'text.secondary', display: 'block' }}>
              Clientes: +{lastSyncSummary.customersCreated || 0} nuevos / {lastSyncSummary.customersUpdated || 0}{' '}
              actualizados • Equipos: +{lastSyncSummary.equipmentsCreated || 0} nuevos /{' '}
              {lastSyncSummary.equipmentsUpdated || 0} actualizados ({lastSyncSummary.equipmentsOrphan || 0} sin
              cliente) • Problemas: +{lastSyncSummary.problemsCreated || 0} nuevos /{' '}
              {lastSyncSummary.problemsUpdated || 0} actualizados • Contratos y cobertura:{' '}
              {lastSyncSummary.snapshotsSaved || 0} equipos
              {lastSyncSummary.customersDeactivated ||
              lastSyncSummary.equipmentsDeactivated ||
              lastSyncSummary.problemsDeactivated
                ? ` • Dados de baja por inactivos: ${lastSyncSummary.customersDeactivated || 0} clientes, ${
                    lastSyncSummary.equipmentsDeactivated || 0
                  } equipos, ${lastSyncSummary.problemsDeactivated || 0} problemas`
                : ''}
              {lastSyncSummary.errors?.length ? ` • Avisos: ${lastSyncSummary.errors.join(' | ')}` : ''}
            </Typography>
          )}
        </Paper>
      )}

      {problems.length > 0 && (
        <>
          <Divider />
          <Box>
            <Typography variant='subtitle2' sx={{ fontWeight: 700, mb: 1.5 }}>
              Catálogo de Problemas Sincronizados ({problems.length})
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              {problems.slice(0, 18).map(p => (
                <CustomChip
                  key={p.id}
                  rounded
                  skin='light'
                  size='small'
                  color='secondary'
                  label={`${p.externalCode ? `[${p.externalCode}] ` : ''}${p.name}`}
                />
              ))}
            </Box>
          </Box>
        </>
      )}
    </Box>
  )
}

export default TenantErpSyncTab
