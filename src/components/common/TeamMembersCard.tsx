import { Users, Crown } from 'lucide-react'
import { Avatar } from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/Badge'
import { Progress } from '@/components/ui/Progress'
import type { Submission, SubmissionTeamMember } from '@/types'

/**
 * ✨ بطاقة عرض أعضاء الفريق + نسب المساهمة (للشركة).
 * تظهر فقط لتقديمات الفرق (isTeamSubmission = true).
 */
export function TeamMembersCard({ submission }: { submission: Submission }) {
  if (!submission.isTeamSubmission || !submission.teamMembers?.length) {
    return null
  }

  const members = submission.teamMembers
  const leader = members.find((m) => m.isLeader)
  const otherMembers = members.filter((m) => !m.isLeader)
  const hasUnsetContributions = members.some(
    (m) => m.contributionPercentage === null || m.contributionPercentage === undefined,
  )

  return (
    <div className="rounded-lg border border-ink-200 dark:border-ink-800 bg-white dark:bg-ink-900 p-4 mb-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-md bg-brand-50 dark:bg-brand-900/20 grid place-items-center">
            <Users size={16} className="text-brand-500" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-ink-900 dark:text-ink-100">فريق المشروع</h4>
            <p className="text-xs text-ink-400">
              {members.length} أعضاء · نسب المساهمة في المشروع
            </p>
          </div>
        </div>
        <Badge variant="info">مشروع جماعي</Badge>
      </div>

      <div className="space-y-2">
        {leader && <MemberRow member={leader} />}
        {otherMembers.map((member) => (
          <MemberRow key={member.id} member={member} />
        ))}
      </div>

      {hasUnsetContributions && (
        <div className="mt-3 p-2 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-md">
          <p className="text-xs text-amber-700 dark:text-amber-300">
            ⏳ نسب المساهمة لم تُضبط بعد من قِبل المسؤول.
          </p>
        </div>
      )}
    </div>
  )
}

function MemberRow({ member }: { member: SubmissionTeamMember }) {
  const contribution = member.contributionPercentage
  const hasContribution = contribution !== null && contribution !== undefined
  const memberName = member.user?.name ?? 'عضو الفريق'

  return (
    <div className="flex items-center gap-3 p-2 rounded-md bg-ink-50 dark:bg-ink-800/50">
      <Avatar src={member.user?.avatar} name={memberName} size="sm" />

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-semibold text-xs text-ink-900 dark:text-ink-100">{memberName}</span>
          {member.isLeader && (
            <Badge variant="accent">
              <Crown size={9} />
              قائد
            </Badge>
          )}
        </div>
        {member.contributionNotes && (
          <p className="text-[11px] text-ink-400 mt-0.5 truncate">{member.contributionNotes}</p>
        )}
      </div>

      <div className="flex-shrink-0 w-16 text-left">
        {hasContribution ? (
          <div>
            <div className="text-sm font-bold text-brand-500 mb-0.5">{contribution}%</div>
            <Progress value={contribution} />
          </div>
        ) : (
          <span className="text-xs text-ink-400">—</span>
        )}
      </div>
    </div>
  )
}
