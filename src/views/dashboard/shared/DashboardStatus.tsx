// ** MUI Imports
import Box from '@mui/material/Box'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'

interface Props {
  isLoading: boolean
  error: string
  onRetry: () => void
}

/** Carga inicial o error del dashboard. */
const DashboardStatus = ({ isLoading, error, onRetry }: Props) => {
  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress size={36} />
      </Box>
    )
  }

  return (
    <Alert
      severity='error'
      action={
        <Button color='inherit' size='small' onClick={onRetry}>
          Reintentar
        </Button>
      }
    >
      {error}
    </Alert>
  )
}

export default DashboardStatus
