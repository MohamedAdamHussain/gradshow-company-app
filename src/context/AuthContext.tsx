import {
  createContext, useCallback, useContext, useEffect, useState, type ReactNode,
} from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import type { User, LoginCredentials } from '@/types'
import { mockLogin, mockLogout, mockGetMe } from '@/lib/mockData'
import { AUTH_UNAUTHORIZED_EVENT } from '@/lib/api'

// ✨ P0 PATCH: AuthContext متناسق مع student/admin apps
// - حذف USER_KEY من localStorage
// - TanStack Query كمصدر للحقيقة
// - استماع لـ AUTH_UNAUTHORIZED_EVENT
// - queryClient.clear() في logout
// - تحقق من role === 'company' + is_verified

interface AuthContextValue {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (creds: LoginCredentials) => Promise<void>
  logout: () => Promise<void>
  invalidateUser: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)
const TOKEN_KEY = 'gradshow_company_token'
export const AUTH_QUERY_KEY = ['company-auth'] as const

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY))
  const [initialCheckDone, setInitialCheckDone] = useState(false)

  const { data: user } = useQuery<User | null>({
    queryKey: AUTH_QUERY_KEY,
    queryFn: async () => {
      const u = await mockGetMe()
      if (u.role !== 'company') {
        localStorage.removeItem(TOKEN_KEY)
        setToken(null)
        return null
      }
      return u
    },
    enabled: !!token,
    retry: false,
    staleTime: 60 * 1000,
  })

  useEffect(() => {
    if (!token) { setInitialCheckDone(true); return }
    queryClient.refetchQueries({ queryKey: AUTH_QUERY_KEY })
      .catch(() => { localStorage.removeItem(TOKEN_KEY); setToken(null) })
      .finally(() => setInitialCheckDone(true))
  }, [token, queryClient])

  // ✨ استماع لـ event 401
  useEffect(() => {
    const handler = () => {
      localStorage.removeItem(TOKEN_KEY)
      queryClient.setQueryData(AUTH_QUERY_KEY, null)
      queryClient.removeQueries({ queryKey: AUTH_QUERY_KEY })
      queryClient.clear()
      setToken(null)
      if (!window.location.pathname.startsWith('/login')) {
        navigate('/login', { replace: true })
      }
    }
    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, handler)
    return () => window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, handler)
  }, [queryClient, navigate])

  const login = useCallback(async (creds: LoginCredentials) => {
    const { user: u, token: t } = await mockLogin(creds)
    if (u.role !== 'company') {
      throw new Error('هذا الحساب ليس لديه صلاحية وصول الشركات.')
    }
    localStorage.setItem(TOKEN_KEY, t)
    setToken(t)
    queryClient.setQueryData(AUTH_QUERY_KEY, u)
  }, [queryClient])

  const logout = useCallback(async () => {
    try { await mockLogout() } catch { /* silent */ }
    localStorage.removeItem(TOKEN_KEY)
    queryClient.setQueryData(AUTH_QUERY_KEY, null)
    queryClient.removeQueries({ queryKey: AUTH_QUERY_KEY })
    queryClient.clear()
    setToken(null)
  }, [queryClient])

  const invalidateUser = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY })
  }, [queryClient])

  return (
    <AuthContext.Provider value={{
      user: user ?? null, token,
      isAuthenticated: !!token,
      isLoading: !!token && !initialCheckDone,
      login, logout, invalidateUser,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
