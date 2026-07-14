import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

// 🥇🥈🥉
export function RankMedal({ rank, size = 'md' }: { rank: number; size?: 'sm' | 'md' | 'lg' }) {
  const sizes = {
    sm: 'w-6 h-6 text-xs',
    md: 'w-9 h-9 text-base',
    lg: 'w-14 h-14 text-2xl',
  }

  const config: Record<number, { bg: string; emoji: string; ring: string }> = {
    1: { bg: 'bg-gradient-to-br from-yellow-300 to-yellow-500', emoji: '🥇', ring: 'ring-2 ring-yellow-300/40' },
    2: { bg: 'bg-gradient-to-br from-slate-200 to-slate-400', emoji: '🥈', ring: 'ring-2 ring-slate-300/40' },
    3: { bg: 'bg-gradient-to-br from-amber-500 to-amber-700', emoji: '🥉', ring: 'ring-2 ring-amber-400/40' },
  }

  if (config[rank]) {
    return (
      <div
        className={cn(
          'rounded-full grid place-items-center font-bold text-white shadow-md flex-shrink-0',
          sizes[size],
          config[rank].bg,
          config[rank].ring,
        )}
      >
        <span className="leading-none">{config[rank].emoji}</span>
      </div>
    )
  }

  // باقي المراكز — رقم فقط
  return (
    <div
      className={cn(
        'rounded-full grid place-items-center font-bold text-ink-600 dark:text-ink-300 bg-ink-100 dark:bg-ink-800 flex-shrink-0',
        sizes[size],
      )}
    >
      <span className="leading-none">{rank}</span>
    </div>
  )
}

// شارة درجة مع لون حسب القيمة
export function ScoreBadge({ score, size = 'md' }: { score: number | null; size?: 'sm' | 'md' | 'lg' }) {
  if (score === null || score === undefined) {
    return (
      <span className={cn(
        'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border bg-ink-100 dark:bg-ink-800 text-ink-400 border-ink-200 dark:border-ink-700',
        size === 'lg' && 'text-sm px-3 py-1.5',
      )}>
        —
      </span>
    )
  }

  const colorClass =
    score >= 9 ? 'bg-success-soft text-success border-success-border'
    : score >= 8 ? 'bg-info-soft text-info border-info-border'
    : score >= 7 ? 'bg-warning-soft text-warning border-warning-border'
    : 'bg-danger-soft text-danger border-danger-border'

  return (
    <span className={cn(
      'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border',
      colorClass,
      size === 'lg' && 'text-sm px-3 py-1.5',
    )}>
      <span className="text-[10px] opacity-70">★</span>
      {Number(score).toFixed(1)}
    </span>
  )
}

// شارة حالة التقديم
export function StatusBadge({ status }: { status: 'pending' | 'accepted' | 'rejected' }) {
  const map = {
    pending: { label: 'قيد المراجعة', variant: 'badge-warning' },
    accepted: { label: 'مقبول', variant: 'badge-success' },
    rejected: { label: 'مرفوض', variant: 'badge-danger' },
  } as const

  const { label, variant } = map[status]
  return <span className={cn('badge', variant)}>{label}</span>
}

// شارة مسار (track)
export function TrackBadge({ name }: { name: string }) {
  return (
    <span className="badge badge-accent">
      {name}
    </span>
  )
}

// شارة نوع المهمة
export function TaskTypeBadge({ type }: { type: 'hw' | 'final' }) {
  return type === 'final' ? (
    <span className="badge badge-accent">مشروع نهائي</span>
  ) : (
    <span className="badge badge-neutral">واجب</span>
  )
}

// Skill Bar — شريط مهارة بنسبة مئوية
export function SkillBar({
  name,
  type,
  score,
  maxScore = 10,
}: {
  name: string
  type: 'technical' | 'soft'
  score: number
  maxScore?: number
}) {
  const percent = Math.min((score / maxScore) * 100, 100)
  const variant = score >= 9 ? 'success' : score >= 7 ? 'default' : 'warning'

  return (
    <div className="flex items-center gap-3 py-2">
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-medium text-ink-700 dark:text-ink-200">{name}</span>
            <span className={cn(
              'text-[10px] px-1.5 py-0.5 rounded font-semibold',
              type === 'technical' ? 'bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-300'
              : 'bg-gold-50 text-gold-700 dark:bg-gold-900/30 dark:text-gold-300'
            )}>
              {type === 'technical' ? 'تقني' : 'شخصي'}
            </span>
          </div>
          <span className="text-xs font-bold text-ink-700 dark:text-ink-200">
            {Number(score).toFixed(1)}<span className="text-ink-400">/{maxScore}</span>
          </span>
        </div>
        <div className="h-2 bg-ink-100 dark:bg-ink-800 rounded-full overflow-hidden">
          <div
            className={cn(
              'h-full rounded-full transition-all duration-700',
              variant === 'success' && 'bg-success',
              variant === 'default' && 'bg-brand-500',
              variant === 'warning' && 'bg-warning',
            )}
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>
    </div>
  )
}

// شارة نوع الهاكاثون
export function HackathonStatusBadge({ status }: { status?: 'upcoming' | 'active' | 'completed' }) {
  if (!status) return null
  const map = {
    upcoming: { label: 'قادم', variant: 'badge-info' },
    active: { label: 'جاري', variant: 'badge-success' },
    completed: { label: 'منتهي', variant: 'badge-neutral' },
  } as const
  const { label, variant } = map[status]
  return <span className={cn('badge', variant)}>{label}</span>
}

// Empty Box icon fallback
export function IconBox({ icon: Icon, className }: { icon: LucideIcon; className?: string }) {
  return (
    <div className={cn('grid place-items-center rounded-md', className)}>
      <Icon size={16} />
    </div>
  )
}
