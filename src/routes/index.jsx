// Route Definitions
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { Suspense, lazy } from 'react'
import { ProtectedRoute } from '@/auth/ProtectedRoute'
import { AppLayout } from '@/layouts/AppLayout'
import { AuthLayout } from '@/layouts/AuthLayout'
import { ROUTES } from '@/constants/routes'
import { Spinner } from '@/common/Spinner'

// Public routes - Placeholder for Kiran's LoginPage
const LoginPage = () => <div className="p-8">Login Page (Kiran's work - placeholder)</div>

// Lazy load routes for code splitting
const DashboardPage = lazy(() => import('@/manual/dashboard/DashboardPage').then(m => ({ default: m.DashboardPage })))
const CampaignsPage = lazy(() => import('@/manual/dashboard/CampaignsPage').then(m => ({ default: m.CampaignsPage })))
const CampaignDetailPage = lazy(() => import('@/manual/dashboard/CampaignDetailPage').then(m => ({ default: m.CampaignDetailPage })))
const ReportsPage = lazy(() => import('@/manual/reports/ReportsPage').then(m => ({ default: m.ReportsPage })))
const CopyRefreshPage = lazy(() => import('@/manual/copy-refresh/CopyRefreshPage').then(m => ({ default: m.CopyRefreshPage })))
const AdFraudPage = lazy(() => import('@/manual/ad-fraud/AdFraudPage').then(m => ({ default: m.AdFraudPage })))
const RecommendationsPanel = lazy(() => import('@/manual/dashboard/RecommendationsPanel').then(m => ({ default: m.RecommendationsPanel })))
const WorkflowBuilder = lazy(() => import('@/manual/workflows/WorkflowBuilder').then(m => ({ default: m.WorkflowBuilder })))
const CustomPromptEditor = lazy(() => import('@/settings/CustomPromptEditor').then(m => ({ default: m.CustomPromptEditor })))
const LogsPage = lazy(() => import('@/manual/logs/LogsPage').then(m => ({ default: m.LogsPage })))
const CampaignBuilder = lazy(() => import('@/manual/campaign-builder/CampaignBuilder').then(m => ({ default: m.CampaignBuilder })))

// Loading fallback component
const LoadingFallback = () => (
  <div className="flex items-center justify-center h-full">
    <Spinner size="lg" />
  </div>
)

export const router = createBrowserRouter([
  // Public routes
  {
    path: ROUTES.LOGIN,
    element: (
      <AuthLayout>
        <LoginPage />
      </AuthLayout>
    )
  },
  
  // Protected routes (require authentication)
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <Navigate to={ROUTES.DASHBOARD} replace />
      },
      {
        path: 'dashboard',
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <DashboardPage />
          </Suspense>
        )
      },
      {
        path: 'campaigns',
        children: [
          {
            index: true,
            element: (
              <Suspense fallback={<LoadingFallback />}>
                <CampaignsPage />
              </Suspense>
            )
          },
          {
            path: ':id',
            element: (
              <Suspense fallback={<LoadingFallback />}>
                <CampaignDetailPage />
              </Suspense>
            )
          }
        ]
      },
      {
        path: 'copy-refresh',
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <CopyRefreshPage />
          </Suspense>
        )
      },
      {
        path: 'ad-fraud',
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <AdFraudPage />
          </Suspense>
        )
      },
      {
        path: 'reports',
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <ReportsPage />
          </Suspense>
        )
      },
      {
        path: 'recommendations',
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <RecommendationsPanel />
          </Suspense>
        )
      },
      {
        path: 'workflows',
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <WorkflowBuilder />
          </Suspense>
        )
      },
      {
        path: 'settings',
        children: [
          {
            path: 'custom-prompt',
            element: (
              <Suspense fallback={<LoadingFallback />}>
                <CustomPromptEditor />
              </Suspense>
            )
          }
        ]
      },
      {
        path: 'logs',
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <LogsPage />
          </Suspense>
        )
      },
      {
        path: 'campaign-builder',
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <CampaignBuilder />
          </Suspense>
        )
      }
    ]
  },
  
  // 404 catch-all
  {
    path: '*',
    element: <Navigate to={ROUTES.DASHBOARD} replace />
  }
])

