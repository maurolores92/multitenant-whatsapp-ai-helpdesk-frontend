// ** Next Import
import Link from 'next/link'

// ** MUI Imports
import Box from '@mui/material/Box'
import { styled } from '@mui/material/styles'
import Typography from '@mui/material/Typography'

// ** Config
import brand from 'src/configs/brand'
import themeConfig from 'src/configs/themeConfig'

const StyledCompanyName = styled(Link)(({ theme }) => ({
  fontWeight: 500,
  textDecoration: 'none',
  color: `${theme.palette.primary.main} !important`
}))

const FooterContent = () => {
  const { company } = brand
  const year = new Date().getFullYear()

  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
      <Typography sx={{ mr: 2, display: 'flex', flexWrap: 'wrap', alignItems: 'center', color: 'text.secondary' }}>
        {company
          ? `© ${year}, Todos los derechos reservados. Hecho por: `
          : `© ${year} ${themeConfig.templateName}. Demo con datos inventados.`}
        {company && (
          <Typography
            sx={{ ml: 1 }}
            target='_blank'
            rel='noopener noreferrer'
            href={company.url}
            component={StyledCompanyName}
          >
            {company.name}
          </Typography>
        )}
      </Typography>
    </Box>
  )
}

export default FooterContent
