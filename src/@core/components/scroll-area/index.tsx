// ** MUI Imports
import Box from '@mui/material/Box'
import { styled } from '@mui/material/styles'

/**
 * Contenedor con scroll nativo y barra fina. Reemplaza a react-perfect-scrollbar, que no soporta React 19.
 * `overscrollBehavior: contain` cumple el papel de `wheelPropagation: false`: al llegar al borde,
 * la rueda no sigue desplazando la página de fondo.
 */
const ScrollArea = styled(Box)(({ theme }) => {
  const thumbColor = theme.palette.mode === 'light' ? 'rgba(93, 89, 108, 0.2)' : 'rgba(207, 211, 236, 0.3)'

  return {
    height: '100%',
    overflowY: 'auto',
    overflowX: 'hidden',
    overscrollBehavior: 'contain',
    scrollbarWidth: 'thin',
    scrollbarColor: `${thumbColor} transparent`,

    // Navegadores sin soporte de scrollbar-color (Safari anterior a 26)
    '&::-webkit-scrollbar': { width: 6 },
    '&::-webkit-scrollbar-thumb': { borderRadius: 20, background: thumbColor },
    '&::-webkit-scrollbar-track': { background: 'transparent' }
  }
})

export default ScrollArea
