import TechnicalDashboardView from 'src/views/dashboard/technical/TechnicalDashboardView'

const TechnicalDashboardPage = () => <TechnicalDashboardView />

TechnicalDashboardPage.acl = {
  action: 'read',
  subject: 'technical-dashboard'
}

export default TechnicalDashboardPage
