// Route Definitions
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { Suspense, lazy } from 'react'
import { ProtectedRoute } from '@/auth/ProtectedRoute'
import { AppLayout } from '@/layouts/AppLayout'
import { AuthLayout } from '@/layouts/AuthLayout'
import { ErrorBoundary } from '@/common/ErrorBoundary'
import { ROUTES } from '@/constants/routes'
import { Spinner } from '@/common/Spinner'

// Public routes - Placeholder for Kiran's LoginPage
const LoginPage = () => <div className="p-8">Login Page (Kiran's work - placeholder)</div>

// Lazy load routes for code splitting
const DashboardPage = lazy(() => import('@/manual/dashboard/DashboardPage').then(m => ({ default: m.DashboardPage })))
const CampaignsPage = lazy(() => import('@/manual/dashboard/CampaignsPage').then(m => ({ default: m.CampaignsPage })))
const CampaignDetailPage = lazy(() => import('@/manual/dashboard/CampaignDetailPage').then(m => ({ default: m.CampaignDetailPage })))
const ReportsPage = lazy(() => import('@/manual/reports/ReportsPage').then(m => ({ default: m.ReportsPage })))
const CopyRefreshWrapper = lazy(() => import('@/manual/copy-refresh/CopyRefreshWrapper').then(m => ({ default: m.CopyRefreshWrapper })))
const CampaignsWrapper = lazy(() => import('@/manual/campaigns/CampaignsWrapper').then(m => ({ default: m.CampaignsWrapper })))
const AdFraudPage = lazy(() => import('@/manual/ad-fraud/AdFraudPage').then(m => ({ default: m.AdFraudPage })))
const AdFraudWrapper = lazy(() => import('@/manual/ad-fraud/AdFraudWrapper').then(m => ({ default: m.AdFraudWrapper })))
const CreativeDisplayWrapper = lazy(() => import('@/manual/creative-display/CreativeDisplayWrapper').then(m => ({ default: m.CreativeDisplayWrapper })))
const RecommendationsPanel = lazy(() => import('@/manual/dashboard/RecommendationsPanel').then(m => ({ default: m.RecommendationsPanel })))
const WorkflowBuilder = lazy(() => import('@/manual/workflows/WorkflowBuilder').then(m => ({ default: m.WorkflowBuilder })))
const CustomPromptEditor = lazy(() => import('@/settings/CustomPromptEditor').then(m => ({ default: m.CustomPromptEditor })))
const LogsPage = lazy(() => import('@/manual/logs/LogsPage').then(m => ({ default: m.LogsPage })))
const CampaignBuilder = lazy(() => import('@/manual/campaign-builder/CampaignBuilder').then(m => ({ default: m.CampaignBuilder })))
const LinkWizardPage = lazy(() => import('@/manual/link-wizard/LinkWizardPage').then(m => ({ default: m.LinkWizardPage })))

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
          <ErrorBoundary>
            <Suspense fallback={<LoadingFallback />}>
              <DashboardPage />
            </Suspense>
          </ErrorBoundary>
        )
      },
      {
        path: 'campaigns',
        element: (
          <ErrorBoundary>
            <Suspense fallback={<LoadingFallback />}>
              <CampaignsWrapper />
            </Suspense>
          </ErrorBoundary>
        ),
        children: [
          {
            path: '*',
            element: null // CampaignsRouterAdapter handles all sub-routes
          }
        ]
      },
      {
        path: 'copy-refresh',
        element: (
          <ErrorBoundary>
            <Suspense fallback={<LoadingFallback />}>
              <CopyRefreshWrapper />
            </Suspense>
          </ErrorBoundary>
        )
      },
      {
        path: 'ad-fraud',
        element: (
          <ErrorBoundary>
            <Suspense fallback={<LoadingFallback />}>
              <AdFraudWrapper />
            </Suspense>
          </ErrorBoundary>
        )
      },
      {
        path: 'display-ad',
        element: (
          <ErrorBoundary>
            <Suspense fallback={<LoadingFallback />}>
              <CreativeDisplayWrapper />
            </Suspense>
          </ErrorBoundary>
        )
      },
      {
        path: 'reports',
        element: (
          <ErrorBoundary>
            <Suspense fallback={<LoadingFallback />}>
              <ReportsPage />
            </Suspense>
          </ErrorBoundary>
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
          <ErrorBoundary>
            <Suspense fallback={<LoadingFallback />}>
              <LogsPage />
            </Suspense>
          </ErrorBoundary>
        )
      },
      {
        path: 'campaign-builder',
        element: (
          <ErrorBoundary>
            <Suspense fallback={<LoadingFallback />}>
              <CampaignBuilder />
            </Suspense>
          </ErrorBoundary>
        )
      },
      {
        path: 'link-wizard',
        element: (
          <ErrorBoundary>
            <Suspense fallback={<LoadingFallback />}>
              <LinkWizardPage />
            </Suspense>
          </ErrorBoundary>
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

