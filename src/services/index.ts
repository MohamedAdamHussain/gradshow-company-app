// =====================================================
// Company App — Real API Services
// =====================================================
// تتصل بـ Laravel Backend عبر endpoints:
//   GET /company/students
//   GET /company/students/{id}
//   GET /company/leaderboard
//   GET /company/showcase
//   GET /company/hackathons
//   GET /company/hackathons/{id}
//   GET /auth/me
//   POST /auth/login
//   POST /auth/logout
//
// ✨ ملاحظة: تحويل snake_case → camelCase تلقائياً
// =====================================================

import { api, extractPaginatedData } from '@/lib/api'
import {
  transformToCamelCase,
  transformUser,
  transformAuthResponse,
  transformStudentProfile,
  transformSubmission,
} from '@/lib/transforms'
import type {
  AuthResponse,
  CompanyDashboardStats,
  Hackathon,
  LeaderboardEntry,
  LoginCredentials,
  StudentFilters,
  StudentProfile,
  Submission,
  User,
} from '@/types'

// ============== AUTH ==============

export async function loginApi(creds: LoginCredentials): Promise<AuthResponse> {
  const { data } = await api.post('/auth/login', creds)
  return transformAuthResponse(data)
}

export async function getMeApi(): Promise<User> {
  const { data } = await api.get('/auth/me')
  return transformUser(data)
}

export async function logoutApi(): Promise<void> {
  try {
    await api.post('/auth/logout')
  } catch {
    // silent — حتى لو فشل الـ token نكمل من الواجهة
  }
}

// ============== DASHBOARD ==============

export async function getDashboardStatsApi(): Promise<CompanyDashboardStats> {
  const { data } = await api.get('/company/dashboard/stats')
  // ✨ FIX: الـ backend يُرجِع snake_case (top_average_score, total_students, ...)
  // لازم تحويل camelCase عشان stats.topAverageScore ما تكونش undefined
  // (وإلا .toFixed(1) في DashboardPage تنفجر في الإنتاج)
  return transformToCamelCase<CompanyDashboardStats>(data)
}

// ============== STUDENTS (للقراءة فقط) ==============

export async function getStudentsApi(filters?: StudentFilters): Promise<StudentProfile[]> {
  const { data } = await api.get('/company/students', {
    params: {
      batch_id: filters?.batchId,
      track_id: filters?.trackId,
      min_score: filters?.minScore,
      search: filters?.search,
      sort: filters?.sort,
    },
  })
  const list = extractPaginatedData<any>(data)
  return list.map((s) => transformStudentProfile(s))
}

export async function getStudentApi(studentProfileId: number): Promise<StudentProfile> {
  const { data } = await api.get(`/company/students/${studentProfileId}`)
  // ✨ البيانات تأتي بصيغة { profile: {...}, submissions: [...] }
  // ندمجهم في كائن StudentProfile واحد
  const transformed = transformStudentProfile(data.profile ?? data)

  // ✨ TEAM EVALUATION: معالجة submissions (تشمل team_members + my_contribution)
  if (data.submissions) {
    transformed.submissions = (data.submissions as any[]).map((s) => transformSubmission(s))
  }

  // ✨ cv_url يُعالَج بشكل خاص (يُحوَّل من cv_path في الـ backend)
  if (data.profile?.cv_url) {
    transformed.cvUrl = data.profile.cv_url
  } else if (data.cv_url) {
    transformed.cvUrl = data.cv_url
  }

  return transformed
}

// ============== LEADERBOARD ==============

export async function getLeaderboardApi(batchId?: number): Promise<LeaderboardEntry[]> {
  const { data } = await api.get('/company/leaderboard', {
    params: batchId ? { batch_id: batchId } : undefined,
  })
  const list = extractPaginatedData<any>(data)
  return list.map((entry) => ({
    rank: entry.rank,
    student: {
      // ✨ FIX: الـ backend يُرجِع id=user_id و student_profile_id منفصلاً.
      //   - showStudent يتوقع profile id (route-model binding على student_profiles)
      //   - studentProposals يتوقع user_id (where('user_id', ...))
      //   لذا نضع profile id في id (للتنقل) و user id في userId.
      id: entry.student_profile_id ?? entry.id,
      userId: entry.id,
      name: entry.name,
      avatar: entry.avatar,
      tagline: entry.tagline,
      githubUrl: entry.github_url ?? null,
      linkedinUrl: entry.linkedin_url ?? null,
      bio: null,
      portfolioUrl: null,
      cvPath: null,
      featuredProjectId: null,
      tracks: [],
    } as StudentProfile,
    averageScore: entry.avg_score ?? entry.average_score ?? 0,
    acceptedCount: entry.accepted_count ?? 0,
    totalSubmissions: 0,
    trend: null,
    trendValue: null,
  }))
}

// ============== SHOWCASE ==============

export async function getShowcaseApi(filters?: {
  batchId?: number
  trackId?: number
}): Promise<Submission[]> {
  const { data } = await api.get('/company/showcase', {
    params: {
      batch_id: filters?.batchId,
      track_id: filters?.trackId,
    },
  })
  const list = extractPaginatedData<any>(data)
  // ✨ TEAM EVALUATION: transformSubmission يدعم team_members + my_contribution
  return list.map((s) => transformSubmission(s))
}

// ============== HACKATHONS ==============

export async function getHackathonsApi(filters?: { batchId?: number }): Promise<Hackathon[]> {
  const { data } = await api.get('/company/hackathons', {
    params: filters?.batchId ? { batch_id: filters.batchId } : undefined,
  })
  const list = extractPaginatedData<any>(data)
  return list.map((h) => transformToCamelCase<Hackathon>(h))
}

export async function getHackathonApi(id: number): Promise<Hackathon> {
  const { data } = await api.get(`/hackathons/${id}`)
  return transformToCamelCase<Hackathon>(data)
}

// ============== BATCHES (للفلترة) ==============

export async function getActiveBatchesApi(): Promise<{ id: number; name: string }[]> {
  const { data } = await api.get('/batches/active')
  return data
}

// ============== SKILLS & TRACKS (للفلترة) ==============

export async function getSkillsApi() {
  const { data } = await api.get('/skills')
  return extractPaginatedData<any>(data).map((s) => transformToCamelCase<any>(s))
}

export async function getTracksApi() {
  const { data } = await api.get('/tracks')
  return extractPaginatedData<any>(data).map((t) => transformToCamelCase<any>(t))
}

// ============== FEATURE PROPOSALS (للشركة — المقبولة فقط) ==============

export async function getStudentProposalsApi(studentId: number): Promise<any[]> {
  const { data } = await api.get(`/company/students/${studentId}/proposals`)
  const list = Array.isArray(data) ? data : (data?.data ?? [])
  return list.map((p: any) => transformToCamelCase<any>(p))
}
