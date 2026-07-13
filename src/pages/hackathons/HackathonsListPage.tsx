import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Target, Users, Clock, Calendar, Trophy, ChevronLeft, Video } from 'lucide-react'
import { motion } from 'framer-motion'
import { AppShell } from '@/components/layout/AppShell'
import { PageHeader } from '@/components/common/PageHeader'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { Avatar } from '@/components/ui/Avatar'
import { Select } from '@/components/ui/Input'
import { HackathonStatusBadge, RankMedal, ScoreBadge } from '@/components/ui/CompanyBadges'
import { queryKeys } from '@/lib/queryClient'
import { mockGetHackathons, mockGetActiveBatches } from '@/lib/mockData'
import { formatDate, formatRelative, daysUntil } from '@/lib/utils'
import type { Hackathon } from '@/types'

export function HackathonsListPage() {
  const [batchId, setBatchId] = useState<number | ''>('')

  const { data: batches } = useQuery({
    queryKey: queryKeys.batches,
    queryFn: mockGetActiveBatches,
  })

  const { data: hackathons, isLoading } = useQuery({
    queryKey: queryKeys.hackathons(batchId || undefined),
    queryFn: () => mockGetHackathons(batchId || undefined),
  })

  return (
    <AppShell title="الهاكاثونات">
      <div className="space-y-6">
        <PageHeader
          title="الهاكاثونات"
          subtitle="استعراض الهاكاثونات النشطة والمكتملة ونتائجها النهائية"
          actions={
            <Select
              value={batchId}
              onChange={(e) => setBatchId(e.target.value ? Number(e.target.value) : '')}
              className="min-w-[200px]"
            >
              <option value="">كل الدفعات</option>
              {batches?.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </Select>
          }
        />

        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-48" />
            ))}
          </div>
        ) : hackathons && hackathons.length > 0 ? (
          <div className="space-y-4">
            {hackathons.map((h, i) => (
              <HackathonRow key={h.id} hackathon={h} delay={i * 0.06} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Target}
            title="لا توجد هاكاثونات"
            description="لم يتم العثور على هاكاثونات لعرضها."
          />
        )}
      </div>
    </AppShell>
  )
}

function HackathonRow({ hackathon, delay }: { hackathon: Hackathon; delay?: number }) {
  const days = daysUntil(hackathon.deadline)

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
    >
      <Card hoverable className="overflow-hidden">
        <div className="flex flex-col md:flex-row gap-5">
          {/* Left side: status + count */}
          <div className="md:w-48 flex-shrink-0 flex md:flex-col items-center md:items-start gap-3 md:gap-2 md:border-l md:pl-5 md:border-ink-100 dark:md:border-ink-800">
            <div className="flex items-center gap-2">
              <HackathonStatusBadge status={hackathon.status} />
            </div>
            <div className="flex items-center gap-2 text-sm text-ink-500 dark:text-ink-400">
              <Users size={14} />
              {hackathon.isTeam ? `فرق (حتى ${hackathon.maxTeamSize ?? 4})` : 'فردي'}
            </div>
            <div className="flex items-center gap-2 text-sm text-ink-500 dark:text-ink-400">
              <Trophy size={14} />
              {hackathon.submissionsCount ?? 0} مشاركة
            </div>
            {hackathon.status === 'active' && (
              <div className="flex items-center gap-2 text-sm font-semibold text-warning">
                <Clock size={14} />
                {days > 0 ? `${days} يوم متبقّي` : 'انتهى'}
              </div>
            )}
          </div>

          {/* Right side: content */}
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-bold text-ink-900 dark:text-ink-100 mb-2">
              {hackathon.title}
            </h3>
            {hackathon.description && (
              <p className="text-sm text-ink-600 dark:text-ink-300 line-clamp-3 mb-4">
                {hackathon.description}
              </p>
            )}

            {/* Top teams (for completed hackathons) */}
            {hackathon.status === 'completed' && hackathon.topTeams && hackathon.topTeams.length > 0 && (
              <div className="mt-4 pt-4 border-t border-ink-100 dark:border-ink-800">
                <div className="text-xs font-semibold text-ink-500 dark:text-ink-400 uppercase tracking-wider mb-3">
                  الفرق الفائزة
                </div>
                <div className="space-y-2">
                  {hackathon.topTeams.slice(0, 3).map((winner) => (
                    <div
                      key={winner.rank}
                      className="flex items-center gap-3 p-2.5 rounded-md bg-ink-50 dark:bg-ink-800/50"
                    >
                      <RankMedal rank={winner.rank} size="sm" />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-ink-900 dark:text-ink-100">
                          {winner.teamName}
                        </div>
                        <div className="text-xs text-ink-500 dark:text-ink-400 truncate">
                          {winner.members.join(' · ')}
                        </div>
                      </div>
                      <ScoreBadge score={winner.score} size="sm" />
                      {winner.videoUrl && (
                        <a
                          href={winner.videoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-md text-info hover:bg-info-soft transition-colors"
                          title="فيديو العرض"
                        >
                          <Video size={14} />
                        </a>
                      )}
                      {winner.projectUrl && (
                        <a
                          href={winner.projectUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-md text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-900/30 transition-colors"
                          title="رابط المشروع"
                        >
                          <ChevronLeft size={14} />
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Footer */}
            <div className="mt-4 pt-4 border-t border-ink-100 dark:border-ink-800 flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2 text-xs text-ink-400">
                <Calendar size={12} />
                الموعد النهائي: {formatDate(hackathon.deadline)}
                <span className="text-ink-300">·</span>
                {formatRelative(hackathon.deadline)}
              </div>
              <Link to={`/hackathons/${hackathon.id}`}>
                <Button variant="ghost" size="sm">
                  التفاصيل
                  <ChevronLeft size={14} />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  )
}
