import { useState, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'
import { MobileNav } from './MobileNav'
import { CommandPalette } from './CommandPalette'

interface AppShellProps {
  title: string
  children: ReactNode
}

const pageTitles: Record<string, string> = {
  '/dashboard': 'لوحة التحكم',
  '/leaderboard': 'المتصدرون',
  '/students': 'استعراض الطلاب',
  '/showcase': 'عرض الأعمال',
  '/hackathons': 'الهاكاثونات',
  '/profile': 'ملف الشركة',           // ✨ P1
  '/pending-approval': 'بانتظار الموافقة',  // ✨ P1
}

export function AppShell({ title, children }: AppShellProps) {
  const location = useLocation()
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [commandOpen, setCommandOpen] = useState(false)

  return (
    <div className="flex min-h-screen bg-ink-50 dark:bg-ink-950">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Topbar
          title={title}
          onOpenCommand={() => setCommandOpen(true)}
          onOpenMobileNav={() => setMobileNavOpen(true)}
        />
        <main className="flex-1 p-5 md:p-8 max-w-[1400px] w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
      <MobileNav open={mobileNavOpen} onOpenChange={setMobileNavOpen} />
    </div>
  )
}

export function getPageTitle(pathname: string): string {
  if (pageTitles[pathname]) return pageTitles[pathname]
  for (const key of Object.keys(pageTitles)) {
    if (pathname.startsWith(key) && key !== '/dashboard') {
      return pageTitles[key]
    }
  }
  if (pathname.match(/^\/students\/\d+$/)) return 'ملف الطالب'
  if (pathname.match(/^\/hackathons\/\d+$/)) return 'تفاصيل الهاكاثون'
  return 'GradShow · بوابة الشركات'
}
