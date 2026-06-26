import { Navigate, useLocation } from 'react-router-dom'
import { useMe } from '../hooks/useAuth'
import Spinner from './Spinner'

/** Gate routes that require an authenticated user. */
export default function ProtectedRoute({ children }) {
  const { data: user, isLoading } = useMe()
  const location = useLocation()

  if (isLoading) return <Spinner />
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />
  return children
}
