// ** Type Import
import { OwnerStateThemeType } from './'

// ** Util Imports
import { hexToRGBA } from 'src/@core/utils/hex-to-rgba'

const CHIP_COLORS = ['primary', 'secondary', 'success', 'error', 'warning', 'info'] as const

const Chip = () => {
  return {
    MuiChip: {
      styleOverrides: {
        root: ({ theme, ownerState }: OwnerStateThemeType) => ({
          fontWeight: 500,
          fontSize: theme.typography.body2.fontSize,
          ...(ownerState.size === 'medium' && {
            height: 30
          }),
          '&.MuiChip-rounded': {
            borderRadius: 4
          },

          // MUI 9 eliminó la clave labelSmall
          '&.MuiChip-sizeSmall .MuiChip-label': {
            paddingLeft: theme.spacing(2.5),
            paddingRight: theme.spacing(2.5)
          }
        }),
        outlined: ({ theme }: OwnerStateThemeType) => ({
          '&.MuiChip-colorDefault': {
            borderColor: `rgba(${theme.palette.customColors.mainChannel}, 0.2)`
          }
        }),
        deleteIcon: {
          width: 18,
          height: 18
        },
        avatar: ({ theme }: OwnerStateThemeType) => ({
          color: theme.palette.text.primary
        }),

        // MUI 9 eliminó las claves deletableColor*: el color se selecciona dentro de deletable
        deletable: ({ theme }: OwnerStateThemeType) =>
          Object.fromEntries(
            CHIP_COLORS.map(color => [
              `&.MuiChip-light.MuiChip-color${color.charAt(0).toUpperCase()}${color.slice(1)} .MuiChip-deleteIcon`,
              {
                color: hexToRGBA(theme.palette[color].main, 0.7),
                '&:hover': {
                  color: theme.palette[color].main
                }
              }
            ])
          )
      }
    }
  }
}

export default Chip
