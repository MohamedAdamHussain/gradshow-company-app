import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Code as GithubIcon, ExternalLink, PlayCircle, FileText, Sparkles, Users, Crown } from 'lucide-react'
import { Avatar } from '@/components/ui/Avatar'
import { ScoreBadge, TaskTypeBadge } from '@/components/ui/CompanyBadges'
import type { Submission } from '@/types'

interface ShowcaseCardProps {
  submission: Submission
  delay?: number
}

export function ShowcaseCard({ submission, delay = 0 }: ShowcaseCardProps) {
  // ✨ TEAM EVALUATION: استخدم اسم الفريق أو اسم الطالب
  const userName = submission.user?.name ?? submission.team?.name ?? 'طالب'
  const hasVideo = !!submission.videoUrl
  const isTeamSubmission = submission.isTeamSubmission
  const teamMembers = submission.teamMembers ?? []

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
      className="bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-800 rounded-lg overflow-hidden hover:shadow-lg hover:border-brand-300 dark:hover:border-brand-700 transition-all flex flex-col"
    >
      {/* Video / Live URL preview */}
      <div className="relative aspect-video bg-gradient-to-br from-ink-100 to-ink-200 dark:from-ink-800 dark:to-ink-950 grid place-items-center overflow-hidden">
        {hasVideo ? (
          <a
            href={submission.videoUrl!}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute inset-0 grid place-items-center group"
            title="تشغيل الفيديو"
          >
            <div className="w-16 h-16 rounded-full bg-white/90 dark:bg-ink-900/90 grid place-items-center shadow-lg group-hover:scale-110 transition-transform">
              <PlayCircle size={36} className="text-brand-600" />
            </div>
            <div className="absolute bottom-2 right-2 px-2 py-0.5 bg-ink-950/70 text-white text-[10px] rounded">
              فيديو عرض
            </div>
          </a>
        ) : (
          <div className="text-ink-400 text-sm">لا يوجد فيديو</div>
        )}

        {/* ✨ بادج مميّز */}
        {submission.isFeatured && (
          <div className="absolute top-2 left-2 flex items-center gap-1 px-2 py-0.5 rounded-full bg-gold-500 text-white text-[10px] font-bold shadow-md">
            <Sparkles size={11} />
            مميّز
          </div>
        )}

        {/* ✨ TEAM EVALUATION: بادج "مشروع جماعي" */}
        {isTeamSubmission && (
          <div className="absolute top-2 right-2 flex items-center gap-1 px-2 py-0.5 rounded-full bg-info text-white text-[10px] font-bold shadow-md">
            <Users size={11} />
            جماعي · {submission.participantsCount} أعضاء
          </div>
        )}

        <div className={`absolute ${isTeamSubmission ? 'top-10' : 'top-2'} right-2`}>
          <ScoreBadge score={submission.score} size="sm" />
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 flex flex-col p-5">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="text-base font-bold text-ink-900 dark:text-ink-100 line-clamp-2 flex-1">
            {submission.task?.title ?? submission.hackathon?.title ?? 'مشروع'}
          </h3>
        </div>

        {submission.task && (
          <div className="mb-3">
            <TaskTypeBadge type={submission.task.type} />
          </div>
        )}

        {submission.notes && (
          <p className="text-sm text-ink-500 dark:text-ink-400 line-clamp-2 mb-4">
            {submission.notes}
          </p>
        )}

        {/* ✨ TEAM EVALUATION: عرض أعضاء الفريق للمشاريع الجماعية */}
        {isTeamSubmission && teamMembers.length > 0 && (
          <div className="mb-3 p-2 rounded-md bg-ink-50 dark:bg-ink-800/50">
            <div className="text-xs font-semibold text-ink-500 mb-2 flex items-center gap-1">
              <Users size={11} />
              أعضاء الفريق:
            </div>
            <div className="flex flex-wrap gap-2">
              {teamMembers.slice(0, 4).map((member) => (
                <div
                  key={member.id}
                  className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-800"
                  title={member.contributionNotes ?? undefined}
                >
                  <Avatar name={member.user?.name ?? 'عضو'} size="sm" src={member.user?.avatar} />
                  <span className="text-[11px] font-semibold text-ink-700 dark:text-ink-200">
                    {member.user?.name ?? 'عضو'}
                  </span>
                  {member.isLeader && <Crown size={10} className="text-accent-500" />}
                  {member.contributionPercentage != null && (
                    <span className="text-[10px] text-brand-500 font-bold">
                      {member.contributionPercentage}%
                    </span>
                  )}
                </div>
              ))}
              {teamMembers.length > 4 && (
                <span className="text-[11px] text-ink-400 self-center">
                  +{teamMembers.length - 4} أعضاء
                </span>
              )}
            </div>
          </div>
        )}

        {/* Student row */}
        <Link
          to={submission.userId ? `/students/${submission.userId}` : '#'}
          className="flex items-center gap-2 pt-3 border-t border-ink-100 dark:border-ink-800 mb-3 hover:bg-ink-50 dark:hover:bg-ink-800 -mx-5 -mb-5 px-5 pb-4 transition-colors"
        >
          <Avatar name={userName} size="sm" />
          <div className="flex-1 min-w-0">
            <div className="text-xs font-semibold text-ink-900 dark:text-ink-100 truncate">
              {userName}
              {isTeamSubmission && submission.team?.name && (
                <span className="text-ink-400 font-normal"> · {submission.team.name}</span>
              )}
            </div>
            <div className="text-[11px] text-ink-400">
              {submission.createdAt ? new Date(submission.createdAt).toLocaleDateString('ar-SA-u-ca-gregory') : ''}
            </div>
          </div>
        </Link>

        {/* Links */}
        <div className="flex items-center gap-1.5">
          {submission.githubUrl && (
            <a
              href={submission.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-xs font-semibold border border-ink-200 dark:border-ink-800 text-ink-700 dark:text-ink-200 hover:bg-ink-50 dark:hover:bg-ink-800 transition-colors"
              title="GitHub"
            >
              <GithubIcon size={14} />
              الكود
            </a>
          )}
          {submission.liveUrl && (
            <a
              href={submission.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-xs font-semibold bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-300 hover:bg-brand-100 dark:hover:bg-brand-900/50 transition-colors"
              title="Live URL"
            >
              <ExternalLink size={14} />
              تجربة
            </a>
          )}
          {submission.filePath && (
            <a
              href={submission.fileUrl ?? submission.filePath}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-xs font-semibold border border-ink-200 dark:border-ink-800 text-ink-600 dark:text-ink-300 hover:bg-ink-50 dark:hover:bg-ink-800 transition-colors"
              title="ملف"
            >
              <FileText size={14} />
            </a>
          )}
        </div>
      </div>
    </motion.article>
  )
}
