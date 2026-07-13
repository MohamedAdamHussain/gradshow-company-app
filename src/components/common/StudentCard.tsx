import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Code as GithubIcon, Briefcase as LinkedinIcon, ChevronLeft } from 'lucide-react'
import { Avatar } from '@/components/ui/Avatar'
import { ScoreBadge, TrackBadge, RankMedal } from '@/components/ui/CompanyBadges'
import type { StudentProfile } from '@/types'

interface StudentCardProps {
  student: StudentProfile
  rank?: number
  delay?: number
}

export function StudentCard({ student, rank, delay = 0 }: StudentCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
    >
      <div
        className="block bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-800 rounded-lg p-5 hover:border-brand-300 dark:hover:border-brand-700 hover:shadow-md transition-all group"
      >
        {/* منطقة قابلة للنقر للملف — بدون <a> متداخلة مع روابط GitHub/LinkedIn */}
        <Link
          to={`/students/${student.id}`}
          className="block"
          aria-label={`عرض ملف ${student.name}`}
        >
          <div className="flex items-start gap-4 mb-4">
            {rank !== undefined && <RankMedal rank={rank} size="md" />}
            <Avatar name={student.name} size="lg" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-base font-bold text-ink-900 dark:text-ink-100 truncate group-hover:text-brand-600 transition-colors">
                  {student.name}
                </h3>
                {rank !== undefined && rank <= 3 && (
                  <span className="text-xs text-gold-600 dark:text-gold-400 font-semibold">
                    ⭐
                  </span>
                )}
              </div>
              {student.tagline && (
                <p className="text-sm text-ink-500 dark:text-ink-400 line-clamp-1 mb-2">
                  {student.tagline}
                </p>
              )}
              <div className="flex items-center gap-2 flex-wrap">
                {student.tracks.slice(0, 3).map((track) => (
                  <TrackBadge key={track.id} name={track.name} />
                ))}
              </div>
            </div>
            <ScoreBadge score={student.averageScore ?? null} />
          </div>
        </Link>

        {student.bio && (
          <p className="text-sm text-ink-600 dark:text-ink-300 line-clamp-2 mb-4">
            {student.bio}
          </p>
        )}

        <div className="flex items-center justify-between gap-3 pt-3 border-t border-ink-100 dark:border-ink-800">
          <div className="flex items-center gap-2 text-ink-400">
            {student.githubUrl && (
              <a
                href={student.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 rounded hover:bg-ink-100 dark:hover:bg-ink-800 hover:text-ink-700 dark:hover:text-ink-200 transition-colors"
                title="GitHub"
              >
                <GithubIcon size={15} />
              </a>
            )}
            {student.linkedinUrl && (
              <a
                href={student.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 rounded hover:bg-ink-100 dark:hover:bg-ink-800 hover:text-ink-700 dark:hover:text-ink-200 transition-colors"
                title="LinkedIn"
              >
                <LinkedinIcon size={15} />
              </a>
            )}
          </div>

          <Link
            to={`/students/${student.id}`}
            className="flex items-center gap-4 text-xs text-ink-500 dark:text-ink-400"
          >
            <span>
              <strong className="text-ink-900 dark:text-ink-100">{student.acceptedCount ?? 0}</strong> مقبول
            </span>
            <span>
              <strong className="text-ink-900 dark:text-ink-100">{student.totalSubmissions ?? 0}</strong> تقديم
            </span>
            <span className="flex items-center gap-1 text-brand-600 dark:text-brand-400 font-semibold">
              عرض الملف
              <ChevronLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
            </span>
          </Link>
        </div>
      </div>
    </motion.div>
  )
}
