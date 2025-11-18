import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, checkAuth } = useAuth()
  const [checking, setChecking] = useState(true)
  const [authenticated, setAuthenticated] = useState(false)

  useEffect(() => {
    const verifyAuth = async () => {
      console.log('ProtectedRoute: Checking authentication...')
      const isAuth = await checkAuth()
      console.log('ProtectedRoute: Authentication result:', isAuth)
      setAuthenticated(isAuth)
      setChecking(false)
    }
    verifyAuth()
  }, [checkAuth])

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mb-4 text-lg text-slate-600">Checking authentication...</div>
        </div>
      </div>
    )
  }

  // Check both state and session verification
  if (!authenticated && !isAuthenticated) {
    return <Navigate to="/admin" replace />
  }

  return <>{children}</>
}

