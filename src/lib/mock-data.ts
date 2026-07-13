// =====================================================
// Company App — Mock Data (للتطوير فقط)
// =====================================================
// يُحمّل فقط عبر dynamic import عند VITE_USE_MOCK=true.
// في الإنتاج، الـ facade في mockData.ts يستدعي apiServices.* مباشرة.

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
import { sleep } from './utils'

// =====================================================
// Reference Data
// =====================================================

export const mockTracks: Track[] = [
  { id: 1, name: 'Backend' },
  { id: 2, name: 'Frontend' },
  { id: 3, name: 'UI/UX' },
  { id: 4, name: 'Mobile' },
  { id: 5, name: 'Fullstack' },
]

export const mockSkills: Skill[] = [
  { id: 1, name: 'Code Quality', type: 'technical' },
  { id: 2, name: 'Problem Solving', type: 'technical' },
  { id: 3, name: 'Architecture', type: 'technical' },
  { id: 5, name: 'Documentation', type: 'technical' },
  { id: 6, name: 'Communication', type: 'soft' },
  { id: 8, name: 'Teamwork', type: 'soft' },
]

// =====================================================
// Current Company User
// =====================================================

export const mockCurrentCompanyUser: User = {
  id: 100,
  name: 'TechCorp Saudi',
  email: 'hr@techcorp.sa',
  role: 'company',
  avatar: null,
  batchId: null,
  isVerified: true,
  emailVerifiedAt: '2026-05-01T00:00:00Z',
  isActive: true,
  createdAt: '2026-05-01T10:00:00Z',
  companyProfile: {
    id: 1,
    userId: 100,
    companyName: 'TechCorp Saudi',
    website: 'https://techcorp.sa',
    logo: null,
  },
} as User

// =====================================================
// Students
// =====================================================

export const mockStudents: StudentProfile[] = [
  {
    id: 1, userId: 1, name: 'أحمد علي محمد',
    bio: 'طالب علوم حاسوب شغوف ببناء أنظمة backend قابلة للتوسع.',
    tagline: 'Backend Developer',
    githubUrl: 'https://github.com/ahmed-ali', linkedinUrl: 'https://linkedin.com/in/ahmed-ali',
    portfolioUrl: null, cvPath: 'cvs/ahmed.pdf', cvUrl: '/storage/cvs/ahmed.pdf',
    featuredProjectId: 1, tracks: [mockTracks[0], mockTracks[4]],
    averageScore: 8.4, acceptedCount: 4, totalSubmissions: 5, rankInBatch: 3,
  },
  {
    id: 2, userId: 2, name: 'سارة المطيري',
    bio: 'مطوّرة Fullstack مع شغف للـ UX وتجربة المستخدم.',
    tagline: 'Fullstack Developer',
    githubUrl: 'https://github.com/sara-mutairi', linkedinUrl: 'https://linkedin.com/in/sara-mutairi',
    portfolioUrl: 'https://sara.dev', cvPath: null, cvUrl: null,
    featuredProjectId: null, tracks: [mockTracks[4], mockTracks[1]],
    averageScore: 9.3, acceptedCount: 4, totalSubmissions: 4, rankInBatch: 1,
  },
  {
    id: 3, userId: 3, name: 'محمد سالم',
    bio: 'مطوّر Frontend يهتم بالتفاصيل والأداء.',
    tagline: 'Frontend Developer',
    githubUrl: 'https://github.com/mohammed-salem', linkedinUrl: null,
    portfolioUrl: null, cvPath: null, cvUrl: null,
    featuredProjectId: null, tracks: [mockTracks[1]],
    averageScore: 7.5, acceptedCount: 2, totalSubmissions: 3, rankInBatch: 5,
  },
  {
    id: 4, userId: 4, name: 'فهد الزهراني',
    bio: 'مطوّر Mobile مع خبرة في React Native.',
    tagline: 'Mobile Developer',
    githubUrl: 'https://github.com/fahad-zahrani', linkedinUrl: null,
    portfolioUrl: null, cvPath: null, cvUrl: null,
    featuredProjectId: null, tracks: [mockTracks[3]],
    averageScore: 8.0, acceptedCount: 3, totalSubmissions: 4, rankInBatch: 4,
  },
  {
    id: 5, userId: 5, name: 'ليلى الشمري',
    bio: 'مصممة UI/UX تحوّل الأفكار لتجارب مستخدم مميزة.',
    tagline: 'UI/UX Designer',
    githubUrl: null, linkedinUrl: 'https://linkedin.com/in/layla-shammari',
    portfolioUrl: 'https://layla.design', cvPath: null, cvUrl: null,
    featuredProjectId: null, tracks: [mockTracks[2]],
    averageScore: 9.0, acceptedCount: 5, totalSubmissions: 5, rankInBatch: 2,
  },
]

