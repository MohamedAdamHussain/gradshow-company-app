import { useQuery } from '@tanstack/react-query'
import { useParams, Link } from 'react-router-dom'
import {
  Trophy,
  Users,
  Calendar,
  Clock,
  ChevronLeft,
  Target,
  Video,
  ExternalLink,
  Code as GithubIcon,
} from 'lucide-react'
import { motion } from 'framer-motion'
import { AppShell } from '@/components/layout/AppShell'
import { PageHeader } from '@/components/common/PageHeader'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Avatar } from '@/components/ui/Avatar'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { HackathonStatusBadge, RankMedal, ScoreBadge } from '@/components/ui/CompanyBadges'
import { queryKeys } from '@/lib/queryClient'
import { mockGetHackathon } from '@/lib/mockData'
import { formatDate, formatRelative, daysUntil } from '@/lib/utils'

export function HackathonDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const hackathonId = Number(id)

  const { data: hackathon, isLoading } = useQuery({
    queryKey: queryKeys.hackathon(hackathonId),
    queryFn: () => mockGetHackathon(hackathonId),
    enabled: !!hackathonId,
  })

  if (isLoading) {
    return (
      <AppShell title="تفاصيل الهاكاثون">
        <div className="space-y-4">
          <Skeleton className="h-32" />
          <Skeleton className="h-64" />
        </div>
      </AppShell>
    )
  }

  if (!hackathon) {
    return (
      <AppShell title="تفاصيل الهاكاثون">
        <EmptyState
          icon={Target}
          title="الهاكاثون غير موجود"
          description="قد يكون الرابط غير صحيح أو أن الهاكاثون لم يعد متاحاً."
          action={
            <Link to="/hackathons">
              <Button variant="secondary">
                <ChevronLeft size={14} />
                العودة للهاكاثونات
              </Button>
            </Link>
          }
        />
      </AppShell>
    )
  }

  const days = daysUntil(hackathon.deadline)

  return (
    <AppShell title={hackathon.title}>
      <div className="space-y-6">
        <PageHeader
          title={hackathon.title}
          breadcrumbs={[
            { label: 'الرئيسية', to: '/dashboard' },
            { label: 'الهاكاثونات', to: '/hackathons' },
            { label: hackathon.title },
          ]}
        />

        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="bg-gradient-to-br from-brand-600 to-brand-800 text-white border-0">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-xl bg-white/15 backdrop-blur-sm grid place-items-center flex-shrink-0">
                <Trophy size={26} />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <HackathonStatusBadge status={hackathon.status} />
                  {hackathon.isTeam && (
                    <span className="badge bg-white/15 text-white border-white/20">
                      <Users size={11} /> فرق (حتى {hackathon.maxTeamSize ?? 4})
                    </span>
                  )}
                </div>
                <h1 className="text-2xl font-bold mb-3">{hackathon.title}</h1>
                {hackathon.description && (
                  <p className="text-white/85 leading-relaxed mb-4">
                    {hackathon.description}
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-4 text-sm">
                  <div className="flex items-center gap-1.5">
                    <Calendar size={14} />
                    الموعد النهائي: {formatDate(hackathon.deadline)}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Trophy size={14} />
                    {hackathon.submissionsCount ?? 0} مشاركة
                  </div>
                  {hackathon.status === 'active' && (
                    <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-white/15 backdrop-blur-sm font-semibold">
                      <Clock size={14} />
                      {days > 0 ? `${days} يوم متبقّي` : 'انتهى'}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Winners / Results */}
        {hackathon.status === 'completed' && hackathon.topTeams && hackathon.topTeams.length > 0 && (
          <Card>
            <div className="flex items-center justify-between mb-5 pb-4 border-b border-ink-100 dark:border-ink-800">
              <h2 className="text-base font-bold text-ink-900 dark:text-ink-100 flex items-center gap-2">
                <Trophy size={18} className="text-gold-500" />
                الفرق الفائزة
              </h2>
              <span className="text-xs text-ink-400">
                {formatRelative(hackathon.deadline)}
              </span>
            </div>

            <div className="space-y-3">
              {hackathon.topTeams.map((winner, i) => (
                <motion.div
                  key={winner.rank}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.08 }}
                  className="flex flex-col md:flex-row md:items-center gap-4 p-4 rounded-md bg-ink-50 dark:bg-ink-800/50 hover:bg-ink-100 dark:hover:bg-ink-800 transition-colors"
                >
                  <RankMedal rank={winner.rank} size="lg" />

                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-bold text-ink-900 dark:text-ink-100 mb-1">
                      {winner.teamName}
                    </h3>
                    <div className="flex items-center gap-2 flex-wrap">
                      {winner.members.map((name, idx) => (
                        <div key={idx} className="flex items-center gap-1.5 text-xs text-ink-600 dark:text-ink-300">
                          <Avatar name={name} size="sm" />
                          <span>{name}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <ScoreBadge score={winner.score} size="lg" />

                  <div className="flex items-center gap-1.5">
                    {winner.githubUrl && (
                      <a
                        href={winner.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-md border border-ink-200 dark:border-ink-700 text-ink-700 dark:text-ink-200 hover:bg-white dark:hover:bg-ink-700 transition-colors"
                        title="GitHub"
                      >
                        <GithubIcon size={14} />
                      </a>
                    )}
                    {winner.projectUrl && (
                      <a
                        href={winner.projectUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-md bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-300 hover:bg-brand-100 dark:hover:bg-brand-900/50 transition-colors"
                        title="مشروع مباشر"
                      >
                        <ExternalLink size={14} />
                      </a>
                    )}
                    {winner.videoUrl && (
                      <a
                        href={winner.videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-md border border-ink-200 dark:border-ink-700 text-info hover:bg-info-soft transition-colors"
                        title="فيديو العرض"
                      >
                        <Video size={14} />
                      </a>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </Card>
        )}

        {/* Active hackathon: show participants count only */}
        {hackathon.status !== 'completed' && (
          <Card>
            <EmptyState
              icon={Clock}
              title={hackathon.status === 'upcoming' ? 'الهاكاثون لم يبدأ بعد' : 'الهاكاثون جارٍ حالياً'}
              description={
                hackathon.status === 'upcoming'
                  ? 'ستظهر النتائج والفرق الفائزة هنا بعد انتهاء الهاكاثون.'
                  : 'ستظهر النتائج والفرق الفائزة هنا بعد انتهاء الهاكاثون وتقييم التقديمات.'
              }
            />
          </Card>
        )}
      </div>
    </AppShell>
  )
}
