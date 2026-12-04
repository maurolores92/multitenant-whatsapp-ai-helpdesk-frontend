import CompaniesView from 'src/views/apps/companies/CompaniesView'

const CompaniesPage = () => {
  return <CompaniesView />
}

// Todo usuario con módulos habilitados ve los suyos; la configuración de cada módulo es solo del superadmin
CompaniesPage.acl = {
  action: 'read',
  subject: 'companies'
}

export default CompaniesPage
