// ** React Imports
import { useMemo, useState } from 'react'

// ** Third Party Imports
import toast from 'react-hot-toast'

// ** Configs & Types
import api from 'src/configs/api'
import { getErrorMessage } from 'src/configs/apiErrorMessage'
import { VipContactFormValues, VipContactItem } from './types'
import { useRemoteData } from 'src/hooks/useRemoteData'

const matchesSearch = (contact: VipContactItem, search: string) => {
  const term = search.trim().toLowerCase()
  if (!term) return true
  const digits = term.replace(/\D/g, '')

  return contact.name.toLowerCase().includes(term) || (digits !== '' && contact.phone.includes(digits))
}

const fetchVipContacts = async (): Promise<VipContactItem[]> => {
  try {
    const res = await api.get('/vip-contacts')

    return Array.isArray(res.data) ? res.data : []
  } catch (error) {
    toast.error(getErrorMessage(error, 'No se pudo cargar el listado de Clientes VIP'))

    return []
  }
}

/**
 * Listado de Clientes VIP de Soporte Técnico (la IA no les responde) y sus acciones.
 * La lista es corta: se carga completa y se filtra en el navegador.
 */
export const useVipContacts = () => {
  const [contacts, setContacts] = useState<VipContactItem[]>([])
  const [search, setSearch] = useState('')
  const { isLoading, reload: loadContacts } = useRemoteData('vip-contacts', fetchVipContacts, setContacts)

  const filteredContacts = useMemo(() => contacts.filter(c => matchesSearch(c, search)), [contacts, search])

  const saveContact = async (values: VipContactFormValues, editing: VipContactItem | null) => {
    try {
      if (editing) {
        await api.patch(`/vip-contacts/${editing.id}`, values)
        toast.success('Cliente VIP actualizado')
      } else {
        await api.post('/vip-contacts', values)
        toast.success('Cliente VIP agregado')
      }
      await loadContacts()

      return true
    } catch (error) {
      toast.error(getErrorMessage(error, 'No se pudo guardar el Cliente VIP'))

      return false
    }
  }

  const toggleStatus = async (contact: VipContactItem) => {
    const isActive = !contact.isActive
    try {
      await api.patch(`/vip-contacts/${contact.id}/status`, { isActive })
      setContacts(prev => prev.map(c => (c.id === contact.id ? { ...c, isActive } : c)))
      toast.success(isActive ? `${contact.name}: la IA no le responderá` : `${contact.name}: la IA vuelve a responderle`)
    } catch (error) {
      toast.error(getErrorMessage(error, 'No se pudo cambiar el estado del Cliente VIP'))
    }
  }

  const deleteContact = async (contact: VipContactItem) => {
    try {
      await api.delete(`/vip-contacts/${contact.id}`)
      toast.success('Cliente VIP eliminado')
      await loadContacts()

      return true
    } catch (error) {
      toast.error(getErrorMessage(error, 'No se pudo eliminar el Cliente VIP'))

      return false
    }
  }

  return {
    contacts: filteredContacts,
    isLoading,
    search,
    setSearch,
    saveContact,
    toggleStatus,
    deleteContact
  }
}
