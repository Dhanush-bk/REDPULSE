import { AnimatePresence } from 'framer-motion'
import { Suspense, lazy, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { PageLoader } from './components/ui/PageLoader'
import { MainLayout } from './layouts/MainLayout'
import { LandingPage } from './pages/LandingPage'
import { NotFoundPage } from './pages/NotFoundPage'

const FindBloodPage = lazy(() =>
  import('./pages/FindBloodPage').then((m) => ({ default: m.FindBloodPage })),
)
const BecomeDonorPage = lazy(() =>
  import('./pages/BecomeDonorPage').then((m) => ({
    default: m.BecomeDonorPage,
  })),
)
const RequestBloodPage = lazy(() =>
  import('./pages/RequestBloodPage').then((m) => ({
    default: m.RequestBloodPage,
  })),
)
const AuthPage = lazy(() =>
  import('./pages/AuthPage').then((m) => ({ default: m.AuthPage })),
)
const DonorDashboardPage = lazy(() =>
  import('./pages/DonorDashboardPage').then((m) => ({
    default: m.DonorDashboardPage,
  })),
)
const RequesterDashboardPage = lazy(() =>
  import('./pages/RequesterDashboardPage').then((m) => ({
    default: m.RequesterDashboardPage,
  })),
)
const AdminDashboardPage = lazy(() =>
  import('./pages/AdminDashboardPage').then((m) => ({
    default: m.AdminDashboardPage,
  })),
)

export default function App() {
  const location = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route
          path="/"
          element={
            <MainLayout>
              <LandingPage />
            </MainLayout>
          }
        />
        <Route
          path="/find-blood"
          element={
            <MainLayout>
              <Suspense fallback={<PageLoader />}>
                <FindBloodPage />
              </Suspense>
            </MainLayout>
          }
        />
        <Route
          path="/become-donor"
          element={
            <MainLayout>
              <Suspense fallback={<PageLoader />}>
                <BecomeDonorPage />
              </Suspense>
            </MainLayout>
          }
        />
        <Route
          path="/request-blood"
          element={
            <MainLayout>
              <Suspense fallback={<PageLoader />}>
                <RequestBloodPage />
              </Suspense>
            </MainLayout>
          }
        />
        <Route
          path="/auth"
          element={
            <MainLayout>
              <Suspense fallback={<PageLoader />}>
                <AuthPage key={location.search} />
              </Suspense>
            </MainLayout>
          }
        />
        <Route
          path="/dashboard/donor"
          element={
            <Suspense fallback={<PageLoader />}>
              <DonorDashboardPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/requester"
          element={
            <Suspense fallback={<PageLoader />}>
              <RequesterDashboardPage />
            </Suspense>
          }
        />
        <Route
          path="/dashboard/admin"
          element={
            <Suspense fallback={<PageLoader />}>
              <AdminDashboardPage />
            </Suspense>
          }
        />
        <Route
          path="*"
          element={
            <MainLayout>
              <NotFoundPage />
            </MainLayout>
          }
        />
      </Routes>
    </AnimatePresence>
  )
}