// =====================================================
// Hackathons
// =====================================================

export const mockHackathons: Hackathon[] = [
  {
    id: 1, title: '90Soft Hackathon #1 — Feature Innovation',
    description: 'خلال 48 ساعة، ابتكر ميزة جديدة للنظام.',
    isTeam: false, maxTeamSize: null,
    deadline: '2026-05-29T23:59:00Z', batchId: 1, createdBy: 2,
    submissionsCount: 8, status: 'completed',
  },
  {
    id: 2, title: '90Soft Hackathon #2 — AI Challenge',
    description: 'بناء تطبيق ذكاء اصطناعي يحل مشكلة حقيقية في 24 ساعة.',
    isTeam: false, maxTeamSize: null,
    deadline: '2026-07-20T23:59:00Z', batchId: 1, createdBy: 2,
    submissionsCount: 15, status: 'active',
  },
  {
    id: 3, title: '90Soft Hackathon #3 — EduPlatform',
    description: 'بناء منصة تعليمية في 48 ساعة.',
    isTeam: true, maxTeamSize: 4,
    deadline: '2026-06-15T23:59:00Z', batchId: 1, createdBy: 2,
    submissionsCount: 6, status: 'completed',
  },
]

// =====================================================
// Showcase
// =====================================================

export const mockShowcase: Submission[] = mockStudents.slice(0, 3).map((s, i) => ({
  id: 100 + i,
  taskId: 1, hackathonId: null,
  userId: s.userId, teamId: null,
  githubUrl: s.githubUrl, liveUrl: s.portfolioUrl,
  filePath: null, fileUrl: null,
  videoUrl: `https://youtube.com/watch?v=demo${i}`,
  status: 'accepted' as const,
  score: s.averageScore ?? 8,
  isFeatured: true, isReopened: false,
  notes: s.bio,
  task: {
    id: 1, title: 'Final Project — SaaS Dashboard',
    description: 'بناء لوحة تحكم SaaS متعددة المستخدمين.',
    type: 'hw' as const, isTeam: false, maxTeamSize: null,
    videoRequired: true, batchId: 1, createdBy: 2,
    skills: [], tracks: [], createdAt: '2026-06-01T10:00:00Z',
  },
  user: {
    id: s.userId, name: s.name, email: '', role: 'student' as const,
    avatar: null, batchId: 1, createdAt: '2026-01-15T10:00:00Z',
  },
  skillScores: [],
  isTeamSubmission: false, participantsCount: 1, teamMembers: [],
  createdAt: '2026-06-15T10:00:00Z',
}))

// =====================================================
// Dashboard Stats
// =====================================================

export const mockDashboardStats: CompanyDashboardStats = {
  totalStudents: mockStudents.length,
  acceptedSubmissions: mockStudents.reduce((sum, s) => sum + (s.acceptedCount ?? 0), 0),
  activeHackathons: mockHackathons.filter((h) => h.status === 'active').length,
  topAverageScore: Math.max(...mockStudents.map((s) => s.averageScore ?? 0)),
  featuredProjects: mockShowcase.length,
  batchesCount: 2,
}

// =====================================================
// Mock API Functions
// =====================================================

export async function mockLogin(creds: LoginCredentials): Promise<AuthResponse> {
  await sleep(800)
  if (!creds.email) throw new Error('البريد الإلكتروني مطلوب')
  return {
    user: { ...mockCurrentCompanyUser, email: creds.email },
    token: 'mock-company-token-' + Date.now(),
  }
}

export async function mockGetMe(): Promise<User> {
  await sleep(300)
  return mockCurrentCompanyUser
}

export async function mockLogout(): Promise<void> {
  await sleep(200)
}

export async function mockGetDashboardStats(): Promise<CompanyDashboardStats> {
  await sleep(400)
  return mockDashboardStats
}

export async function mockGetStudents(filters?: StudentFilters): Promise<StudentProfile[]> {
  await sleep(500)
  let result = [...mockStudents]
  if (filters?.trackId) {
    result = result.filter((s) => s.tracks.some((t) => t.id === filters.trackId))
  }
  if (filters?.minScore !== undefined) {
    result = result.filter((s) => (s.averageScore ?? 0) >= (filters.minScore ?? 0))
  }
  if (filters?.search) {
    const q = filters.search.toLowerCase().trim()
    result = result.filter((s) =>
      s.name.toLowerCase().includes(q) ||
      (s.tagline ?? '').toLowerCase().includes(q) ||
      (s.bio ?? '').toLowerCase().includes(q),
    )
  }
  const sort = filters?.sort ?? 'rank'
  if (sort === 'rank' || sort === 'score') {
    result.sort((a, b) => (b.averageScore ?? 0) - (a.averageScore ?? 0))
  } else if (sort === 'name') {
    result.sort((a, b) => a.name.localeCompare(b.name, 'ar'))
  }
  return result
}

