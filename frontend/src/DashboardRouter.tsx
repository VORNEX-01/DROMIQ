import { useLocation } from 'react-router-dom'
import { DashboardLayout, LoginPage } from './Dashboard'

export default function DashboardRouter() {
  const location = useLocation()
  if (location.pathname.endsWith('/login')) return <LoginPage />
  return <DashboardLayout />
}
