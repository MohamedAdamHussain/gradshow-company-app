// =====================================================
// GradShow — Company App Domain Types
// =====================================================
// مطابقة لنماذج Laravel Backend + endpoints خاصة بالشركة:
//   GET /company/students
//   GET /company/students/{id}
//   GET /company/leaderboard
//   GET /company/showcase
//   GET /company/hackathons
// =====================================================

export type UserRole = 'student' | 'company' | 'admin'

export interface User {
  id: number
  name: string
  email: string
  role: UserRole
  avatar: string | null
  batchId: number | null
  // ✨ P1: موافقة الآدمن على الشركات
  isVerified?: boolean | null
  isActive?: boolean | null
  emailVerifiedAt?: string | null
  createdAt: string
  studentProfile?: StudentProfile
  companyProfile?: CompanyProfile
  batch?: Batch
}

export interface Batch {
  id: number
  name: string
  status: 'active' | 'completed'
  startDate: string
  endDate: string
  usersCount?: number
  tasksCount?: number
  hackathonsCount?: number
}

export interface Track {
  id: number
  name: string
}

export type SkillType = 'technical' | 'soft'

export interface Skill {
  id: number
  name: string
  type: SkillType
}

// =====================================================
// Student Profile (يظهر للشركة — للقراءة فقط)
// =====================================================

export interface StudentProfile {
  id: number
  userId: number
  name: string
  bio: string | null
  tagline: string | null
  githubUrl: string | null
  linkedinUrl: string | null
  portfolioUrl: string | null
  cvPath: string | null
  cvUrl?: string | null
  featuredProjectId: number | null
  tracks: Track[]
  featuredProject?: Submission | null
  // ✨ TEAM EVALUATION: قائمة التقديمات المقبولة (تُرجعها /company/students/{id})
  submissions?: Submission[]
  // ✨ حقول إضافية تُحسب في الـ Backend لعرضها للشركة
  averageScore?: number | null
  acceptedCount?: number
  pendingCount?: number
  totalSubmissions?: number
  rankInBatch?: number | null
}

// =====================================================
// Company Profile (الشركة المسجّلة دخولها)
// =====================================================

export interface CompanyProfile {
  id: number
  userId: number
  companyName: string
  website: string | null
  logo: string | null
  industry?: string | null
  description?: string | null
}

// =====================================================
// Tasks & Hackathons (للقراءة فقط — لا إنشاء/تعديل)
// =====================================================

export type TaskType = 'hw'

export interface Task {
  id: number
  title: string
  description: string | null
  type: TaskType
  isTeam: boolean
  maxTeamSize: number | null
  videoRequired: boolean
  batchId: number
  createdBy: number
  skills: Skill[]
  tracks: Track[]
  batch?: Batch
  submissionsCount?: number
  createdAt: string
}

export interface Hackathon {
  id: number
  title: string
  description: string | null
  isTeam: boolean
  maxTeamSize: number | null
  deadline: string
  batchId: number
  createdBy: number
  batch?: Batch
  submissionsCount?: number
  status?: 'upcoming' | 'active' | 'completed'
  topTeams?: HackathonWinner[]
}

export interface HackathonWinner {
  rank: number
  teamName: string
  members: string[]
  score: number
  projectUrl?: string | null
  videoUrl?: string | null
  githubUrl?: string | null
}

// =====================================================
// Teams
// =====================================================

export interface Team {
  id: number
  name: string
  teamableType: string
  teamableId: number
  batchId: number
  teamMembers: TeamMember[]
  teamable?: Task | Hackathon
  createdAt: string
}

export interface TeamMember {
  id: number
  teamId: number
  userId: number
  isLeader: boolean
  user: User
}

// =====================================================
// Submissions (كما تُعرض للشركة)
// =====================================================

export type SubmissionStatus = 'pending' | 'accepted' | 'rejected'

/**
 * ✨ TEAM EVALUATION: عضو في تقديم (فردي أو جماعي) مع نسبة المساهمة.
 * يربط كل تقديم بكل المشاركين فيه.
 * - تقديم فردي: سجل واحد (contribution = 100)
 * - تقديم جماعي: سجل لكل عضو (contribution يضبطه الأدمن عند المراجعة)
 */
export interface SubmissionTeamMember {
  id: number
  submissionId: number
  userId: number
  teamId: number | null
  isLeader: boolean
  contributionPercentage: number | null  // 0-100 (null = لم يُضبط بعد)
  contributionNotes: string | null
  user?: {
    id: number
    name: string
    avatar: string | null
  }
  createdAt: string
}

export interface Submission {
  id: number
  taskId: number | null
  hackathonId: number | null
  userId: number | null
  teamId: number | null
  githubUrl: string | null
  liveUrl: string | null
  filePath: string | null
  fileUrl?: string | null
  videoUrl: string | null
  status: SubmissionStatus
  score: number | null
  isFeatured: boolean
  isReopened?: boolean
  notes: string | null
  task?: Task | null
  hackathon?: Hackathon | null
  user?: User | null
  team?: Team | null
  skillScores: SkillScore[]

  // ✨ TEAM EVALUATION: معلومات المشاركين + نسب المساهمة
  isTeamSubmission?: boolean
  participantsCount?: number
  teamMembers?: SubmissionTeamMember[]

  // ✨ معلومات مساهمة هذا الطالب المعيّن (لو كان مشاركاً في هذا التقديم)
  myContribution?: number | null       // 0-100
  myContributionNotes?: string | null
  myRole?: 'leader' | 'member' | null

  createdAt: string
}

export interface SkillScore {
  id: number
  submissionId: number
  skillId: number
  score: number
  skill: Skill
}

// =====================================================
// Leaderboard
// =====================================================

export interface LeaderboardEntry {
  rank: number
  student: StudentProfile
  averageScore: number
  acceptedCount: number
  totalSubmissions: number
  trend?: 'up' | 'down' | 'same' | null
  trendValue?: number | null
}

// =====================================================
// Auth
// =====================================================

export interface LoginCredentials {
  email: string
  password: string
}

export interface AuthResponse {
  user: User
  token: string
}

// =====================================================
// Dashboard Stats (للشركة)
// =====================================================

export interface CompanyDashboardStats {
  totalStudents: number
  acceptedSubmissions: number
  activeHackathons: number
  topAverageScore: number
  featuredProjects: number
  batchesCount: number
}

// =====================================================
// Filters
// =====================================================

export interface StudentFilters {
  batchId?: number
  trackId?: number
  minScore?: number
  search?: string
  sort?: 'rank' | 'score' | 'name' | 'recent'
}
