// ** React Imports
import { Fragment, useState } from 'react'

// ** MUI Imports
import Box from '@mui/material/Box'
import Table from '@mui/material/Table'
import Collapse from '@mui/material/Collapse'
import TableRow from '@mui/material/TableRow'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableHead from '@mui/material/TableHead'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import TableContainer from '@mui/material/TableContainer'

// ** Custom Components
import Icon from 'src/@core/components/icon'

// ** Helpers & Types
import { DebtorInvoice } from './types'
import { formatExactAmount, formatShortDate } from './debtorFormatters'

const InvoiceItems = ({ invoice }: { invoice: DebtorInvoice }) =>
  invoice.items.length === 0 ? (
    <Typography variant='body2' sx={{ color: 'text.secondary', py: 2 }}>
      El comprobante no tiene ítems registrados.
    </Typography>
  ) : (
    <Table size='small'>
      <TableHead>
        <TableRow>
          <TableCell>Artículo</TableCell>
          <TableCell align='right'>Cantidad</TableCell>
          <TableCell align='right'>Precio unitario</TableCell>
          <TableCell align='right'>Desc.</TableCell>
          <TableCell align='right'>Importe</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {invoice.items.map((item, index) => (
          <TableRow key={`${item.code}-${index}`}>
            <TableCell>
              <Typography variant='body2'>{item.description || item.code}</Typography>
              {item.description && (
                <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                  {item.code}
                </Typography>
              )}
            </TableCell>
            <TableCell align='right'>{item.quantity.toLocaleString('es-AR')}</TableCell>
            <TableCell align='right'>{formatExactAmount(item.unitPrice)}</TableCell>
            <TableCell align='right'>{item.discountPercent ? `${item.discountPercent}%` : '—'}</TableCell>
            <TableCell align='right'>{formatExactAmount(item.netAmount)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )

/** Lo que falta cobrar del comprobante o, si es negativo, el saldo a favor del cliente. */
const PendingAmount = ({ value }: { value: number }) =>
  value < 0 ? (
    <Box component='span' sx={{ color: 'success.main' }}>
      A favor {formatExactAmount(-value)}
    </Box>
  ) : (
    formatExactAmount(value)
  )

/**
 * Comprobantes que forman el saldo de una empresa: facturas pendientes y saldos a favor del cliente (pagos de
 * más, recibos o notas de crédito sin aplicar). Cada uno se despliega para ver sus ítems.
 */
const DebtorInvoicesTable = ({ invoices }: { invoices: DebtorInvoice[] }) => {
  const [expanded, setExpanded] = useState<string | null>(null)

  if (invoices.length === 0) {
    return (
      <Typography variant='body2' sx={{ color: 'text.secondary' }}>
        Sin facturas pendientes: el saldo puede venir de otros movimientos de la cuenta corriente.
      </Typography>
    )
  }

  return (
    <TableContainer sx={{ border: theme => `1px solid ${theme.palette.divider}`, borderRadius: 1 }}>
      <Table size='small'>
        <TableHead>
          <TableRow>
            <TableCell sx={{ width: 48 }} />
            <TableCell>Comprobante</TableCell>
            <TableCell>Emisión</TableCell>
            <TableCell>Vencimiento</TableCell>
            <TableCell align='right'>Importe</TableCell>
            <TableCell align='right'>Pagado</TableCell>
            <TableCell align='right'>Pendiente</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {invoices.map(invoice => {
            const key = `${invoice.voucherType}-${invoice.voucherNumber}`
            const isOpen = expanded === key

            return (
              <Fragment key={key}>
                <TableRow hover sx={{ '& > td': { borderBottom: isOpen ? 'none' : undefined } }}>
                  <TableCell>
                    <IconButton
                      size='small'
                      aria-label={isOpen ? 'Ocultar ítems' : 'Ver ítems'}
                      aria-expanded={isOpen}
                      onClick={() => setExpanded(isOpen ? null : key)}
                    >
                      <Icon icon={isOpen ? 'tabler:chevron-up' : 'tabler:chevron-down'} fontSize='1rem' />
                    </IconButton>
                  </TableCell>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>
                    {invoice.voucherType} {invoice.voucherNumber}
                  </TableCell>
                  <TableCell>{formatShortDate(invoice.issuedAt)}</TableCell>
                  <TableCell>{formatShortDate(invoice.dueAt)}</TableCell>
                  <TableCell align='right'>{formatExactAmount(invoice.amount)}</TableCell>
                  <TableCell align='right'>{formatExactAmount(invoice.paidAmount)}</TableCell>
                  <TableCell align='right' sx={{ fontWeight: 600 }}>
                    <PendingAmount value={invoice.pendingAmount} />
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell colSpan={7} sx={{ py: 0, ...(isOpen ? {} : { borderBottom: 'none' }) }}>
                    <Collapse in={isOpen} unmountOnExit>
                      <Box sx={{ py: 2, pl: 6 }}>
                        <InvoiceItems invoice={invoice} />
                      </Box>
                    </Collapse>
                  </TableCell>
                </TableRow>
              </Fragment>
            )
          })}
        </TableBody>
      </Table>
    </TableContainer>
  )
}

export default DebtorInvoicesTable
