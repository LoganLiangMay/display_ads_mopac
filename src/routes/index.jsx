// Route Definitions
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { ProtectedRoute } from '@/auth/ProtectedRoute'
import { AppLayout } from '@/layouts/AppLayout'
import { AuthLayout } from '@/layouts/AuthLayout'
import { ROUTES } from '@/constants/routes'

// Public routes - Placeholder for Kiran's LoginPage
const LoginPage = () => <div className="p-8">Login Page (Kiran's work - placeholder)</div>

// Protected routes
import { DashboardPage } from '@/manual/dashboard/DashboardPage'
import { CampaignsPage } from '@/manual/dashboard/CampaignsPage'
import { CampaignDetailPage } from '@/manual/dashboard/CampaignDetailPage'
import { ReportsPage } from '@/manual/reports/ReportsPage'
import { CopyRefreshPage } from '@/manual/copy-refresh/CopyRefreshPage'
import { AdFraudPage } from '@/manual/ad-fraud/AdFraudPage'
import { RecommendationsPanel } from '@/manual/dashboard/RecommendationsPanel'
import { WorkflowBuilder } from '@/manual/workflows/WorkflowBuilder'
import { CustomPromptEditor } from '@/settings/CustomPromptEditor'
import { LogsPage } from '@/manual/logs/LogsPage'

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
        element: <DashboardPage />
      },
      {
        path: 'campaigns',
        children: [
          {
            index: true,
            element: <CampaignsPage />
          },
          {
            path: ':id',
            element: <CampaignDetailPage />
          }
        ]
      },
      {
        path: 'copy-refresh',
        element: <CopyRefreshPage />
      },
      {
        path: 'ad-fraud',
        element: <AdFraudPage />
      },
      {
        path: 'reports',
        element: <ReportsPage />
      },
      {
        path: 'recommendations',
        element: <RecommendationsPanel />
      },
      {
        path: 'workflows',
        element: <WorkflowBuilder />
      },
      {
        path: 'settings',
        children: [
          {
            path: 'custom-prompt',
            element: <CustomPromptEditor />
          }
        ]
      },
      {
        path: 'logs',
        element: <LogsPage />
      }
    ]
  },
  
  // 404 catch-all
  {
    path: '*',
    element: <Navigate to={ROUTES.DASHBOARD} replace />
  }
])

