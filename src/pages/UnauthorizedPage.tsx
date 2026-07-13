import { Link } from 'react-router-dom'
import { ShieldAlert, LogOut } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/Button'

export function UnauthorizedPage() {
  const { logout } = useAuth()

  return (
    <div className="min-h-screen grid place-items-center bg-ink-50 dark:bg-ink-950 p-6">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 mx-auto mb-6 bg-danger-soft rounded-full grid place-items-center">
          <ShieldAlert size={40} className="text-danger" />
        </div>
        <h1 className="text-2xl font-bold text-ink-900 dark:text-ink-100 mb-3">
          غير مصرح بالوصول
        </h1>
        <p className="text-sm text-ink-500 dark:text-ink-400 mb-6 leading-relaxed">
          هذا الحساب ليس لديه صلاحية وصول الشركات. يجب تسجيل الدخول بحساب شركة مُسجّل من قِبل مسؤول 90Soft.
        </p>
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="danger"
            onClick={() => { void logout() }}
          >
            <LogOut size={14} />
            تسجيل الخروج
          </Button>
          <Link to="/login">
            <Button variant="secondary">العودة لتسجيل الدخول</Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