export async function mockGetStudent(id: number): Promise<StudentProfile> {
  await sleep(400)
  const s = mockStudents.find((st) => st.id === id || st.userId === id)
  if (!s) throw new Error('الطالب غير موجود')
  // أضف submissions وهمية
  return {
    ...s,
    submissions: mockShowcase.filter((sub) => sub.userId === s.userId),
  }
}

export async function mockGetLeaderboard(batchId?: number): Promise<LeaderboardEntry[]> {
  await sleep(400)
  return mockStudents
    .sort((a, b) => (b.averageScore ?? 0) - (a.averageScore ?? 0))
    .map((s, i) => ({
      rank: i + 1,
      student: s,
      averageScore: s.averageScore ?? 0,
      acceptedCount: s.acceptedCount ?? 0,
      totalSubmissions: s.totalSubmissions ?? 0,
      trend: null,
      trendValue: null,
    }))
}

export async function mockGetShowcase(filters?: { batchId?: number; trackId?: number }): Promise<Submission[]> {
  await sleep(400)
  return mockShowcase
}

export async function mockGetHackathons(batchId?: number): Promise<Hackathon[]> {
  await sleep(400)
  return batchId ? mockHackathons.filter((h) => h.batchId === batchId) : mockHackathons
}

export async function mockGetHackathon(id: number): Promise<Hackathon> {
  await sleep(400)
  const h = mockHackathons.find((h) => h.id === id)
  if (!h) throw new Error('الهاكاثون غير موجود')
  return h
}

export async function mockGetActiveBatches(): Promise<{ id: number; name: string }[]> {
  await sleep(200)
  return [
    { id: 1, name: 'Batch 1 — 2026' },
    { id: 2, name: 'Batch 2 — 2026' },
  ]
}

export async function mockGetSkills(): Promise<Skill[]> {
  await sleep(200)
  return mockSkills
}

export async function mockGetTracks(): Promise<Track[]> {
  await sleep(200)
  return mockTracks
}

export async function mockGetStudentProposals(studentId: number): Promise<any[]> {
  await sleep(400)
  return [
    {
      id: 1, hackathonId: 1, userId: studentId,
      title: 'AI Chatbot للدعم الفني',
      problemStatement: 'المستخدمون يواجهون صعوبة في العثور على المعلومات.',
      proposedSolution: 'بناء chatbot ذكي باستخدام OpenAI GPT-4 مع RAG.',
      addedValue: 'تقليل وقت الاستجابة 95%.',
      githubUrl: 'https://github.com/ahmed-ali/support-chatbot',
      liveUrl: 'https://chatbot.demo.com',
      videoUrl: 'https://youtube.com/watch?v=chatbot-demo',
      implementationNotes: 'استخدمت LangChain للـ RAG.',
      status: 'accepted_merged',
      adminFeedback: 'عمل استثنائي! ⭐',
      impactScore: 9, innovationScore: 8, executionScore: 9,
      hackathon: { id: 1, title: 'Hackathon #1 — Feature Innovation' },
      createdAt: '2026-05-20T10:00:00Z', reviewedAt: '2026-05-25T10:00:00Z',
    },
  ]
}

// =====================================================
// ✨ P1: Company Profile Mock (جديدة)
// =====================================================

export async function mockGetCompanyProfile(): Promise<any> {
  await sleep(300)
  return mockCurrentCompanyUser.companyProfile
}

export async function mockUpdateCompanyProfile(data: { company_name?: string; website?: string | null }): Promise<any> {
  await sleep(500)
  if (mockCurrentCompanyUser.companyProfile) {
    if (data.company_name) mockCurrentCompanyUser.companyProfile.companyName = data.company_name
    if (data.website !== undefined) mockCurrentCompanyUser.companyProfile.website = data.website
  }
  return mockCurrentCompanyUser.companyProfile
}

export async function mockUploadCompanyLogo(file: File): Promise<{ logo: string }> {
  await sleep(700)
  const logoUrl = URL.createObjectURL(file)
  if (mockCurrentCompanyUser.companyProfile) {
    mockCurrentCompanyUser.companyProfile.logo = logoUrl
  }
  return { logo: logoUrl }
}

export async function mockDeleteCompanyLogo(): Promise<void> {
  await sleep(400)
  if (mockCurrentCompanyUser.companyProfile) {
    mockCurrentCompanyUser.companyProfile.logo = null
  }
}
