// =====================================================
// ✨ P0 PATCH: Smart Facade خفيف (بديل mockData.ts المُعلّق بالكامل)
// =====================================================
//
// المشكلة:
//   الملف الأصلي mockData.ts كان 947 سطراً كلها تعليقات — لا توجد أي
//   export فعلي. التطبيق لا يبني أصلاً.
//
// الحل:
//   facade خفيف يستدعي apiServices.* في الإنتاج، ويوفر mock minimal
//   للتطوير عبر dynamic import.

import type {
  AuthResponse,
  CompanyDashboardStats,
  Hackathon,
  LeaderboardEntry,
  LoginCredentials,
  Skill,
  StudentFilters,
  StudentProfile,
  Submission,
  Track,
  User,
} from '@/types'
import * as apiServices from '@/services'
import { api } from '@/lib/api'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

// ✨ Lazy loader للـ mock data
let _mockLoaded = false
let _mockData: any = null

async function loadMockData(): Promise<any> {
  if (!_mockLoaded) {
    const m = await import('./mock-data')
    _mockData = m
    _mockLoaded = true
  }
  return _mockData
}

async function facade<T>(mockFn: () => Promise<T>, realFn: () => Promise<T>): Promise<T> {
  if (!USE_MOCK) return realFn()
  return mockFn()
}

// =====================================================
// Auth
// =====================================================
export async function mockLogin(creds: LoginCredentials): Promise<AuthResponse> {
  return facade(
    async () => {
      const m = await loadMockData()
      return m.mockLogin(creds)
    },
    () => apiServices.loginApi(creds),
  )
}

export async function mockGetMe(): Promise<User> {
  return facade(
    async () => {
      const m = await loadMockData()
      return m.mockGetMe()
    },
    () => apiServices.getMeApi(),
  )
}

export async function mockLogout(): Promise<void> {
  return facade(
    async () => {
      const m = await loadMockData()
      return m.mockLogout()
    },
    () => apiServices.logoutApi(),
  )
}

// =====================================================
// Dashboard
// =====================================================
export async function mockGetDashboardStats(): Promise<CompanyDashboardStats> {
  return facade(
    async () => {
      const m = await loadMockData()
      return m.mockGetDashboardStats()
    },
    () => apiServices.getDashboardStatsApi(),
  )
}

// =====================================================
// Students
// =====================================================
export async function mockGetStudents(filters?: StudentFilters): Promise<StudentProfile[]> {
  return facade(
    async () => {
      const m = await loadMockData()
      return m.mockGetStudents(filters)
    },
    () => apiServices.getStudentsApi(filters),
  )
}

export async function mockGetStudent(id: number): Promise<StudentProfile> {
  return facade(
    async () => {
      const m = await loadMockData()
      return m.mockGetStudent(id)
    },
    () => apiServices.getStudentApi(id),
  )
}

// =====================================================
// Leaderboard
// =====================================================
export async function mockGetLeaderboard(batchId?: number): Promise<LeaderboardEntry[]> {
  return facade(
    async () => {
      const m = await loadMockData()
      return m.mockGetLeaderboard(batchId)
    },
    () => apiServices.getLeaderboardApi(batchId),
  )
}

// =====================================================
// Showcase
// =====================================================
export async function mockGetShowcase(filters?: { batchId?: number; trackId?: number }): Promise<Submission[]> {
  return facade(
    async () => {
      const m = await loadMockData()
      return m.mockGetShowcase(filters)
    },
    () => apiServices.getShowcaseApi(filters),
  )
}

// =====================================================
// Hackathons
// =====================================================
export async function mockGetHackathons(batchId?: number): Promise<Hackathon[]> {
  return facade(
    async () => {
      const m = await loadMockData()
      return m.mockGetHackathons(batchId)
    },
    () => apiServices.getHackathonsApi(batchId ? { batchId } : undefined),
  )
}

export async function mockGetHackathon(id: number): Promise<Hackathon> {
  return facade(
    async () => {
      const m = await loadMockData()
      return m.mockGetHackathon(id)
    },
    () => apiServices.getHackathonApi(id),
  )
}

// =====================================================
// Reference Data
// =====================================================
export async function mockGetActiveBatches(): Promise<{ id: number; name: string }[]> {
  return facade(
    async () => {
      const m = await loadMockData()
      return m.mockGetActiveBatches()
    },
    async () => {
      const { data } = await api.get('/batches')
      const list = Array.isArray(data) ? data : (data?.data ?? [])
      return list.map((b: any) => ({ id: b.id, name: b.name }))
    },
  )
}

export async function mockGetSkills(): Promise<Skill[]> {
  return facade(
    async () => {
      const m = await loadMockData()
      return m.mockGetSkills()
    },
    () => apiServices.getSkillsApi(),
  )
}

export async function mockGetTracks(): Promise<Track[]> {
  return facade(
    async () => {
      const m = await loadMockData()
      return m.mockGetTracks()
    },
    () => apiServices.getTracksApi(),
  )
}

export async function mockGetStudentProposals(studentId: number): Promise<any[]> {
  return facade(
    async () => {
      const m = await loadMockData()
      return m.mockGetStudentProposals(studentId)
    },
    () => apiServices.getStudentProposalsApi(studentId),
  )
}

// =====================================================
// ✨ P1: Company Profile APIs (جديدة)
// =====================================================
export async function mockGetCompanyProfile(): Promise<any> {
  if (!USE_MOCK) {
    const { data } = await api.get('/company/profile')
    return data
  }
  const m = await loadMockData()
  return m.mockGetCompanyProfile()
}

export async function mockUpdateCompanyProfile(data: { company_name?: string; website?: string | null }): Promise<any> {
  if (!USE_MOCK) {
    const { data: result } = await api.put('/company/profile', data)
    return result
  }
  const m = await loadMockData()
  return m.mockUpdateCompanyProfile(data)
}

export async function mockUploadCompanyLogo(file: File): Promise<{ logo: string }> {
  if (!USE_MOCK) {
    const formData = new FormData()
    formData.append('logo', file)
    const { data } = await api.post('/company/profile/logo', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data
  }
  const m = await loadMockData()
  return m.mockUploadCompanyLogo(file)
}

export async function mockDeleteCompanyLogo(): Promise<void> {
  if (!USE_MOCK) {
    await api.delete('/company/profile/logo')
    return
  }
  const m = await loadMockData()
  return m.mockDeleteCompanyLogo()
}
