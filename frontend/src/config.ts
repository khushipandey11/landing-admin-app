const DEFAULT_API_BASE_URL = 'http://localhost:8000/api'

const sanitizedBase = (() => {
  const fromEnv = import.meta.env.VITE_API_BASE_URL as string | undefined
  const raw = fromEnv && fromEnv.trim().length > 0 ? fromEnv : DEFAULT_API_BASE_URL
  return raw.endsWith('/') ? raw.slice(0, -1) : raw
})()

export const API_BASE_URL = sanitizedBase

export const apiUrl = (path = '') => {
  if (!path.startsWith('/')) {
    path = `/${path}`
  }
  return `${API_BASE_URL}${path}`
}

const mediaBase = (() => {
  if (API_BASE_URL.endsWith('/api')) {
    return API_BASE_URL.slice(0, -4)
  }
  if (API_BASE_URL.endsWith('/api/')) {
    return API_BASE_URL.slice(0, -5)
  }
  return API_BASE_URL
})()

export const mediaUrl = (path?: string | null) => {
  if (!path) return ''
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path
  }
  if (!path.startsWith('/')) {
    path = `/${path}`
  }
  return `${mediaBase}${path}`
}





