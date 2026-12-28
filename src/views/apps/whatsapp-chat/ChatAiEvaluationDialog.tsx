// ** MUI Imports
import Box from '@mui/material/Box'
import Alert from '@mui/material/Alert'
import Stack from '@mui/material/Stack'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import Typography from '@mui/material/Typography'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import CircularProgress from '@mui/material/CircularProgress'

// ** Helpers & Types
import { describeEvaluationAction, describeProposedTicket } from './chatAiEvaluation'
import { ChatAiEvaluationState } from './useChatAiEvaluation'

interface Props {
  evaluation: ChatAiEvaluationState
  customerName: string
}

/** Resultado de "Evaluar chat con IA": el operador ve el ticket propuesto y decide si se crea. */
const ChatAiEvaluationDialog = ({ evaluation, customerName }: Props) => {
  const { open, isEvaluating, isConfirming, preview, error } = evaluation
  const action = preview ? describeEvaluationAction(preview) : null

  return (
    <Dialog open={open} onClose={evaluation.close} maxWidth='sm' fullWidth>
      <DialogTitle>Evaluar chat con IA · {customerName}</DialogTitle>
      <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <Alert severity='info' sx={{ py: 0.5 }}>
          La IA relee la conversación y propone el ticket que haya faltado. No se le envía nada al cliente y el chat
          queda como está.
        </Alert>

        {isEvaluating && (
          <Stack direction='row' spacing={2} sx={{ alignItems: 'center', py: 3, justifyContent: 'center' }}>
            <CircularProgress size={22} />
            <Typography variant='body2'>La IA está leyendo el chat...</Typography>
          </Stack>
        )}

        {error && <Alert severity='error'>{error}</Alert>}

        {preview && action && (
          <>
            <Typography variant='h6'>{action.title}</Typography>
            {preview.action === 'NONE' ? (
              <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                {preview.explanation || 'No encontró un pedido o problema sin derivar.'}
              </Typography>
            ) : (
              preview.ticket && (
                <Stack spacing={2}>
                  {preview.existingTicket && (
                    <Typography variant='body2'>
                      Ticket abierto: <strong>{preview.existingTicket.title}</strong>
                    </Typography>
                  )}
                  <Typography variant='body2'>
                    <strong>{preview.ticket.reason}</strong>
                  </Typography>
                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                      gap: 2
                    }}
                  >
                    {describeProposedTicket(preview.ticket).map(row => (
                      <Box key={row.label}>
                        <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                          {row.label}
                        </Typography>
                        <Typography variant='body2'>{row.value}</Typography>
                      </Box>
                    ))}
                  </Box>
                  <Box>
                    <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                      Diagnóstico
                    </Typography>
                    <Typography variant='body2' sx={{ whiteSpace: 'pre-line' }}>
                      {preview.ticket.diagnosticSummary}
                    </Typography>
                  </Box>
                </Stack>
              )
            )}
          </>
        )}
      </DialogContent>
      <DialogActions sx={{ p: 4, gap: 2 }}>
        <Button onClick={evaluation.close} color='secondary' variant='tonal'>
          {action?.confirmLabel ? 'Cancelar' : 'Cerrar'}
        </Button>
        {(error || preview?.action === 'NONE') && (
          <Button onClick={evaluation.evaluate} variant='outlined' disabled={isEvaluating}>
            Volver a evaluar
          </Button>
        )}
        {action?.confirmLabel && (
          <Button onClick={evaluation.confirm} variant='contained' disabled={isConfirming}>
            {isConfirming ? 'Guardando...' : action.confirmLabel}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  )
}

export default ChatAiEvaluationDialog
