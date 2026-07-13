import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'sonner'
import { Suspense, lazy, type JSX } from 'react'
import { queryClient } from '@/lib/queryClient'
import { AuthProvider, useAuth } from '@/context/AuthContext'
import { ThemeProvider } from '@/context/ThemeContext'
import { ErrorBoundary } from '@/components/common/ErrorBoundary'
import { getPageTitle } from '@/components/layout/AppShell'
import { LoginPage } from '@/pages/auth/LoginPage'
import { UnauthorizedPage } from '@/pages/UnauthorizedPage'

// ✨ P0: lazy loading لكل الصفحات المحمية
const DashboardPage = lazy(() => import('@/pages/DashboardPage').then((m) => ({ default: m.DashboardPage })))
const LeaderboardPage = lazy(() => import('@/pages/LeaderboardPage').then((m) => ({ default: m.LeaderboardPage })))
const StudentsListPage = lazy(() => import('@/pages/students/StudentsListPage').then((m) => ({ default: m.StudentsListPage })))
const StudentProfilePage = lazy(() => import('@/pages/students/StudentProfilePage').then((m) => ({ default: m.StudentProfilePage })))
const ShowcasePage = lazy(() => import('@/pages/showcase/ShowcasePage').then((m) => ({ default: m.ShowcasePage })))
const HackathonsListPage = lazy(() => import('@/pages/hackathons/HackathonsListPage').then((m) => ({ default: m.HackathonsListPage })))
const HackathonDetailsPage = lazy(() => import('@/pages/hackathons/HackathonDetailsPage').then((m) => ({ default: m.HackathonDetailsPage })))
// ✨ P1: صفحات جديدة
const PendingApprovalPage = lazy(() => import('@/pages/PendingApprovalPage').then((m) => ({ default: m.PendingApprovalPage })))
const CompanyProfilePage = lazy(() => import('@/pages/profile/CompanyProfilePage').then((m) => ({ default: m.CompanyProfilePage })))

function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, user } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return (
      <div className="min-h-screen grid place-items-center bg-ink-50 dark:bg-ink-950">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-ink-400">جاري التحميل...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  // ✨ التحقق من أن المستخدم دوره "company"
  if (user && user.role !== 'company') {
    return <UnauthorizedPage />
  }

  // ✨ P1: لو الشركة غير مُتحقَّقة، وجّهها لصفحة الانتظار (إلا لو كانت على /profile)
  if (user && user.isVerified === false && !location.pathname.startsWith('/profile') && !location.pathname.startsWith('/pending')) {
    return <Navigate to="/pending-approval" replace />
  }

  return children
}

interface ProtectedRouteProps { children: JSX.Element }

function PublicRoute({ children }: { children: JSX.Element }) {
  const { isAuthenticated, isLoading, user } = useAuth()
  if (isLoading) return null
  if (isAuthenticated && user?.role === 'company') {
    // ✨ P1: لو غير مُتحقَّقة → صفحة الانتظار، لو مُتحقَّقة → dashboard
    if (user.isVerified === false) return <Navigate to="/pending-approval" replace />
    return <Navigate to="/dashboard" replace />
  }
  return children
}

function PageLoader() {
  return (
    <div className="min-h-screen grid place-items-center bg-ink-50 dark:bg-ink-950">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-ink-400">جاري تحميل الصفحة...</p>
      </div>
    </div>
  )
}

function AppRoutes() {
  const location = useLocation()
  document.title = `${getPageTitle(location.pathname)} · GradShow Company`

  const withBoundary = (el: JSX.Element) => (
    <ErrorBoundary key={location.pathname}>{el}</ErrorBoundary>
  )

  return (
    <Routes>
      <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />

      {/* ✨ P1: صفحة الانتظار للشركات غير المُتحقَّقة */}
      <Route path="/pending-approval" element={
        <ProtectedRoute><Suspense fallback={<PageLoader />}>{withBoundary(<PendingApprovalPage />)}</Suspense></ProtectedRoute>
      } />

      {/* ✨ P1: صفحة تعديل ملف الشركة — متاحة حتى للشركات غير المُتحقَّقة */}
      <Route path="/profile" element={
        <ProtectedRoute><Suspense fallback={<PageLoader />}>{withBoundary(<CompanyProfilePage />)}</Suspense></ProtectedRoute>
      } />

      <Route path="/dashboard" element={<ProtectedRoute><Suspense fallback={<PageLoader />}>{withBoundary(<DashboardPage />)}</Suspense></ProtectedRoute>} />
      <Route path="/leaderboard" element={<ProtectedRoute><Suspense fallback={<PageLoader />}>{withBoundary(<LeaderboardPage />)}</Suspense></ProtectedRoute>} />
      <Route path="/students" element={<ProtectedRoute><Suspense fallback={<PageLoader />}>{withBoundary(<StudentsListPage />)}</Suspense></ProtectedRoute>} />
      <Route path="/students/:id" element={<ProtectedRoute><Suspense fallback={<PageLoader />}>{withBoundary(<StudentProfilePage />)}</Suspense></ProtectedRoute>} />
      <Route path="/showcase" element={<ProtectedRoute><Suspense fallback={<PageLoader />}>{withBoundary(<ShowcasePage />)}</Suspense></ProtectedRoute>} />
      <Route path="/hackathons" element={<ProtectedRoute><Suspense fallback={<PageLoader />}>{withBoundary(<HackathonsListPage />)}</Suspense></ProtectedRoute>} />
      <Route path="/hackathons/:id" element={<ProtectedRoute><Suspense fallback={<PageLoader />}>{withBoundary(<HackathonDetailsPage />)}</Suspense></ProtectedRoute>} />

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AuthProvider>
            <ErrorBoundary>
              <AppRoutes />
            </ErrorBoundary>
            <Toaster position="top-center" dir="rtl" richColors toastOptions={{
              style: { fontFamily: 'Tajawal, Inter, sans-serif', direction: 'rtl' },
            }} />
          </AuthProvider>
        </BrowserRouter>
      </QueryClientProvider>
    </ThemeProvider>
  )
}
