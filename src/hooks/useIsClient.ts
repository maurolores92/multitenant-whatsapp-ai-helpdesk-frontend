// ** React Imports
import { useSyncExternalStore } from 'react'

const subscribeNoop = () => () => undefined

/**
 * true en el navegador y false en el render del servidor (y durante la hidratación),
 * para componentes que solo deben renderizarse en el cliente. Sin efecto ni setState.
 */
export const useIsClient = () =>
  useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  )
