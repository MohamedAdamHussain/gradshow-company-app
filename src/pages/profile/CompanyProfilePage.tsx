import { useState, useEffect, type FormEvent, useRef } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import {
  Save, Building2, Globe, Upload, Trash2, Mail, Camera,
  AlertCircle, CheckCircle2,
} from 'lucide-react'
import { AppShell } from '@/components/layout/AppShell'
import { PageHeader } from '@/components/common/PageHeader'
import { Card, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { Avatar } from '@/components/ui/Avatar'
import { toast } from 'sonner'
import {
  mockGetCompanyProfile,
  mockUpdateCompanyProfile,
  mockUploadCompanyLogo,
  mockDeleteCompanyLogo,
} from '@/lib/mockData'
import { useAuth } from '@/context/AuthContext'
import { cn } from '@/lib/utils'

// ✨ P1: صفحة تعديل ملف الشركة
// متاحة حتى للشركات غير المُتحقَّقة (قبل الموافقة)

const queryKeys = {
  companyProfile: ['company-profile'] as const,
}

export function CompanyProfilePage() {
  const { user, invalidateUser } = useAuth()
  const queryClient = useQueryClient()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [submitting, setSubmitting] = useState(false)

  const { data: profile, isLoading } = useQuery({
    queryKey: queryKeys.companyProfile,
    queryFn: mockGetCompanyProfile,
  })

  const [form, setForm] = useState({
    company_name: '',
    website: '',
  })

  // ✨ املأ الفورم عند تحميل البيانات
  useEffect(() => {
    if (profile) {
      setForm({
        company_name: profile.companyName ?? profile.company_name ?? '',
        website: profile.website ?? '',
      })
    }
  }, [profile])

  const updateMutation = useMutation({
    mutationFn: (data: typeof form) => mockUpdateCompanyProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.companyProfile })
      invalidateUser()
      toast.success('تم تحديث ملف الشركة بنجاح')
    },
    onError: (err: any) => toast.error(err?.message ?? 'فشل التحديث'),
  })

  const uploadLogoMutation = useMutation({
    mutationFn: (file: File) => mockUploadCompanyLogo(file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.companyProfile })
      invalidateUser()
      toast.success('تم تحديث الشعار')
    },
    onError: (err: any) => toast.error(err?.message ?? 'فشل رفع الشعار'),
  })

  const deleteLogoMutation = useMutation({
    mutationFn: () => mockDeleteCompanyLogo(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.companyProfile })
      invalidateUser()
      toast.success('تم حذف الشعار')
    },
    onError: (err: any) => toast.error(err?.message ?? 'فشل الحذف'),
  })

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (submitting || updateMutation.isPending) return
    if (!form.company_name.trim()) {
      toast.error('اسم الشركة مطلوب')
      return
    }
    setSubmitting(true)
    updateMutation.mutate(form, { onSettled: () => setSubmitting(false) })
  }

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      toast.error('حجم الشعار يجب ألا يتجاوز 2MB')
      return
    }
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) {
      toast.error('صيغة الشعار غير مدعومة. المسموح: JPG, PNG, WebP, GIF')
      return
    }
    uploadLogoMutation.mutate(file)
  }

  if (isLoading) {
    return (
      <AppShell title="ملف الشركة">
        <div className="space-y-4">
          <div className="skeleton h-12" />
          <div className="skeleton h-64" />
        </div>
      </AppShell>
    )
  }

  const companyName = profile?.companyName ?? profile?.company_name ?? form.company_name
  const website = profile?.website ?? form.website
  const logo = profile?.logo ?? user?.companyProfile?.logo ?? null
  const isVerified = user?.isVerified !== false

  return (
    <AppShell title="ملف الشركة">
      <PageHeader
        title="ملف الشركة"
        subtitle="عدّل اسم شركتك وموقعك الإلكتروني وشعارك"
        breadcrumbs={[{ label: 'لوحة التحكم', to: '/dashboard' }, { label: 'ملف الشركة' }]}
      />

      {/* ✨ تنبيه حالة التحقق */}
      {!isVerified && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-5 rounded-xl p-4 flex items-start gap-3 bg-warning-soft border border-warning-border"
        >
          <AlertCircle size={20} className="text-warning flex-shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold text-sm text-warning mb-1">
              حسابك بانتظار الموافقة
            </div>
            <div className="text-xs text-ink-600 dark:text-ink-300">
              يمكنك تعديل ملف شركتك الآن. سيتم تفعيل وصولك لبيانات الطلاب بعد موافقة المسؤول.
            </div>
          </div>
        </motion.div>
      )}

      {isVerified && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-5 rounded-xl p-4 flex items-start gap-3 bg-success-soft border border-success-border"
        >
          <CheckCircle2 size={20} className="text-success flex-shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold text-sm text-success mb-1">
              حسابك مُفعّل ✓
            </div>
            <div className="text-xs text-ink-600 dark:text-ink-300">
              يمكنك الوصول لبيانات الطلاب وأعمالهم المميزة.
            </div>
          </div>
        </motion.div>
      )}

      <form onSubmit={handleSubmit} className="max-w-2xl space-y-5">
        {/* Logo Upload */}
        <Card>
          <CardTitle className="mb-4 flex items-center gap-2">
            <Building2 size={18} className="text-brand-500" />
            شعار الشركة
          </CardTitle>

          <div className="flex items-center gap-5">
            <div className="flex-shrink-0">
              {logo ? (
                <img
                  src={logo}
                  alt={companyName}
                  className="w-24 h-24 rounded-xl object-cover border border-ink-200 dark:border-ink-800"
                />
              ) : (
                <div className="w-24 h-24 rounded-xl bg-ink-100 dark:bg-ink-800 grid place-items-center">
                  <Building2 size={32} className="text-ink-400" />
                </div>
              )}
            </div>

            <div className="flex-1">
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleLogoUpload}
              />
              <div className="flex gap-2 flex-wrap">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadLogoMutation.isPending}
                >
                  {uploadLogoMutation.isPending ? (
                    <><span className="w-3.5 h-3.5 border-2 border-ink-400 border-t-transparent rounded-full animate-spin" />جاري...</>
                  ) : (
                    <><Camera size={14} />تغيير الشعار</>
                  )}
                </Button>
                {logo && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-danger hover:bg-danger-soft"
                    onClick={() => deleteLogoMutation.mutate()}
                    disabled={deleteLogoMutation.isPending}
                  >
                    <Trash2 size={14} />حذف
                  </Button>
                )}
              </div>
              <p className="text-xs text-ink-400 mt-2">
                JPG, PNG, WebP, GIF · حد أقصى 2MB
              </p>
            </div>
          </div>
        </Card>

        {/* Company Info */}
        <Card>
          <CardTitle className="mb-4">معلومات الشركة</CardTitle>

          <Input
            label="اسم الشركة"
            required
            placeholder="مثال: TechCorp Saudi"
            value={form.company_name || companyName}
            onChange={(e) => setForm({ ...form, company_name: e.target.value })}
          />

          <Input
            label="الموقع الإلكتروني"
            type="url"
            placeholder="https://company.com"
            value={form.website || website}
            onChange={(e) => setForm({ ...form, website: e.target.value })}
            hint="اتركه فارغاً لو لا يوجد"
          />

          <div className="p-3 bg-ink-50 dark:bg-ink-800/50 rounded-md flex items-center gap-2 text-sm text-ink-500">
            <Mail size={14} />
            <span>{user?.email}</span>
            <Badge variant="neutral" className="mr-auto">غير قابل للتعديل</Badge>
          </div>
        </Card>

        {/* Actions */}
        <div className="flex gap-3">
          <Button type="submit" size="lg" disabled={submitting || updateMutation.isPending}>
            {submitting || updateMutation.isPending ? (
              <><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />جاري الحفظ...</>
            ) : (
              <><Save size={16} />حفظ التغييرات</>
            )}
          </Button>
        </div>
      </form>
    </AppShell>
  )
}
