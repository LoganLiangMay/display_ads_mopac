// Navigation Component
// Shows all menu items and highlights active route

import { ROUTES } from '@/constants/routes'
import { NavLink } from 'react-router-dom'

export const NAV_ITEMS = [
    {
        label: 'Dashboard',
        path: ROUTES.DASHBOARD,
        icon: '📊',
        exact: true
    },
    {
        label: 'Campaigns',
        path: ROUTES.CAMPAIGNS,
        icon: '📢',
        exact: false // Matches /campaigns and /campaigns/:id
    },
    {
        label: 'Copy Refresh',
        path: ROUTES.COPY_REFRESH,
        icon: '✍️',
        exact: true
    },
    {
        label: 'Ad Fraud',
        path: ROUTES.AD_FRAUD,
        icon: '🛡️',
        exact: true
    },
    {
        label: 'Reports',
        path: ROUTES.REPORTS,
        icon: '📈',
        exact: true
    }
]

export const Nav = () => {
    return (
        <nav className="space-y-1" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => (
                <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.exact}
                    className={({ isActive }) =>
                        `flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive
                            ? 'bg-primary-50 text-primary-700 border-l-2 border-primary-600'
                            : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900'
                        }`
                    }
                >
                    <span className="mr-2">{item.icon}</span>
                    {item.label}
                </NavLink>
            ))}
        </nav>
    )
}

