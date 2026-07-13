import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'

// In production this would be Laravel backend URL
const API_BASE_URL = import.meta.env.VITE_API_URL ?? '/api'

// ✨ FIX: لا نحتاج withCredentials — نستخدم Bearer Token (وليس cookie auth)
// إزالته تقلّل preflight CORS requests بلا داعٍ
export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})

// Request interceptor: attach Sanctum token
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('gradshow_company_token')
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error),
)

// ✨ P0 PATCH: event-based 401 handling (متناسق مع باقي التطبيقات)
export const AUTH_UNAUTHORIZED_EVENT = 'gradshow:company-auth-unauthorized'

// Response interceptor: handle auth errors + extract Laravel error messages
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string; errors?: Record<string, string[]>; reason?: string }>) => {
    const status = error.response?.status

    // ✨ 401 Unauthorized → أطلِق event بدل window.location.href
    if (status === 401) {
      localStorage.removeItem('gradshow_company_token')
      if (!window.location.pathname.startsWith('/login')) {
        window.dispatchEvent(new CustomEvent(AUTH_UNAUTHORIZED_EVENT))
      }
    }

    // ✨ 403 Forbidden → نترك البيانات للصفحة تعالجها (company_not_verified)
    if (status === 403) {
      const msg = error.response?.data?.message ?? 'غير مصرح'
      console.warn('🔒 403 Forbidden:', msg)
    }

    // ✨ 419 CSRF → رسالة واضحة
    if (status === 419) {
      error.message = 'انتهت صلاحية الجلسة. حدّث الصفحة وحاول مرة أخرى'
    }

    // ✨ 500+ Server Error → رسالة واضحة
    if (status && status >= 500) {
      console.error('🚨 Server Error:', status, error.response?.data)
      error.message = 'خطأ في الخادم. يرجى المحاولة لاحقاً'
    }

    // Enhance error with Laravel message if available
    const laravelMessage = error.response?.data?.message
    const validationErrors = error.response?.data?.errors

    if (laravelMessage) {
      error.message = laravelMessage
    }

    // Attach validation errors for forms to use
    if (validationErrors) {
      ;(error as any).validationErrors = validationErrors
      // First validation error as main message
      const firstError = Object.values(validationErrors)[0]?.[0]
      if (firstError) {
        error.message = firstError
      }
    }

    // ✨ Network Error (no response — CORS or server down)
    if (!error.response && error.request) {
      error.message = 'تعذّر الاتصال بالخادم. تحقق من اتصالك بالإنترنت'
    }

    return Promise.reject(error)
  },
)

// =====================================================
// Helpers for Laravel pagination responses
// =====================================================

/**
 * Laravel paginate returns: { data: [], links: {}, meta: { current_page, ... } }
 * This helper extracts just the data array.
 */
export function extractPaginatedData<T>(response: unknown): T[] {
  if (Array.isArray(response)) return response
  if (response && typeof response === 'object' && 'data' in response) {
    const data = (response as { data: T[] | T }).data
    return Array.isArray(data) ? data : []
  }
  return []
}

/**
 * ✨ extract full paginated response (data + meta)
 */
export interface PaginationMeta {
  current_page: number
  last_page: number
  per_page: number
  total: number
  from: number | null
  to: number | null
}

export interface PaginatedResponse<T> {
  data: T[]
  meta: PaginationMeta
}

export function extractPaginated<T>(response: unknown): PaginatedResponse<T> {
  if (Array.isArray(response)) {
    return {
      data: response,
      meta: {
        current_page: 1,
        last_page: 1,
        per_page: response.length,
        total: response.length,
        from: response.length > 0 ? 1 : null,
        to: response.length > 0 ? response.length : null,
      },
    }
  }

  if (response && typeof response === 'object' && 'data' in response) {
    const obj = response as { data: T[]; meta?: PaginationMeta }
    return {
      data: Array.isArray(obj.data) ? obj.data : [],
      meta: obj.meta ?? {
        current_page: 1,
        last_page: 1,
        per_page: 20,
        total: 0,
        from: null,
        to: null,
      },
    }
  }

  return {
    data: [],
    meta: { current_page: 1, last_page: 1, per_page: 20, total: 0, from: null, to: null },
  }
}
