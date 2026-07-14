import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Trophy, TrendingUp, TrendingDown, Minus, Users, ChevronLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { AppShell } from '@/components/layout/AppShell'
import { PageHeader } from '@/components/common/PageHeader'
import { Avatar } from '@/components/ui/Avatar'
import { ScoreBadge, TrackBadge, RankMedal } from '@/components/ui/CompanyBadges'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { Select } from '@/components/ui/Input'
import { queryKeys } from '@/lib/queryClient'
import { mockGetLeaderboard, mockGetActiveBatches } from '@/lib/mockData'
import { cn } from '@/lib/utils'

export function LeaderboardPage() {
  const [batchId, setBatchId] = useState<number | undefined>(undefined)

  return (
    <AppShell title="المتصدرون">
      <LeaderboardContent batchId={batchId} setBatchId={setBatchId} />
    </AppShell>
  )
}

function LeaderboardContent({
  batchId,
  setBatchId,
}: {
  batchId: number | undefined
  setBatchId: (v: number | undefined) => void
}) {
  const { data: batches } = useQuery({
    queryKey: queryKeys.batches,
    queryFn: mockGetActiveBatches,
  })

  const { data: leaderboard, isLoading } = useQuery({
    queryKey: queryKeys.leaderboard(batchId),
    queryFn: () => mockGetLeaderboard(batchId),
  })

  const podium = leaderboard?.slice(0, 3) ?? []
  const rest = leaderboard?.slice(3) ?? []

  return (
    <div className="space-y-6">
      <PageHeader
        title="المتصدرون"
        subtitle="ترتيب الطلاب حسب متوسط الدرجات في جميع المهام والهاكاثونات"
        actions={
          <Select
            value={batchId ?? ''}
            onChange={(e) => setBatchId(e.target.value ? Number(e.target.value) : undefined)}
            className="min-w-[200px]"
          >
            <option value="">كل الدفعات</option>
            {batches?.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </Select>
        }
      />

      {/* Podium - Top 3 */}
      {!isLoading && podium.length >= 3 && (
        <div className="grid md:grid-cols-3 gap-4">
          {/* 1st - center elevated */}
          <PodiumCard entry={podium[0]} place={1} className="md:order-2 md:-translate-y-4" />
          {/* 2nd */}
          <PodiumCard entry={podium[1]} place={2} className="md:order-1" />
          {/* 3rd */}
          <PodiumCard entry={podium[2]} place={3} className="md:order-3" />
        </div>
      )}

      {/* Loading skeleton */}
      {isLoading && (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-20" />
          ))}
        </div>
      )}

      {/* Rest of leaderboard */}
      {!isLoading && rest.length > 0 && (
        <div className="bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-800 rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-ink-100 dark:border-ink-800 flex items-center justify-between">
            <h3 className="text-base font-bold text-ink-900 dark:text-ink-100">
              باقي الطلاب ({rest.length})
            </h3>
            <span className="text-xs text-ink-400">المرتبة 4 إلى {leaderboard?.length}</span>
          </div>
          <div className="divide-y divide-ink-100 dark:divide-ink-800">
            {rest.map((entry, i) => (
              <LeaderboardRow key={entry.student.id} entry={entry} delay={i * 0.04} />
            ))}
          </div>
        </div>
      )}

      {!isLoading && (leaderboard?.length ?? 0) === 0 && (
        <EmptyState
          icon={Trophy}
          title="لا يوجد متصدرون"
          description="لا توجد بيانات طلاب لعرضها في الوقت الحالي."
        />
      )}
    </div>
  )
}

function PodiumCard({
  entry,
  place,
  className,
}: {
  entry: import('@/types').LeaderboardEntry
  place: 1 | 2 | 3
  className?: string
}) {
  const colors = {
    1: 'from-yellow-400 to-yellow-600',
    2: 'from-slate-300 to-slate-500',
    3: 'from-amber-600 to-amber-800',
  }
  const emojis = { 1: '🥇', 2: '🥈', 3: '🥉' }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: (3 - place) * 0.1 }}
      className={cn('relative', className)}
    >
      <div className={cn(
        'bg-gradient-to-br rounded-xl p-6 text-center text-white shadow-lg relative overflow-hidden',
        colors[place],
      )}>
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: 'radial-gradient(circle at center, white 2px, transparent 2px)',
          backgroundSize: '24px 24px',
        }} />
        <div className="relative z-10">
          <div className="text-5xl mb-3">{emojis[place]}</div>
          <Link to={`/students/${entry.student.id}`} className="block">
            <div className="flex justify-center mb-3">
              <Avatar name={entry.student.name} size="xl" />
            </div>
            <h3 className="text-lg font-bold mb-1 hover:underline">{entry.student.name}</h3>
            <p className="text-sm text-white/80 mb-3 line-clamp-1">
              {entry.student.tagline}
            </p>
          </Link>
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-full px-4 py-2">
            <span className="text-2xl font-bold">{(entry.averageScore ?? 0).toFixed(1)}</span>
            <span className="text-xs text-white/80">متوسط الدرجة</span>
          </div>
          <div className="mt-3 text-xs text-white/80">
            {entry.acceptedCount} عمل مقبول · {entry.totalSubmissions} تقديم
          </div>
        </div>
      </div>
    </motion.div>
  )
}

function LeaderboardRow({
  entry,
  delay = 0,
}: {
  entry: import('@/types').LeaderboardEntry
  delay?: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.25, delay }}
    >
      <Link
        to={`/students/${entry.student.id}`}
        className="flex items-center gap-4 px-5 py-4 hover:bg-ink-50 dark:hover:bg-ink-800 transition-colors group"
      >
        <RankMedal rank={entry.rank} size="md" />

        <Avatar name={entry.student.name} size="md" />

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <h4 className="text-sm font-semibold text-ink-900 dark:text-ink-100 truncate group-hover:text-brand-600 transition-colors">
              {entry.student.name}
            </h4>
            <TrendIndicator trend={entry.trend} value={entry.trendValue} />
          </div>
          {entry.student.tagline && (
            <p className="text-xs text-ink-500 dark:text-ink-400 truncate">
              {entry.student.tagline}
            </p>
          )}
        </div>

        <div className="hidden md:flex items-center gap-2">
          {entry.student.tracks.slice(0, 2).map((t) => (
            <TrackBadge key={t.id} name={t.name} />
          ))}
        </div>

        <div className="flex items-center gap-6 text-xs">
          <div className="text-center">
            <div className="font-bold text-ink-900 dark:text-ink-100">{entry.acceptedCount}</div>
            <div className="text-ink-400">مقبول</div>
          </div>
          <div className="text-center">
            <div className="font-bold text-ink-900 dark:text-ink-100">{entry.totalSubmissions}</div>
            <div className="text-ink-400">تقديم</div>
          </div>
          <ScoreBadge score={entry.averageScore} size="lg" />
        </div>
      </Link>
    </motion.div>
  )
}

function TrendIndicator({ trend, value }: { trend?: 'up' | 'down' | 'same' | null; value?: number | null }) {
  if (!trend || trend === 'same' || !value) {
    return (
      <span className="inline-flex items-center text-ink-400 text-[10px]">
        <Minus size={10} />
      </span>
    )
  }
  if (trend === 'up') {
    return (
      <span className="inline-flex items-center gap-0.5 text-success text-[10px] font-semibold">
        <TrendingUp size={10} />
        +{value}
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-0.5 text-danger text-[10px] font-semibold">
      <TrendingDown size={10} />
      {value}
    </span>
  )
}
