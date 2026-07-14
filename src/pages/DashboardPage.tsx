import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Users, Sparkles, Trophy, TrendingUp, Target, Award, ChevronLeft } from 'lucide-react'
import { motion } from 'framer-motion'
import { AppShell } from '@/components/layout/AppShell'
import { StatCard } from '@/components/common/StatCard'
import { StudentCard } from '@/components/common/StudentCard'
import { ShowcaseCard } from '@/components/common/ShowcaseCard'
import { EmptyState } from '@/components/ui/EmptyState'
import { Skeleton } from '@/components/ui/Skeleton'
import { queryKeys } from '@/lib/queryClient'
import { mockGetDashboardStats, mockGetStudents, mockGetShowcase, mockGetLeaderboard } from '@/lib/mockData'

export function DashboardPage() {
  return (
    <AppShell title="لوحة التحكم">
      <DashboardContent />
    </AppShell>
  )
}

function DashboardContent() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: queryKeys.stats,
    queryFn: mockGetDashboardStats,
  })

  const { data: topStudents } = useQuery({
    queryKey: queryKeys.leaderboard(),
    queryFn: () => mockGetLeaderboard(),
  })

  const { data: featured } = useQuery({
    queryKey: queryKeys.showcase({ limit: 3 }),
    queryFn: () => mockGetShowcase(),
  })

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-brand-600 to-brand-800 rounded-xl p-6 md:p-8 text-white relative overflow-hidden"
      >
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: 'radial-gradient(circle at 30% 50%, white 1.5px, transparent 1.5px)',
          backgroundSize: '32px 32px',
        }} />
        <div className="relative z-10">
          <h1 className="text-2xl md:text-3xl font-bold mb-2">
            مرحباً بك في بوابة الشركات 👋
          </h1>
          <p className="text-white/80 max-w-2xl">
            استعرض أفضل المواهب من خريجي 90Soft. كل طالب لديه ملف شخصي غني يعرض أعماله،
            مهاراته، وفيديوهات عرضه التقديمية. ابدأ بالاطلاع على المتصدرين أو استكشف الأعمال المميزة.
          </p>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {statsLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-28" />
          ))
        ) : stats ? (
          <>
            <StatCard label="إجمالي الطلاب" value={stats.totalStudents} icon={Users} variant="accent" delay={0} />
            <StatCard label="الأعمال المقبولة" value={stats.acceptedSubmissions} icon={Sparkles} variant="success" delay={0.05} />
            <StatCard label="هاكاثون نشط" value={stats.activeHackathons} icon={Target} variant="warning" delay={0.1} />
            <StatCard label="أعلى متوسط" value={(stats.topAverageScore ?? 0).toFixed(1)} icon={TrendingUp} variant="info" delay={0.15} />
            <StatCard label="مشاريع مميزة" value={stats.featuredProjects} icon={Award} variant="accent" delay={0.2} />
            <StatCard label="الدفعات" value={stats.batchesCount} icon={Trophy} variant="default" delay={0.25} />
          </>
        ) : null}
      </div>

      {/* Top 3 Students */}
      <section>
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl font-bold text-ink-900 dark:text-ink-100 flex items-center gap-2">
              <Trophy size={20} className="text-gold-500" />
              المتصدرون
            </h2>
            <p className="text-sm text-ink-500 dark:text-ink-400 mt-1">
              أفضل 3 طلاب حسب متوسط الدرجات
            </p>
          </div>
          <Link
            to="/leaderboard"
            className="text-sm font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1"
          >
            عرض الكل
            <ChevronLeft size={14} />
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          {topStudents?.slice(0, 3).map((entry, i) => (
            <StudentCard key={entry.student.id} student={entry.student} rank={entry.rank} delay={i * 0.1} />
          ))}
        </div>
      </section>

      {/* Featured Projects */}
      <section>
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl font-bold text-ink-900 dark:text-ink-100 flex items-center gap-2">
              <Sparkles size={20} className="text-gold-500" />
              مشاريع مميّزة
            </h2>
            <p className="text-sm text-ink-500 dark:text-ink-400 mt-1">
              أعمال مقبولة ومرشّحة كأمثلة رائدة
            </p>
          </div>
          <Link
            to="/showcase"
            className="text-sm font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1"
          >
            عرض الكل
            <ChevronLeft size={14} />
          </Link>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {featured?.slice(0, 3).map((s, i) => (
            <ShowcaseCard key={s.id} submission={s} delay={i * 0.1} />
          ))}
          {featured?.length === 0 && (
            <div className="col-span-full">
              <EmptyState
                icon={Sparkles}
                title="لا توجد مشاريع مميزة بعد"
                description="ستظهر المشاريع المقبولة هنا بمجرد مراجعتها من قِبل المسؤول."
              />
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
