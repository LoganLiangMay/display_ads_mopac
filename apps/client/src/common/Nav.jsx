// Navigation Component
// Redesigned sidebar with proper icons, sections, and + Create button

import { ROUTES } from '@/constants/routes'
import { BarChart3, LayoutGrid, Link2, Megaphone, Monitor, Plus, Settings, Shield, Wrench } from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'
import { Button } from './Button'

// Navigation sections matching Figma design
const NAV_SECTIONS = [
    {
        title: 'Overview',
        items: [
            {
                label: 'Overview',
                path: ROUTES.DASHBOARD,
                icon: LayoutGrid,
                exact: true
            }
        ]
    },
    {
        title: 'Insights & Reports',
        items: [
            {
                label: 'Campaigns',
                path: ROUTES.CAMPAIGNS,
                icon: Megaphone,
                exact: false // Matches /campaigns and /campaigns/:id
            },
            {
                label: 'Reports',
                path: ROUTES.REPORTS,
                icon: BarChart3,
                exact: true
            }
        ]
    },
    {
        title: 'Tools',
        items: [
            {
                label: 'Copy Refresh',
                path: ROUTES.COPY_REFRESH,
                icon: Wrench,
                exact: true
            },
            {
                label: 'Ad Fraud',
                path: ROUTES.AD_FRAUD,
                icon: Shield,
                exact: true
            },
            {
                label: 'Display Ad',
                path: ROUTES.DISPLAY_AD,
                icon: Monitor,
                exact: true
            }
        ]
    },
    {
        title: 'Admin',
        items: [
            {
                label: 'Settings',
                path: '/settings', // Placeholder - to be implemented
                icon: Settings,
                exact: true,
                disabled: true // Disabled for now
            },
            {
                label: 'Link Ad Accounts',
                path: ROUTES.LINK_WIZARD,
                icon: Link2,
                exact: true
            }
        ]
    }
]

export const Nav = () => {
    const navigate = useNavigate()

    return (
        <nav className="space-y-6" aria-label="Main navigation">
            {/* + Create Button */}
            <Button
                onClick={() => navigate(ROUTES.CAMPAIGN_BUILDER)}
                variant="primary"
                size="md"
                className="w-full"
            >
                <Plus className="h-4 w-4 mr-2" />
                Create
            </Button>

            {/* Navigation Sections */}
            {NAV_SECTIONS.map((section, sectionIndex) => (
                <div key={sectionIndex}>
                    {section.title && (
                        <h3 className="px-3 mb-2 text-xs font-semibold text-neutral-500 uppercase tracking-wider">
                            {section.title}
                        </h3>
                    )}
                    <div className="space-y-1">
                        {section.items.map((item) => {
                            const Icon = item.icon
                            return (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    end={item.exact}
                                    className={({ isActive }) =>
                                        `flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${item.disabled
                                            ? 'text-neutral-400 cursor-not-allowed'
                                            : isActive
                                                ? 'bg-brand-blue-600 text-white'
                                                : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900'
                                        }`
                                    }
                                    onClick={(e) => {
                                        if (item.disabled) {
                                            e.preventDefault()
                                        }
                                    }}
                                >
                                    <Icon className="h-5 w-5 mr-3 flex-shrink-0" />
                                    {item.label}
                                </NavLink>
                            )
                        })}
                    </div>
                </div>
            ))}
        </nav>
    )
}

