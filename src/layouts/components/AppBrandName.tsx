// ** MUI Imports
import Box, { BoxProps } from '@mui/material/Box'
import Typography, { TypographyProps } from '@mui/material/Typography'

// ** Config
import themeConfig from 'src/configs/themeConfig'

interface AppBrandNameProps {
  variant?: TypographyProps['variant']
  sx?: BoxProps['sx']
}

/** Nombre del sistema con la empresa debajo: "HelpDesk" / "by: HelpCopies SRL". */
const AppBrandName = ({ variant = 'h4', sx }: AppBrandNameProps) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', minWidth: 0, ...sx }}>
    <Typography variant={variant} noWrap sx={{ fontWeight: 700, lineHeight: 1.2 }}>
      {themeConfig.templateName}
    </Typography>
    <Typography variant='caption' noWrap sx={{ color: 'text.secondary', lineHeight: 1.3 }}>
      {`by: ${themeConfig.companyName}`}
    </Typography>
  </Box>
)

export default AppBrandName
