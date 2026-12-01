import axios from 'axios'
import { setServiceSuspended } from '../composables/useServiceStatus'

const TOKEN_KEY = 'apartadock_token'

export function getApiBaseUrl() {
  return import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3333/api/v1'
}

function readToken() {
  if (typeof window === 'undefined') {
    return null
  }

  const token = localStorage.getItem(TOKEN_KEY)
  if (!token || token === 'undefined' || token === 'null') {
    return null
  }

  return token
}

export const api = axios.create({
  baseURL: getApiBaseUrl(),
  headers: {
    Accept: 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = readToken()

  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`)
  }

  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 503 && error.response.data?.code === 'SERVICE_SUSPENDED') {
      setServiceSuspended(true)
    }

    return Promise.reject(error)
  }
)

export async function checkServiceStatus() {
  try {
    await api.get('/status')
    setServiceSuspended(false)
  } catch {
    // El interceptor marca la suspensión; otros errores (red, etc.) se ignoran.
  }
}
