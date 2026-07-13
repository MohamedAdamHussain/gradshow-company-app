import { Clock, Building2, LogOut, Settings } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/Button'
import { Logo } from '@/components/ui/Logo'

// ✨ P1: صفحة الانتظار للشركات غير المُتحقَّقة
export function PendingApprovalPage() {
  const { user, logout } = useAuth()

  return (
    <div className="min-h-screen grid place-items-center bg-ink-50 dark:bg-ink-950 p-6">
      <div className="max-w-lg w-full bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-800 rounded-xl p-8 text-center">
        <div className="mb-6 flex justify-center">
          <Logo size="lg" />
        </div>

        <div className="w-20 h-20 mx-auto mb-6 bg-warning-soft rounded-full grid place-items-center">
          <Clock size={40} className="text-warning animate-pulse" />
        </div>

        <h1 className="text-2xl font-bold text-ink-900 dark:text-ink-100 mb-3">
          حسابك بانتظار الموافقة
        </h1>

        <p className="text-sm text-ink-500 dark:text-ink-400 mb-6 leading-relaxed">
          مرحباً <strong className="text-ink-700 dark:text-ink-200">
            {user?.companyProfile?.companyName ?? user?.name}
          </strong>! تم إنشاء حساب شركتك بنجاح، وهو الآن بانتظار موافقة مسؤول GradShow.
          ستتمكن من الوصول لبيانات الطلاب وأعمالهم فور تفعيل حسابك.
        </p>

        <div className="p-4 bg-info-soft border border-info-border rounded-md mb-6 text-right">
          <div className="flex items-start gap-2">
            <Building2 size={16} className="text-info flex-shrink-0 mt-0.5" />
            <div className="text-sm text-ink-600 dark:text-ink-300">
              <strong className="text-info">حالة الحساب:</strong> بانتظار الموافقة
              <br />
              <span className="text-xs text-ink-400">
                يمكنك تعديل ملف شركتك (الاسم، الموقع، الشعار) في انتظار الموافقة.
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <Link to="/profile">
            <Button variant="primary" block size="lg">
              <Settings size={16} />
              تعديل ملف الشركة
            </Button>
          </Link>
          <Button
            variant="ghost"
            block
            onClick={() => { void logout() }}
          >
            <LogOut size={14} />
            تسجيل الخروج
          </Button>
        </div>

        <p className="text-xs text-ink-400 mt-6">
          للاستفسار عن حالة الموافقة، تواصل مع إدارة GradShow.
        </p>
      </div>
    </div>
  )
}
