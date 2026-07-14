import { useQuery } from '@tanstack/react-query'
import { useParams, Link } from 'react-router-dom'
import {
  Code as GithubIcon,
  Briefcase as LinkedinIcon,
  ExternalLink,
  FileText,
  Sparkles,
  Award,
  CheckCircle,
  Clock,
  Star,
  ChevronLeft,
  PlayCircle,
  Mail,
  Lightbulb,
  Target,
  TrendingUp,
  Users,
  Crown,
} from 'lucide-react'
import { motion } from 'framer-motion'
import { AppShell } from '@/components/layout/AppShell'
import { PageHeader } from '@/components/common/PageHeader'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { TeamMembersCard } from '@/components/common/TeamMembersCard'
import {
  ScoreBadge,
  TrackBadge,
  RankMedal,
  StatusBadge,
  TaskTypeBadge,
  SkillBar,
} from '@/components/ui/CompanyBadges'
import { queryKeys } from '@/lib/queryClient'
import { mockGetStudent, mockGetSkills, mockGetStudentProposals } from '@/lib/mockData'
import { formatDate, formatRelative } from '@/lib/utils'

export function StudentProfilePage() {
  const { id } = useParams<{ id: string }>()
  const studentId = Number(id)

  const { data: student, isLoading } = useQuery({
    queryKey: queryKeys.student(studentId),
    queryFn: () => mockGetStudent(studentId),
    enabled: !!studentId,
  })

  const { data: skills } = useQuery({
    queryKey: queryKeys.skills,
    queryFn: mockGetSkills,
  })

  // ✨ جلب Feature Proposals المقبولة للطالب
  //    ملاحظة: studentId هنا = profile id (من الـ URL، يطابق showStudent).
  //    لكن /company/students/{studentId}/proposals يتوقع user_id،
  //    لذا نستخدم student.userId بعد تحميل بيانات الطالب.
  const { data: proposals } = useQuery({
    queryKey: ['student-proposals', student?.userId ?? studentId],
    queryFn: () => mockGetStudentProposals(student?.userId ?? studentId),
    enabled: !!student?.userId,
  })

  if (isLoading) {
    return (
      <AppShell title="ملف الطالب">
        <div className="space-y-4">
          <Skeleton className="h-48" />
          <div className="grid md:grid-cols-3 gap-4">
            <Skeleton className="h-64 md:col-span-2" />
            <Skeleton className="h-64" />
          </div>
        </div>
      </AppShell>
    )
  }

  if (!student) {
    return (
      <AppShell title="ملف الطالب">
        <EmptyState
          icon={FileText}
          title="الطالب غير موجود"
          description="قد يكون الرابط غير صحيح أو أن الملف لم يعد متاحاً."
          action={
            <Link to="/students">
              <Button variant="secondary">
                <ChevronLeft size={14} />
                العودة لقائمة الطلاب
              </Button>
            </Link>
          }
        />
      </AppShell>
    )
  }

  // ✨ المهارات المُجمّعة من كل التقديمات (محاكاة)
  const aggregatedSkills = skills?.slice(0, 6).map((s, i) => ({
    ...s,
    score: Math.max(5, Math.min(10, (student.averageScore ?? 7) + (i % 3 === 0 ? 0.4 : i % 3 === 1 ? -0.2 : 0.1))),
  })) ?? []

  return (
    <AppShell title={student.name}>
      <div className="space-y-6">
        <PageHeader
          title={student.name}
          subtitle={student.tagline ?? undefined}
          breadcrumbs={[
            { label: 'الرئيسية', to: '/dashboard' },
            { label: 'الطلاب', to: '/students' },
            { label: student.name },
          ]}
          actions={
            student.cvUrl && (
              <a href={student.cvUrl} target="_blank" rel="noopener noreferrer">
                <Button variant="secondary">
                  <FileText size={14} />
                  تحميل السيرة الذاتية
                </Button>
              </a>
            )
          }
        />

        {/* Hero Header Card */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="overflow-hidden">
            <div className="h-24 bg-gradient-to-br from-brand-500 to-brand-700 relative">
              {student.rankInBatch && student.rankInBatch <= 3 && (
                <div className="absolute top-3 left-3 flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 backdrop-blur-sm text-xs font-bold shadow-md">
                  <RankMedal rank={student.rankInBatch} size="sm" />
                  المركز {student.rankInBatch}
                </div>
              )}
            </div>
            <div className="px-6 pb-6">
              <div className="flex flex-col md:flex-row gap-4 -mt-12">
                <div className="ring-4 ring-white dark:ring-ink-900 rounded-full inline-block">
                  <Avatar name={student.name} size="xl" />
                </div>
                <div className="flex-1 md:mt-12">
                  <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
                    <div>
                      <h2 className="text-2xl font-bold text-ink-900 dark:text-ink-100">{student.name}</h2>
                      {student.tagline && (
                        <p className="text-sm text-ink-500 dark:text-ink-400">{student.tagline}</p>
                      )}
                    </div>
                    <ScoreBadge score={student.averageScore ?? null} size="lg" />
                  </div>

                  {student.tracks.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-3">
                      {student.tracks.map((t) => (
                        <TrackBadge key={t.id} name={t.name} />
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2">
                    {student.githubUrl && (
                      <a
                        href={student.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold border border-ink-200 dark:border-ink-800 text-ink-700 dark:text-ink-200 hover:bg-ink-50 dark:hover:bg-ink-800 transition-colors"
                      >
                        <GithubIcon size={13} />
                        GitHub
                      </a>
                    )}
                    {student.linkedinUrl && (
                      <a
                        href={student.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold border border-ink-200 dark:border-ink-800 text-ink-700 dark:text-ink-200 hover:bg-ink-50 dark:hover:bg-ink-800 transition-colors"
                      >
                        <LinkedinIcon size={13} />
                        LinkedIn
                      </a>
                    )}
                    {student.portfolioUrl && (
                      <a
                        href={student.portfolioUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-300 hover:bg-brand-100 dark:hover:bg-brand-900/50 transition-colors"
                      >
                        <ExternalLink size={13} />
                        معرض الأعمال
                      </a>
                    )}
                  </div>
                </div>
              </div>

              {student.bio && (
                <p className="mt-6 text-sm text-ink-700 dark:text-ink-300 leading-relaxed">
                  {student.bio}
                </p>
              )}
            </div>
          </Card>
        </motion.div>

        {/* Stats Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatStrip
            icon={Award}
            label="أعمال مقبولة"
            value={student.acceptedCount ?? 0}
            color="success"
          />
          <StatStrip
            icon={Clock}
            label="قيد المراجعة"
            value={student.pendingCount ?? 0}
            color="warning"
          />
          <StatStrip
            icon={FileText}
            label="إجمالي التقديمات"
            value={student.totalSubmissions ?? 0}
            color="info"
          />
          <StatStrip
            icon={Star}
            label="متوسط الدرجة"
            value={student.averageScore?.toFixed(1) ?? '—'}
            color="accent"
          />
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left: Skills + Featured Project */}
          <div className="lg:col-span-2 space-y-6">
            {/* Featured Project */}
            {student.featuredProject && (
              <Card>
                <div className="flex items-center justify-between mb-4 pb-4 border-b border-ink-100 dark:border-ink-800">
                  <h3 className="text-base font-bold text-ink-900 dark:text-ink-100 flex items-center gap-2">
                    <Sparkles size={18} className="text-gold-500" />
                    المشروع المميّز
                  </h3>
                    <ScoreBadge score={student.featuredProject.score} />
                </div>

                <div className="space-y-4">
                  <div className="aspect-video bg-gradient-to-br from-ink-100 to-ink-200 dark:from-ink-800 dark:to-ink-950 rounded-md grid place-items-center relative overflow-hidden">
                    {student.featuredProject.videoUrl ? (
                      <a
                        href={student.featuredProject.videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="absolute inset-0 grid place-items-center group"
                      >
                        <div className="w-16 h-16 rounded-full bg-white/90 dark:bg-ink-900/90 grid place-items-center shadow-lg group-hover:scale-110 transition-transform">
                          <PlayCircle size={36} className="text-brand-600" />
                        </div>
                      </a>
                    ) : (
                      <span className="text-ink-400 text-sm">لا يوجد فيديو</span>
                    )}
                  </div>

                  <div>
                    <h4 className="text-lg font-bold text-ink-900 dark:text-ink-100 mb-2">
                      {student.featuredProject.task?.title ?? 'مشروع نهائي'}
                    </h4>
                    {student.featuredProject.notes && (
                      <p className="text-sm text-ink-600 dark:text-ink-300 leading-relaxed mb-4">
                        {student.featuredProject.notes}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-2">
                      {student.featuredProject.githubUrl && (
                        <a
                          href={student.featuredProject.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-semibold border border-ink-200 dark:border-ink-800 text-ink-700 dark:text-ink-200 hover:bg-ink-50 dark:hover:bg-ink-800 transition-colors"
                        >
                          <GithubIcon size={13} />
                          عرض الكود
                        </a>
                      )}
                      {student.featuredProject.liveUrl && (
                        <a
                          href={student.featuredProject.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-semibold bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-300 hover:bg-brand-100 dark:hover:bg-brand-900/50 transition-colors"
                        >
                          <ExternalLink size={13} />
                          تجربة مباشرة
                        </a>
                      )}
                      {student.featuredProject.videoUrl && (
                        <a
                          href={student.featuredProject.videoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-semibold border border-ink-200 dark:border-ink-800 text-ink-700 dark:text-ink-200 hover:bg-ink-50 dark:hover:bg-ink-800 transition-colors"
                        >
                          <PlayCircle size={13} />
                          فيديو العرض
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            )}

            {/* ✨ TEAM EVALUATION: مشاريع جماعية للطالب */}
            {student.submissions && student.submissions.filter((s) => s.isTeamSubmission).length > 0 && (
              <Card>
                <h3 className="text-base font-bold text-ink-900 dark:text-ink-100 mb-4 pb-4 border-b border-ink-100 dark:border-ink-800 flex items-center gap-2">
                  <Users size={18} className="text-brand-500" />
                  المشاريع الجماعية ({student.submissions.filter((s) => s.isTeamSubmission).length})
                </h3>
                <div className="space-y-4">
                  {student.submissions
                    .filter((s) => s.isTeamSubmission)
                    .map((sub) => (
                      <div key={sub.id}>
                        <div className="flex items-center justify-between mb-3">
                          <div>
                            <h4 className="font-bold text-sm text-ink-900 dark:text-ink-100">
                              {sub.task?.title ?? sub.hackathon?.title ?? 'مشروع جماعي'}
                            </h4>
                            <div className="flex items-center gap-2 mt-1">
                              <ScoreBadge score={sub.score ?? null} size="sm" />
                              {sub.isFeatured && (
                                <span className="badge badge-accent text-xs flex items-center gap-1">
                                  <Star size={10} />
                                  مميّز
                                </span>
                              )}
                            </div>
                          </div>
                          {sub.myContribution != null && (
                            <div className="text-left">
                              <div className="text-xs text-ink-400 mb-1">مساهمة الطالب</div>
                              <div className="flex items-center gap-2">
                                {sub.myRole === 'leader' && <Crown size={12} className="text-accent-500" />}
                                <span className="font-bold text-brand-500">{sub.myContribution}%</span>
                              </div>
                            </div>
                          )}
                        </div>
                        {/* ✨ بطاقة أعضاء الفريق */}
                        <TeamMembersCard submission={sub} />
                      </div>
                    ))}
                </div>
              </Card>
            )}

            {/* Skills */}
            {aggregatedSkills.length > 0 && (
              <Card>
                <h3 className="text-base font-bold text-ink-900 dark:text-ink-100 mb-4 pb-4 border-b border-ink-100 dark:border-ink-800 flex items-center gap-2">
                  <Award size={18} className="text-brand-500" />
                  المهارات والتقييمات
                </h3>
                <div className="divide-y divide-ink-100 dark:divide-ink-800">
                  {aggregatedSkills.map((s) => (
                    <SkillBar
                      key={s.id}
                      name={s.name}
                      type={s.type}
                      score={s.score}
                    />
                  ))}
                </div>
                <p className="text-xs text-ink-400 mt-3 pt-3 border-t border-ink-100 dark:border-ink-800">
                  التقييمات مأخوذة من متوسط درجات المهارة في كل التقديمات المقبولة.
                </p>
              </Card>
            )}

            {/* ✨ Feature Proposals — إبداعات الطالب */}
            {proposals && proposals.length > 0 && (
              <Card>
                <div className="flex items-center justify-between mb-4 pb-4 border-b border-ink-100 dark:border-ink-800">
                  <h3 className="text-base font-bold text-ink-900 dark:text-ink-100 flex items-center gap-2">
                    <Lightbulb size={18} className="text-brand-500" />
                    Feature Proposals المقبولة ({proposals.length})
                  </h3>
                </div>

                <div className="space-y-4">
                  {proposals.map((proposal: any) => {
                    const impact = Number(proposal.impactScore)
                    const innovation = Number(proposal.innovationScore)
                    const execution = Number(proposal.executionScore)
                    const avgScore =
                      impact && innovation && execution
                        ? ((impact + innovation + execution) / 3).toFixed(1)
                        : null

                    return (
                      <motion.div
                        key={proposal.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-4 rounded-md border border-ink-200 dark:border-ink-800 hover:border-brand-300 transition-colors"
                      >
                        <div className="flex items-start justify-between gap-3 mb-3 flex-wrap">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <span className="font-bold text-ink-900 dark:text-ink-100">{proposal.title}</span>
                              {proposal.status === 'accepted_merged' && (
                                <span className="badge badge-success text-xs">✅ مدمج في النظام</span>
                              )}
                              {proposal.status === 'accepted_showcase' && (
                                <span className="badge badge-accent text-xs">⭐ عرض فقط</span>
                              )}
                            </div>
                            {proposal.hackathon?.title && (
                              <div className="text-xs text-ink-400 mb-2">{proposal.hackathon.title}</div>
                            )}
                          </div>
                          {avgScore && (
                            <ScoreBadge score={Number(avgScore)} size="md" />
                          )}
                        </div>

                        {proposal.addedValue && (
                          <div className="flex items-start gap-2 mb-3 p-2 bg-success-soft rounded-md">
                            <Target size={14} className="text-success flex-shrink-0 mt-0.5" />
                            <p className="text-xs text-ink-600 dark:text-ink-300 leading-relaxed line-clamp-2">
                              {proposal.addedValue}
                            </p>
                          </div>
                        )}

                        <div className="flex items-center gap-3 mb-3 text-xs">
                          {proposal.impactScore !== null && (
                            <span className="flex items-center gap-1">
                              <TrendingUp size={12} className="text-success" />
                              Impact: <strong>{proposal.impactScore}/10</strong>
                            </span>
                          )}
                          {proposal.innovationScore !== null && (
                            <span>Innovation: <strong>{proposal.innovationScore}/10</strong></span>
                          )}
                          {proposal.executionScore !== null && (
                            <span>Execution: <strong>{proposal.executionScore}/10</strong></span>
                          )}
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {proposal.githubUrl && (
                            <a href={proposal.githubUrl} target="_blank" rel="noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold border border-ink-200 dark:border-ink-800 text-ink-700 dark:text-ink-200 hover:bg-ink-50 dark:hover:bg-ink-800 transition-colors">
                              <GithubIcon size={12} /> GitHub
                            </a>
                          )}
                          {proposal.liveUrl && (
                            <a href={proposal.liveUrl} target="_blank" rel="noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-300 hover:bg-brand-100 transition-colors">
                              <ExternalLink size={12} /> Live Demo
                            </a>
                          )}
                          {proposal.videoUrl && (
                            <a href={proposal.videoUrl} target="_blank" rel="noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold border border-ink-200 dark:border-ink-800 text-ink-700 dark:text-ink-200 hover:bg-ink-50 dark:hover:bg-ink-800 transition-colors">
                              <PlayCircle size={12} /> فيديو
                            </a>
                          )}
                        </div>

                        {proposal.adminFeedback && (
                          <div className="mt-3 p-2 bg-ink-50 dark:bg-ink-800/50 rounded-md text-xs text-ink-600 dark:text-ink-300 italic">
                            "{proposal.adminFeedback}"
                          </div>
                        )}
                      </motion.div>
                    )
                  })}
                </div>
              </Card>
            )}
          </div>

          {/* Right: Submissions History */}
          <div>
            <Card>
              <h3 className="text-base font-bold text-ink-900 dark:text-ink-100 mb-4 pb-4 border-b border-ink-100 dark:border-ink-800 flex items-center gap-2">
                <FileText size={18} className="text-info" />
                سجل التقديمات
              </h3>
              <div className="space-y-3">
                {/* ✨ TEAM EVALUATION: عرض submissions الحقيقية من الـ backend */}
                {student.submissions && student.submissions.length > 0 ? (
                  student.submissions.map((sub) => (
                    <div
                      key={sub.id}
                      className="p-3 rounded-md border border-ink-100 dark:border-ink-800 hover:bg-ink-50 dark:hover:bg-ink-800 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h4 className="text-sm font-semibold text-ink-900 dark:text-ink-100 line-clamp-1 flex-1">
                          {sub.task?.title ?? sub.hackathon?.title ?? 'تقديم'}
                        </h4>
                        <ScoreBadge score={sub.score ?? null} size="sm" />
                      </div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2">
                          {sub.task && <TaskTypeBadge type={sub.task.type} />}
                          {sub.hackathon && (
                            <span className="badge badge-warning text-xs">هاكاثون</span>
                          )}
                          <StatusBadge status={sub.status} />
                          {/* ✨ TEAM EVALUATION: بادج "مشروع جماعي" */}
                          {sub.isTeamSubmission && (
                            <span className="badge badge-info text-xs flex items-center gap-1">
                              <Users size={10} />
                              جماعي
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-ink-400">
                          {formatRelative(sub.createdAt)}
                        </span>
                      </div>
                      {/* ✨ TEAM EVALUATION: عرض مساهمة الطالب في المشاريع الجماعية */}
                      {sub.isTeamSubmission && sub.myContribution != null && (
                        <div className="flex items-center gap-2 mt-2 text-xs text-brand-600 dark:text-brand-400">
                          {sub.myRole === 'leader' && <Crown size={11} />}
                          <span>
                            {sub.myRole === 'leader' ? 'قائد الفريق' : 'عضو'} · مساهمتك: {sub.myContribution}%
                          </span>
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  // fallback للبيانات القديمة بدون submissions
                  <>
                    <div className="p-3 rounded-md border border-ink-100 dark:border-ink-800 hover:bg-ink-50 dark:hover:bg-ink-800 transition-colors">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h4 className="text-sm font-semibold text-ink-900 dark:text-ink-100 line-clamp-1 flex-1">
                          Final Project — SaaS Dashboard
                        </h4>
                        <ScoreBadge score={student.averageScore ?? null} size="sm" />
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <TaskTypeBadge type="hw" />
                          <StatusBadge status="accepted" />
                        </div>
                        <span className="text-[11px] text-ink-400">
                          {formatDate('2026-06-15')}
                        </span>
                      </div>
                    </div>
                  </>
                )}
              </div>
              <div className="mt-4 pt-4 border-t border-ink-100 dark:border-ink-800 text-center">
                <span className="text-xs text-ink-400">
                  {student.totalSubmissions ?? student.submissions?.length ?? 0} تقديم إجمالي · {student.acceptedCount ?? student.submissions?.filter((s) => s.status === 'accepted').length ?? 0} مقبول
                </span>
              </div>
            </Card>

            {/* Contact Card */}
            <Card className="mt-6 bg-gradient-to-br from-brand-50 to-brand-100 dark:from-brand-900/20 dark:to-brand-900/30 border-brand-200 dark:border-brand-800">
              <h3 className="text-sm font-bold text-ink-900 dark:text-ink-100 mb-2">
                مهتم بهذا الطالب؟
              </h3>
              <p className="text-xs text-ink-600 dark:text-ink-300 mb-4 leading-relaxed">
                تواصل مع مسؤول 90Soft للحصول على معلومات التوظيف أو ترتيب مقابلة مع الطالب.
              </p>
              <Button variant="primary" block size="sm">
                <Mail size={13} />
                طلب تواصل
              </Button>
            </Card>
          </div>
        </div>
      </div>
    </AppShell>
  )
}

function StatStrip({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: typeof Award
  label: string
  value: number | string
  color: 'success' | 'warning' | 'info' | 'accent'
}) {
  const colorClasses = {
    success: 'bg-success-soft text-success',
    warning: 'bg-warning-soft text-warning',
    info: 'bg-info-soft text-info',
    accent: 'bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-300',
  }
  return (
    <div className="bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-800 rounded-lg p-4">
      <div className={`w-9 h-9 rounded-md grid place-items-center mb-2 ${colorClasses[color]}`}>
        <Icon size={16} />
      </div>
      <div className="text-2xl font-bold text-ink-900 dark:text-ink-100 leading-tight">
        {value}
      </div>
      <div className="text-xs text-ink-500 dark:text-ink-400">{label}</div>
    </div>
  )
}

function CheckCircleIcon() {
  return <CheckCircle size={14} />
}
