// ** React Imports
import { useState } from 'react'

// ** Third Party Imports
import toast from 'react-hot-toast'

// ** Configs, Helpers & Types
import api from 'src/configs/api'
import { getErrorMessage } from 'src/configs/apiErrorMessage'
import { AccountingClientsImportResult } from './types'

export const MAX_IMPORT_FILE_MB = 5

/** Subida del Excel de Clientes Contadores y resultado de la importación. */
export const useAccountingClientsImport = (onImported: () => void) => {
  const [file, setFile] = useState<File | null>(null)
  const [isImporting, setIsImporting] = useState(false)
  const [result, setResult] = useState<AccountingClientsImportResult | null>(null)

  const selectFile = (selected: File | null) => {
    setResult(null)
    if (selected && !selected.name.toLowerCase().endsWith('.xlsx')) {
      toast.error('Solo se aceptan archivos Excel .xlsx')

      return
    }
    if (selected && selected.size > MAX_IMPORT_FILE_MB * 1024 * 1024) {
      toast.error(`El archivo supera los ${MAX_IMPORT_FILE_MB} MB`)

      return
    }
    setFile(selected)
  }

  const importFile = async () => {
    if (!file) return
    setIsImporting(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await api.post<AccountingClientsImportResult>('/accounting-clients/import', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setResult(res.data)
      toast.success(`Importación lista: ${res.data.created} nuevos, ${res.data.updated} actualizados`)
      onImported()
    } catch (error) {
      toast.error(getErrorMessage(error, 'No se pudo importar el Excel'))
    } finally {
      setIsImporting(false)
    }
  }

  const reset = () => {
    setFile(null)
    setResult(null)
  }

  return { file, selectFile, isImporting, result, importFile, reset }
}
