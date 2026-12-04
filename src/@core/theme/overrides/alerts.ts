// ** Type Import
import { Theme } from '@mui/material/styles'
import { OwnerStateThemeType } from './'

// ** Util Import
import { hexToRGBA } from 'src/@core/utils/hex-to-rgba'

const ALERT_COLORS = ['success', 'info', 'warning', 'error'] as const

/** Arma un selector &.MuiAlert-color<Color> por cada color, con los estilos que devuelve buildStyles. */
const byAlertColor = (buildStyles: (main: string) => Record<string, unknown>) => (theme: Theme) =>
  Object.fromEntries(
    ALERT_COLORS.map(color => [
      `&.MuiAlert-color${color.charAt(0).toUpperCase()}${color.slice(1)}`,
      buildStyles(theme.palette[color].main)
    ])
  )

const Alert = () => {
  return {
    MuiAlert: {
      styleOverrides: {
        root: ({ theme }: OwnerStateThemeType) => ({
          fontWeight: 500,
          lineHeight: 1.467,
          alignItems: 'flex-start',
          padding: theme.spacing(1.25, 3.5),
          fontSize: theme.typography.body1.fontSize,
          '& .MuiAlertTitle-root': {
            marginBottom: theme.spacing(2.5)
          },
          '& a': {
            fontWeight: 700,
            color: 'inherit'
          }
        }),
        icon: ({ theme }: OwnerStateThemeType) => ({
          opacity: 1,
          fontSize: '1.125rem',
          padding: theme.spacing(1),
          borderRadius: theme.shape.borderRadius,
          margin: theme.spacing(1.75, 2.5, 1.75, 0),
          '& + .MuiAlert-message': {
            padding: theme.spacing(2.25, 0)
          },
          '& ~ .MuiAlert-action': {
            paddingTop: theme.spacing(1.75)
          }
        }),
        message: ({ theme }: OwnerStateThemeType) => ({
          padding: theme.spacing(1.75, 0)
        }),
        action: ({ theme }: OwnerStateThemeType) => ({
          paddingTop: theme.spacing(1.25),
          '& svg': {
            fontSize: '1rem'
          }
        }),

        // MUI 9 ya no aplica las claves compuestas (standardSuccess, outlinedError...): cada variante
        // selecciona el color con la clase MuiAlert-color*
        standard: ({ theme }: OwnerStateThemeType) => ({
          '& .MuiAlert-icon': {
            backgroundColor: theme.palette.background.paper
          },
          ...byAlertColor(main => ({
            color: main,
            backgroundColor: hexToRGBA(main, 0.16),
            '& .MuiAlertTitle-root': {
              color: main
            },
            '& .MuiAlert-icon': {
              color: main
            }
          }))(theme)
        }),
        outlined: ({ theme }: OwnerStateThemeType) => ({
          padding: theme.spacing(1, 3.25),
          ...byAlertColor(main => ({
            borderColor: main,
            color: main,
            '& .MuiAlertTitle-root': {
              color: main
            },
            '& .MuiAlert-icon': {
              color: theme.palette.common.white,
              backgroundColor: main
            }
          }))(theme)
        }),
        filled: ({ theme }: OwnerStateThemeType) => ({
          color: theme.palette.common.white,
          '& .MuiAlert-icon': {
            backgroundColor: theme.palette.common.white
          },
          ...byAlertColor(main => ({
            '& .MuiAlert-icon': {
              color: main
            }
          }))(theme)
        })
      }
    },
    MuiAlertTitle: {
      styleOverrides: {
        root: {
          marginTop: 0,
          lineHeight: 1.3334,
          fontSize: '1.125rem'
        }
      }
    }
  }
}

export default Alert
