// UI Store - Zustand store for UI state management
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/**
 * UI Store
 * Manages active tab, sidebar state, and other UI preferences
 * Persists to localStorage
 */
export const useUIStore = create(
  persist(
    (set, get) => ({
      // State
      activeTab: 'dashboard',
      sidebarOpen: true,
      agentSidebarOpen: true,
      columnOrders: {}, // { tableId: [columnIds] }
      columnVisibility: {}, // { tableId: [visibleColumnIds] }
      savedViews: [], // Array of saved view objects
      currentView: null, // Current active view
      dashboards: [], // Array of dashboard objects
      defaultDashboardId: null, // ID of default dashboard
      dashboardWidgets: {}, // { dashboardId: [widgets] }
      customMetrics: [], // Array of custom metric objects
      templates: [], // Array of campaign template objects
      workflows: [], // Array of workflow objects
      savedPrompts: [], // Array of saved prompt objects
      customColumns: {}, // { tableId: [customColumns] }

      // Actions
      setActiveTab: (tab) => set({ activeTab: tab }),

      setSidebarOpen: (open) => set({ sidebarOpen: open }),

      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

      setAgentSidebarOpen: (open) => set({ agentSidebarOpen: open }),

      toggleAgentSidebar: () => set((state) => ({ agentSidebarOpen: !state.agentSidebarOpen })),

      setColumnOrder: (tableId, order) => {
        set((state) => ({
          columnOrders: {
            ...state.columnOrders,
            [tableId]: order
          }
        }))
      },

      // Column visibility management
      setColumnVisibility: (tableId, visibleColumnIds) => {
        set((state) => ({
          columnVisibility: {
            ...state.columnVisibility,
            [tableId]: visibleColumnIds
          }
        }))
      },

      getColumnVisibility: (tableId) => {
        return get().columnVisibility[tableId] || null
      },

      toggleColumnVisibility: (tableId, columnId) => {
        const currentVisibility = get().columnVisibility[tableId] || []
        const newVisibility = currentVisibility.includes(columnId)
          ? currentVisibility.filter(id => id !== columnId)
          : [...currentVisibility, columnId]
        
        set((state) => ({
          columnVisibility: {
            ...state.columnVisibility,
            [tableId]: newVisibility
          }
        }))
      },

      // Saved views management
      saveView: (name, config) => {
        const newView = {
          id: `view_${Date.now()}`,
          name,
          filters: config.filters || [],
          sortBy: config.sortBy || { field: 'name', order: 'asc' },
          columns: config.columns || [],
          isDefault: config.isDefault || false,
          isPinned: config.isPinned || false,
          config, // Keep full config for backward compatibility
          createdAt: new Date().toISOString()
        }
        set((state) => ({
          savedViews: [...state.savedViews, newView],
          currentView: newView
        }))
        return newView
      },

      loadView: (viewId) => {
        const view = get().savedViews.find(v => v.id === viewId)
        if (view) {
          set({ currentView: view })
          return view
        }
        return null
      },

      deleteView: (viewId) => {
        set((state) => {
          const newViews = state.savedViews.filter(v => v.id !== viewId)
          const newCurrentView = state.currentView?.id === viewId ? null : state.currentView
          return {
            savedViews: newViews,
            currentView: newCurrentView
          }
        })
      },

      // Dashboard widget management
      createDashboard: (name, isDefault = false) => {
        const newDashboard = {
          id: `dashboard_${Date.now()}`,
          name,
          isDefault,
          widgets: [],
          createdAt: new Date().toISOString()
        }
        set((state) => {
          const dashboards = [...state.dashboards, newDashboard]
          const defaultDashboardId = isDefault ? newDashboard.id : (state.defaultDashboardId || newDashboard.id)
          return {
            dashboards,
            defaultDashboardId
          }
        })
        return newDashboard
      },

      updateDashboardWidgets: (dashboardId, widgets) => {
        set((state) => ({
          dashboardWidgets: {
            ...state.dashboardWidgets,
            [dashboardId]: widgets
          }
        }))
      },

      getDashboardWidgets: (dashboardId) => {
        return get().dashboardWidgets[dashboardId] || []
      },

      deleteDashboard: (dashboardId) => {
        set((state) => {
          const dashboards = state.dashboards.filter(d => d.id !== dashboardId)
          const dashboardWidgets = { ...state.dashboardWidgets }
          delete dashboardWidgets[dashboardId]
          const defaultDashboardId = state.defaultDashboardId === dashboardId 
            ? (dashboards[0]?.id || null)
            : state.defaultDashboardId
          return {
            dashboards,
            dashboardWidgets,
            defaultDashboardId
          }
        })
      },

      // Custom metrics management
      createMetric: (metric) => {
        set((state) => ({
          customMetrics: [...state.customMetrics, metric]
        }))
        return metric
      },

      updateMetric: (metricId, updates) => {
        set((state) => ({
          customMetrics: state.customMetrics.map(m =>
            m.id === metricId ? { ...m, ...updates } : m
          )
        }))
      },

      deleteMetric: (metricId) => {
        set((state) => ({
          customMetrics: state.customMetrics.filter(m => m.id !== metricId)
        }))
      },

      getMetric: (metricId) => {
        return get().customMetrics.find(m => m.id === metricId) || null
      },

      // Templates management
      createTemplate: (template) => {
        set((state) => ({
          templates: [...state.templates, template]
        }))
        return template
      },

      updateTemplate: (templateId, updates) => {
        set((state) => ({
          templates: state.templates.map(t =>
            t.id === templateId ? { ...t, ...updates } : t
          )
        }))
      },

      deleteTemplate: (templateId) => {
        set((state) => ({
          templates: state.templates.filter(t => t.id !== templateId)
        }))
      },

      getTemplate: (templateId) => {
        return get().templates.find(t => t.id === templateId) || null
      },

      // Workflows management
      createWorkflow: (workflow) => {
        set((state) => ({
          workflows: [...state.workflows, workflow]
        }))
        return workflow
      },

      updateWorkflow: (workflowId, updates) => {
        set((state) => ({
          workflows: state.workflows.map(w =>
            w.id === workflowId ? { ...w, ...updates } : w
          )
        }))
      },

      deleteWorkflow: (workflowId) => {
        set((state) => ({
          workflows: state.workflows.filter(w => w.id !== workflowId)
        }))
      },

      activateWorkflow: (workflowId) => {
        set((state) => ({
          workflows: state.workflows.map(w =>
            w.id === workflowId ? { ...w, isActive: true } : w
          )
        }))
      },

      deactivateWorkflow: (workflowId) => {
        set((state) => ({
          workflows: state.workflows.map(w =>
            w.id === workflowId ? { ...w, isActive: false } : w
          )
        }))
      },

      getWorkflow: (workflowId) => {
        return get().workflows.find(w => w.id === workflowId) || null
      },

      // Saved prompts management
      createPrompt: (prompt) => {
        set((state) => ({
          savedPrompts: [...state.savedPrompts, prompt]
        }))
        return prompt
      },

      updatePrompt: (promptId, updates) => {
        set((state) => ({
          savedPrompts: state.savedPrompts.map(p =>
            p.id === promptId ? { ...p, ...updates } : p
          )
        }))
      },

      deletePrompt: (promptId) => {
        set((state) => ({
          savedPrompts: state.savedPrompts.filter(p => p.id !== promptId)
        }))
      },

      getPrompt: (promptId) => {
        return get().savedPrompts.find(p => p.id === promptId) || null
      },

      // Custom columns management
      createColumn: (tableId, column) => {
        set((state) => {
          const tableColumns = state.customColumns[tableId] || []
          return {
            customColumns: {
              ...state.customColumns,
              [tableId]: [...tableColumns, column]
            }
          }
        })
        return column
      },

      updateColumn: (tableId, columnId, updates) => {
        set((state) => {
          const tableColumns = state.customColumns[tableId] || []
          return {
            customColumns: {
              ...state.customColumns,
              [tableId]: tableColumns.map(col =>
                col.id === columnId ? { ...col, ...updates } : col
              )
            }
          }
        })
      },

      deleteColumn: (tableId, columnId) => {
        set((state) => {
          const tableColumns = state.customColumns[tableId] || []
          return {
            customColumns: {
              ...state.customColumns,
              [tableId]: tableColumns.filter(col => col.id !== columnId)
            }
          }
        })
      },

      getCustomColumns: (tableId) => {
        return get().customColumns[tableId] || []
      },

      reset: () => set({
        activeTab: 'dashboard',
        sidebarOpen: true,
        agentSidebarOpen: true,
        columnOrders: {},
        columnVisibility: {},
        savedViews: [],
        currentView: null,
        dashboards: [],
        defaultDashboardId: null,
        dashboardWidgets: {},
        customMetrics: [],
        templates: [],
        workflows: [],
        savedPrompts: [],
        customColumns: {}
      })
    }),
    {
      name: 'ui-store'
    }
  )
)

