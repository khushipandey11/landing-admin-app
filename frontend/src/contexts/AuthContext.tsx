import { createContext, useCallback, useContext, useState } from 'react'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiUrl } from '../config'

interface User {
  id: number
  username: string
  email: string
}

interface AuthContextType {
  user: User | null
  login: (username: string, password: string) => Promise<void>
  signup: (username: string, email: string, password: string, passwordConfirm: string) => Promise<void>
  logout: () => void
  checkAuth: () => Promise<boolean>
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const navigate = useNavigate()

  // No auto-check on mount - user must login every time
  const checkAuth = useCallback(async () => {
    try {
      const response = await fetch(apiUrl('/auth/check/'), {
        credentials: 'include',
      })
      if (response.ok) {
        const data = await response.json()
        setUser(data.user)
        return true
      } else {
        setUser(null)
        return false
      }
    } catch (error) {
      setUser(null)
      return false
    }
  }, [])

  const login = async (username: string, password: string) => {
    try {
      console.log('Attempting login for:', username)
      
      // Get CSRF token from cookie
      const getCsrfToken = () => {
        const name = 'csrftoken'
        const cookies = document.cookie.split(';')
        for (let cookie of cookies) {
          const [key, value] = cookie.trim().split('=')
          if (key === name) return value
        }
        return null
      }
      
      // First, fetch CSRF token if we don't have one
      let csrfToken = getCsrfToken()
      if (!csrfToken) {
        console.log('No CSRF token found, fetching...')
        await fetch(apiUrl('/auth/csrf/'), {
          credentials: 'include',
        })
        csrfToken = getCsrfToken()
        console.log('CSRF token fetched:', csrfToken ? 'success' : 'failed')
      }
      
      const response = await fetch(apiUrl('/auth/login/'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(csrfToken && { 'X-CSRFToken': csrfToken }),
        },
        credentials: 'include',
        body: JSON.stringify({ username, password }),
      })

      console.log('Login response status:', response.status)

      if (!response.ok) {
        let errorMessage = 'Login failed'
        try {
          const errorData = await response.json()
          errorMessage = errorData.error || errorMessage
          console.error('Login error:', errorMessage)
        } catch (e) {
          // If response is not JSON, use status text
          errorMessage = response.statusText || `HTTP ${response.status}`
          console.error('Login error (non-JSON):', errorMessage)
        }
        throw new Error(errorMessage)
      }

      const data = await response.json()
      console.log('Login successful, user data:', data.user)
      
      // Set user state first - this will trigger re-render
      setUser(data.user)
      
      // Navigate immediately - ProtectedRoute will check session via checkAuth
      console.log('Navigating to dashboard...')
      navigate('/admin/dashboard', { replace: true })
    } catch (error) {
      console.error('Login exception:', error)
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new Error('Cannot connect to server. Please ensure the backend is running on http://localhost:8000')
      }
      throw error
    }
  }

  const signup = async (username: string, email: string, password: string, passwordConfirm: string) => {
    try {
      console.log('Attempting signup for:', username)
      
      // Get CSRF token from cookie
      const getCsrfToken = () => {
        const name = 'csrftoken'
        const cookies = document.cookie.split(';')
        for (let cookie of cookies) {
          const [key, value] = cookie.trim().split('=')
          if (key === name) return value
        }
        return null
      }
      
      // First, fetch CSRF token if we don't have one
      let csrfToken = getCsrfToken()
      if (!csrfToken) {
        console.log('No CSRF token found, fetching...')
        await fetch(apiUrl('/auth/csrf/'), {
          credentials: 'include',
        })
        csrfToken = getCsrfToken()
        console.log('CSRF token fetched:', csrfToken ? 'success' : 'failed')
      }
      
      const response = await fetch(apiUrl('/auth/signup/'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(csrfToken && { 'X-CSRFToken': csrfToken }),
        },
        credentials: 'include',
        body: JSON.stringify({ username, email, password, password_confirm: passwordConfirm }),
      })

      console.log('Signup response status:', response.status)

      if (!response.ok) {
        let errorMessage = 'Signup failed'
        try {
          const errorData = await response.json()
          errorMessage = errorData.error || errorMessage
          console.error('Signup error:', errorMessage)
        } catch (e) {
          errorMessage = response.statusText || `HTTP ${response.status}`
          console.error('Signup error (non-JSON):', errorMessage)
        }
        throw new Error(errorMessage)
      }

      const data = await response.json()
      console.log('Signup successful, user data:', data.user)
      
      // Set user state first - this will trigger re-render
      setUser(data.user)
      
      // Navigate to dashboard
      console.log('Navigating to dashboard...')
      navigate('/admin/dashboard', { replace: true })
    } catch (error) {
      console.error('Signup exception:', error)
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new Error('Cannot connect to server. Please ensure the backend is running on http://localhost:8000')
      }
      throw error
    }
  }

  const logout = async () => {
    // Clear user state immediately
    setUser(null)
    try {
      await fetch(apiUrl('/auth/logout/'), {
        method: 'POST',
        credentials: 'include',
      })
    } catch (error) {
      // Ignore errors on logout
    }
    navigate('/admin')
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        signup,
        logout,
        checkAuth,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

