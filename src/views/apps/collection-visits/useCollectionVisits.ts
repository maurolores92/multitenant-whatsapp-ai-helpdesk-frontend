// ** React Imports
import { useState } from 'react'

// ** Third Party Imports
import toast from 'react-hot-toast'

// ** Configs & Types
import api from 'src/configs/api'
import { getErrorMessage } from 'src/configs/apiErrorMessage'
import { useRemoteData } from 'src/hooks/useRemoteData'
import { CollectionVisit, CollectionVisitFormValues } from './types'
import { toVisitPayload } from './visitFormatters'

const fetchVisits = async (): Promise<CollectionVisit[]> => {
  try {
    const res = await api.get<CollectionVisit[]>('/collections/visits')

    return res.data ?? []
  } catch (error) {
    toast.error(getErrorMessage(error, 'No se pudo cargar la agenda de cobros'))

    return []
  }
}

/** Agenda de cobros de la empresa y la acción de gestionar una visita. */
export const useCollectionVisits = () => {
  const [isSaving, setIsSaving] = useState(false)
  const { data, isLoading, reload } = useRemoteData('collection-visits', fetchVisits)

  const updateVisit = async (id: string, values: CollectionVisitFormValues) => {
    setIsSaving(true)
    try {
      await api.patch(`/collections/visits/${id}`, toVisitPayload(values))
      toast.success('Visita de cobro actualizada')
      await reload()

      return true
    } catch (error) {
      toast.error(getErrorMessage(error, 'No se pudo actualizar la visita de cobro'))

      return false
    } finally {
      setIsSaving(false)
    }
  }

  return { visits: data ?? [], isLoading, isSaving, reload, updateVisit }
}
