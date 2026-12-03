import DashboardLandingView from 'src/views/dashboard/DashboardLandingView'

const DashboardPage = () => <DashboardLandingView />

DashboardPage.acl = {
  action: 'read',
  subject: 'dashboard'
}

export default DashboardPage
