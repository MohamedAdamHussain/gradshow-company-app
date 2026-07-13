import { useState, useMemo, type FormEvent } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Search, SlidersHorizontal, X, Users } from 'lucide-react'
import { AppShell } from '@/components/layout/AppShell'
import { PageHeader } from '@/components/common/PageHeader'
import { StudentCard } from '@/components/common/StudentCard'
import { Button, Input, Select } from '@/components/ui'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { queryKeys } from '@/lib/queryClient'
import { mockGetStudents, mockGetTracks, mockGetActiveBatches } from '@/lib/mockData'
import type { StudentFilters } from '@/types'

export function StudentsListPage() {
  const [search, setSearch] = useState('')
  const [trackId, setTrackId] = useState<number | ''>('')
  const [minScore, setMinScore] = useState<number | ''>('')
  const [sort, setSort] = useState<'rank' | 'score' | 'name' | 'recent'>('rank')
  const [showFilters, setShowFilters] = useState(false)

  const filters: StudentFilters = useMemo(
    () => ({
      search: search.trim() || undefined,
      trackId: trackId || undefined,
      minScore: minScore !== '' ? Number(minScore) : undefined,
      sort,
    }),
    [search, trackId, minScore, sort],
  )

  const { data: tracks } = useQuery({
    queryKey: queryKeys.tracks,
    queryFn: mockGetTracks,
  })

  const { data: batches } = useQuery({
    queryKey: queryKeys.batches,
    queryFn: mockGetActiveBatches,
  })

  const { data: students, isLoading } = useQuery({
    queryKey: queryKeys.students(filters),
    queryFn: () => mockGetStudents(filters),
  })

  const hasActiveFilters = !!(search || trackId || minScore !== '')

  const clearFilters = () => {
    setSearch('')
    setTrackId('')
    setMinScore('')
  }

  const handleSubmit = (e: FormEvent) => e.preventDefault()

  return (
    <AppShell title="استعراض الطلاب">
      <div className="space-y-6">
        <PageHeader
          title="استعراض الطلاب"
          subtitle={
            students?.length
              ? `${students.length} طالب متاح للاستعراض`
              : 'استعرض ملفات الخريجين وأعمالهم التفصيلية'
          }
        />

        {/* Search + Filters Bar */}
        <div className="bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-800 rounded-lg p-4">
          <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-3">
            <div className="flex-1 relative">
              <Search size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-400 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ابحث بالاسم، المهارة، أو المسار..."
                className="form-input pr-10"
              />
            </div>
            <Select
              value={sort}
              onChange={(e) => setSort(e.target.value as typeof sort)}
              className="md:w-[180px]"
            >
              <option value="rank">الأفضل أولاً</option>
              <option value="score">الأعلى تقييماً</option>
              <option value="name">الاسم (أ-ي)</option>
              <option value="recent">الأحدث</option>
            </Select>
            <Button
              type="button"
              variant={showFilters || hasActiveFilters ? 'primary' : 'secondary'}
              onClick={() => setShowFilters(!showFilters)}
            >
              <SlidersHorizontal size={16} />
              فلترة متقدمة
            </Button>
          </form>

          {showFilters && (
            <div className="mt-4 pt-4 border-t border-ink-100 dark:border-ink-800 grid md:grid-cols-3 gap-3">
              <Select
                label="المسار"
                value={trackId}
                onChange={(e) => setTrackId(e.target.value ? Number(e.target.value) : '')}
              >
                <option value="">كل المسارات</option>
                {tracks?.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </Select>
              <Select
                label="الحد الأدنى للدرجة"
                value={minScore}
                onChange={(e) => setMinScore(e.target.value ? Number(e.target.value) : '')}
              >
                <option value="">أي درجة</option>
                <option value="9">9.0 فأعلى</option>
                <option value="8">8.0 فأعلى</option>
                <option value="7">7.0 فأعلى</option>
                <option value="5">5.0 فأعلى</option>
              </Select>
              <div className="flex items-end">
                {hasActiveFilters ? (
                  <Button variant="ghost" onClick={clearFilters} className="w-full">
                    <X size={14} />
                    مسح الفلاتر
                  </Button>
                ) : (
                  <div className="text-xs text-ink-400 px-2">
                    استخدم الفلاتر لتضييق النتائج
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Results */}
        {isLoading ? (
          <div className="grid md:grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-48" />
            ))}
          </div>
        ) : students && students.length > 0 ? (
          <div className="grid md:grid-cols-2 gap-4">
            {students.map((s, i) => (
              <StudentCard key={s.id} student={s} rank={i + 1} delay={i * 0.05} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Users}
            title="لا توجد نتائج مطابقة"
            description={
              hasActiveFilters
                ? 'لم يتم العثور على طلاب بالفلاتر المحددة. جرّب تعديل الفلاتر أو مسحها.'
                : 'لم يتم العثور على طلاب بعد.'
            }
            action={
              hasActiveFilters ? (
                <Button onClick={clearFilters} variant="secondary">
                  <X size={14} />
                  مسح الفلاتر
                </Button>
              ) : undefined
            }
          />
        )}
      </div>
    </AppShell>
  )
}
