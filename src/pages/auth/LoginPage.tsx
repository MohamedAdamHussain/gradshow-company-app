import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, Lock, ArrowLeft, Building2, AlertCircle } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { Logo } from '@/components/ui/Logo'
import { Button, Input } from '@/components/ui'
import { toast } from 'sonner'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string })?.from ?? '/dashboard'

  // ✨ P1: بيانات افتراضية فقط في وضع التطوير
  const [email, setEmail] = useState(import.meta.env.DEV ? 'hr@techcorp.sa' : '')
  const [password, setPassword] = useState(import.meta.env.DEV ? 'password' : '')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      await login({ email, password })
      toast.success('تم تسجيل الدخول بنجاح! أهلاً بك في بوابة الشركات')
      navigate(from, { replace: true })
    } catch (err: any) {
      setError(err?.message ?? 'تعذّر تسجيل الدخول. تحقق من بياناتك')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-ink-50 dark:bg-ink-950">
      {/* Form Side */}
      <div className="flex items-center justify-center p-6 md:p-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md"
        >
          <div className="mb-8">
            <Logo size="lg" />
          </div>

          <div className="mb-8">
            <h1 className="text-3xl font-bold text-ink-900 dark:text-ink-100 mb-2">
              أهلاً بك في بوابة الشركات
            </h1>
            <p className="text-ink-500 dark:text-ink-400">
              اكتشف أفضل الخريجين من برامج 90Soft التدريبية واستعرض أعمالهم المميزة.
            </p>
          </div>

          {error && (
            <div className="mb-5 flex items-start gap-2 p-3 rounded-md bg-danger-soft border border-danger-border text-danger text-sm">
              <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <Input
                type="email"
                name="email"
                label="البريد الإلكتروني للشركة"
                placeholder="hr@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
              <Mail size={16} className="absolute left-3.5 top-[42px] text-ink-400 pointer-events-none" />
            </div>

            <div className="relative">
              <Input
                type="password"
                name="password"
                label="كلمة المرور"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
              <Lock size={16} className="absolute left-3.5 top-[42px] text-ink-400 pointer-events-none" />
            </div>

            <Button type="submit" block size="lg" disabled={submitting} className="mt-2">
              {submitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  جاري الدخول...
                </>
              ) : (
                'تسجيل الدخول'
              )}
            </Button>
          </form>

          <div className="mt-8 pt-6 border-t border-ink-100 dark:border-ink-800 flex items-center justify-between text-sm">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-ink-500 hover:text-brand-600 transition-colors"
            >
              <ArrowLeft size={14} />
              العودة للرئيسية
            </Link>
            <span className="text-ink-400">
              ليس لديك حساب؟ <span className="text-brand-600 font-semibold">تواصل مع 90Soft</span>
            </span>
          </div>

          <div className="mt-6 p-3 rounded-md bg-info-soft border border-info-border text-info text-xs flex items-start gap-2">
            <Building2 size={14} className="flex-shrink-0 mt-0.5" />
            <div>
              <strong>للتجربة:</strong> استخدم أي بريد وكلمة مرور للدخول إلى الواجهة التجريبية.
              الحسابات الحقيقية تُنشأ من قِبل مسؤول 90Soft فقط.
            </div>
          </div>
        </motion.div>
      </div>

      {/* Hero Side */}
      <div className="hidden lg:flex flex-col justify-center p-12 bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: `radial-gradient(circle at 20% 30%, white 1px, transparent 1px), radial-gradient(circle at 80% 70%, white 1px, transparent 1px)`,
          backgroundSize: '40px 40px',
        }} />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="relative z-10 max-w-md"
        >
          <div className="mb-6 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm text-sm">
            <Building2 size={14} />
            بوابة الشركات
          </div>
          <h2 className="text-4xl font-bold leading-tight mb-4">
            اكتشف المواهب السعودية الصاعدة
          </h2>
          <p className="text-white/80 leading-relaxed mb-8">
            منصة GradShow تربطك بأفضل الخريجين من برامج 90Soft التدريبية.
            استعرض أعمالهم، شاهد فيديوهات عرضهم، واتخذ قرارات توظيفك بثقة.
          </p>

          <div className="grid grid-cols-3 gap-4">
            <Stat number="+50" label="خريج مؤهّل" />
            <Stat number="+200" label="مشروع مقبول" />
            <Stat number="100%" label="تقييم شفّاف" />
          </div>
        </motion.div>
      </div>
    </div>
  )
}

function Stat({ number, label }: { number: string; label: string }) {
  return (
    <div className="text-center">
      <div className="text-3xl font-bold mb-1">{number}</div>
      <div className="text-xs text-white/70">{label}</div>
    </div>
  )
}
