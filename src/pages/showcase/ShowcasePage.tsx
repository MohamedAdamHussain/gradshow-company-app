import { useState, useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Sparkles, SlidersHorizontal, X } from 'lucide-react'
import { AppShell } from '@/components/layout/AppShell'
import { PageHeader } from '@/components/common/PageHeader'
import { ShowcaseCard } from '@/components/common/ShowcaseCard'
import { Button, Select } from '@/components/ui'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { queryKeys } from '@/lib/queryClient'
import { mockGetShowcase, mockGetTracks } from '@/lib/mockData'

export function ShowcasePage() {
  const [trackId, setTrackId] = useState<number | ''>('')

  const filters = useMemo(
    () => ({ trackId: trackId || undefined }),
    [trackId],
  )

  const { data: tracks } = useQuery({
    queryKey: queryKeys.tracks,
    queryFn: mockGetTracks,
  })

  const { data: showcase, isLoading } = useQuery({
    queryKey: queryKeys.showcase(filters),
    queryFn: () => mockGetShowcase(filters),
  })

  return (
    <AppShell title="عرض الأعمال المميّزة">
      <div className="space-y-6">
        <PageHeader
          title="عرض الأعمال المميّزة"
          subtitle="مشاريع الطلاب المقبولة والمرشّحة كأمثلة رائدة — كل مشروع يحتوي على روابط قابلة للنقر وفيديو عرض"
          actions={
            <Select
              value={trackId}
              onChange={(e) => setTrackId(e.target.value ? Number(e.target.value) : '')}
              className="min-w-[200px]"
            >
              <option value="">كل المسارات</option>
              {tracks?.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </Select>
          }
        />

        {/* Hero banner */}
        <div className="bg-gradient-to-br from-gold-50 via-brand-50 to-brand-100 dark:from-gold-900/20 dark:via-brand-900/20 dark:to-brand-900/30 border border-gold-200 dark:border-gold-900/30 rounded-lg p-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-gold-400 to-gold-600 grid place-items-center shadow-md flex-shrink-0">
              <Sparkles size={24} className="text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-base font-bold text-ink-900 dark:text-ink-100 mb-1">
                معرض الأعمال المقبولة
              </h3>
              <p className="text-sm text-ink-600 dark:text-ink-300 leading-relaxed">
                كل مشروع هنا تمّت مراجعته وقبوله من قِبل مسؤول 90Soft. يتميّز المعرض بفيديوهات العرض،
                روابط GitHub والـ Live URL القابلة للنقر. المشاريع المميّزة ⭐ تحمل أعلى التقييمات.
              </p>
            </div>
            {trackId && (
              <Button variant="ghost" size="sm" onClick={() => setTrackId('')}>
                <X size={14} />
                إزالة الفلتر
              </Button>
            )}
          </div>
        </div>

        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-96" />
            ))}
          </div>
        ) : showcase && showcase.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {showcase.map((s, i) => (
              <ShowcaseCard key={s.id} submission={s} delay={i * 0.06} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Sparkles}
            title="لا توجد أعمال مميّزة"
            description={
              trackId
                ? 'لا توجد مشاريع مقبولة في هذا المسار بعد. جرّب مسح الفلتر.'
                : 'ستظهر المشاريع المقبولة هنا بمجرد مراجعتها من قِبل المسؤول.'
            }
          />
        )}
      </div>
    </AppShell>
  )
}
