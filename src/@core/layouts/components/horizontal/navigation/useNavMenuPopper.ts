// ** React Imports
import { CSSProperties, useCallback, useEffect, useMemo, useRef, useState } from 'react'

// ** Third Party Imports
import { createPopper, Instance, Modifier, Placement } from '@popperjs/core'

interface NavMenuPopperState {
  styles: CSSProperties
  placement?: string
}

const INITIAL_STATE: NavMenuPopperState = { styles: { position: 'absolute', left: 0, top: 0 } }

/**
 * Posiciona el submenú del menú horizontal con @popperjs/core (reemplaza a react-popper,
 * que no soporta React 19). Popper calcula la posición y React aplica los estilos.
 */
export const useNavMenuPopper = (
  reference: HTMLElement | null,
  popper: HTMLElement | null,
  placement: Placement,
  offsetSkidding: number,
  offsetDistance: number
) => {
  const [state, setState] = useState<NavMenuPopperState>(INITIAL_STATE)
  const instanceRef = useRef<Instance | null>(null)

  const syncStateModifier = useMemo<Modifier<'syncState', object>>(
    () => ({
      name: 'syncState',
      enabled: true,
      phase: 'write',
      requires: ['computeStyles'],
      fn: ({ state: popperState }) => {
        setState({
          styles: popperState.styles.popper as CSSProperties,
          placement: popperState.attributes.popper?.['data-popper-placement'] as string | undefined
        })
      }
    }),
    []
  )

  useEffect(() => {
    if (!reference || !popper) return

    const instance = createPopper(reference, popper, {
      placement,
      modifiers: [
        { name: 'offset', options: { offset: [offsetSkidding, offsetDistance] } },
        { name: 'flip', enabled: true },
        { name: 'applyStyles', enabled: false },
        syncStateModifier
      ]
    })
    instanceRef.current = instance

    return () => {
      instance.destroy()
      instanceRef.current = null
    }
  }, [reference, popper, placement, offsetSkidding, offsetDistance, syncStateModifier])

  const update = useCallback(() => {
    instanceRef.current?.update()
  }, [])

  return { styles: state.styles, placement: state.placement, update }
}
