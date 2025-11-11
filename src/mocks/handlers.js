// MSW Request Handlers
// Define mock API handlers here

import { http, HttpResponse } from 'msw'
import { MOCK_CAMPAIGNS, MOCK_ALERTS, MOCK_LOGS } from './data'
import { getActiveErrorScenario, ERROR_SCENARIOS } from './errorScenarios'

// Base API URL
const API_BASE = import.meta.env.VITE_API_BASE || '/api'

// Helper to simulate delay
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms))

// In-memory store for dynamically created campaigns (for agent-created campaigns)
let dynamicCampaigns = []

export const handlers = [
  // GET /api/campaigns - List all campaigns
  http.get(`${API_BASE}/campaigns`, async ({ request }) => {
    const errorScenario = getActiveErrorScenario()
    
    // Network error
    if (errorScenario === ERROR_SCENARIOS.NETWORK_ERROR) {
      return HttpResponse.error()
    }
    
    // Unauthorized
    if (errorScenario === ERROR_SCENARIOS.UNAUTHORIZED) {
      return HttpResponse.json(
        { error: true, code: 'AUTH_FAILED', message: 'Token expired' },
        { status: 401 }
      )
    }
    
    // Slow response
    if (errorScenario === ERROR_SCENARIOS.SLOW_RESPONSE) {
      await delay(3000)
    }
    
    // Get account ID from header
    const accountId = request.headers.get('X-Account-Id') || '1'
    
    // Combine static mock campaigns with dynamically created ones
    const allCampaigns = [...MOCK_CAMPAIGNS, ...dynamicCampaigns]
    
    // Filter by account ID
    let filteredCampaigns = allCampaigns.filter(c => c.accountId === accountId)
    
    // Get pagination params
    const url = new URL(request.url)
    const page = parseInt(url.searchParams.get('page') || '1', 10)
    const limit = parseInt(url.searchParams.get('limit') || '50', 10)
    
    // Sort by creation date (newest first)
    filteredCampaigns.sort((a, b) => {
      const aTime = new Date(a.createdAt || 0).getTime()
      const bTime = new Date(b.createdAt || 0).getTime()
      return bTime - aTime
    })
    
    // Paginate
    const total = filteredCampaigns.length
    const totalPages = Math.ceil(total / limit)
    const start = (page - 1) * limit
    const end = start + limit
    const paginatedCampaigns = filteredCampaigns.slice(start, end)
    
    return HttpResponse.json({
      campaigns: paginatedCampaigns,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasMore: page < totalPages
      }
    })
  }),

  // GET /api/campaigns/:id - Get single campaign
  http.get(`${API_BASE}/campaigns/:id`, ({ params }) => {
    // Check both static mock campaigns and dynamically created ones
    const campaign = MOCK_CAMPAIGNS.find(c => c.id === params.id) || 
                     dynamicCampaigns.find(c => c.id === params.id)
    if (!campaign) {
      return HttpResponse.json(
        { error: true, code: 'NOT_FOUND', message: 'Campaign not found' },
        { status: 404 }
      )
    }
    return HttpResponse.json(campaign)
  }),

  // POST /api/campaigns - Create campaign
  http.post(`${API_BASE}/campaigns`, async ({ request }) => {
    const errorScenario = getActiveErrorScenario()
    const body = await request.json()
    const accountId = request.headers.get('X-Account-Id') || '1'
    
    // Validation error
    if (errorScenario === ERROR_SCENARIOS.VALIDATION_ERROR) {
      return HttpResponse.json(
        {
          error: true,
          code: 'INVALID_BUDGET',
          message: 'Budget must be at least $10',
          details: { field: 'budget.daily', value: body.budget?.daily, min: 10 }
        },
        { status: 400 }
      )
    }
    
    // Duplicate name
    if (errorScenario === ERROR_SCENARIOS.DUPLICATE_NAME) {
      return HttpResponse.json(
        {
          error: true,
          code: 'DUPLICATE_NAME',
          message: 'A campaign with this name already exists'
        },
        { status: 409 }
      )
    }
    
    // Rate limit
    if (errorScenario === ERROR_SCENARIOS.RATE_LIMIT) {
      return HttpResponse.json(
        {
          error: true,
          code: 'RATE_LIMIT_EXCEEDED',
          message: 'Too many requests'
        },
        { status: 429, headers: { 'Retry-After': '60' } }
      )
    }
    
    const newCampaign = {
      id: `campaign_${Date.now()}`,
      ...body,
      accountId, // Include account ID from header
      createdAt: new Date().toISOString(),
      _syncStatus: 'optimistic',
      spend: 0,
      impressions: 0,
      clicks: 0,
      conversions: 0,
      ctr: 0,
      cpc: 0,
      roas: 0
    }
    // Store dynamically created campaign
    dynamicCampaigns.push(newCampaign)
    return HttpResponse.json(newCampaign, { status: 201 })
  }),

  // PATCH /api/campaigns/:id - Update campaign
  http.patch(`${API_BASE}/campaigns/:id`, async ({ params, request }) => {
    const body = await request.json()
    const campaign = MOCK_CAMPAIGNS.find(c => c.id === params.id)
    if (!campaign) {
      return HttpResponse.json(
        { error: true, code: 'NOT_FOUND', message: 'Campaign not found' },
        { status: 404 }
      )
    }
    const updatedCampaign = { ...campaign, ...body }
    return HttpResponse.json(updatedCampaign)
  }),

  // DELETE /api/campaigns/:id - Delete campaign
  http.delete(`${API_BASE}/campaigns/:id`, ({ params }) => {
    const campaign = MOCK_CAMPAIGNS.find(c => c.id === params.id)
    if (!campaign) {
      return HttpResponse.json(
        { error: true, code: 'NOT_FOUND', message: 'Campaign not found' },
        { status: 404 }
      )
    }
    return HttpResponse.json({ success: true, message: 'Campaign deleted' })
  }),

  // POST /api/campaigns/bulk - Bulk create campaigns
  http.post(`${API_BASE}/campaigns/bulk`, async ({ request }) => {
    const body = await request.json()
    const { campaigns } = body
    const accountId = request.headers.get('X-Account-Id') || '1'
    
    const createdCampaigns = campaigns.map((campaign, index) => ({
      id: `campaign_${Date.now()}_${index}`,
      ...campaign,
      accountId,
      createdAt: new Date().toISOString(),
      _syncStatus: 'optimistic',
      spend: 0,
      impressions: 0,
      clicks: 0,
      conversions: 0,
      ctr: 0,
      cpc: 0,
      roas: 0
    }))
    
    dynamicCampaigns.push(...createdCampaigns)
    return HttpResponse.json({ campaigns: createdCampaigns }, { status: 201 })
  }),

  // PATCH /api/campaigns/bulk - Bulk update campaigns
  http.patch(`${API_BASE}/campaigns/bulk`, async ({ request }) => {
    const body = await request.json()
    const { campaignIds, updates } = body
    
    const allCampaigns = [...MOCK_CAMPAIGNS, ...dynamicCampaigns]
    const updatedCampaigns = campaignIds.map(id => {
      const campaign = allCampaigns.find(c => c.id === id)
      if (!campaign) return null
      return { ...campaign, ...updates }
    }).filter(Boolean)
    
    return HttpResponse.json({ campaigns: updatedCampaigns })
  }),

  // DELETE /api/campaigns/bulk - Bulk delete campaigns
  http.delete(`${API_BASE}/campaigns/bulk`, async ({ request }) => {
    const body = await request.json()
    const { campaignIds } = body
    
    // Remove from dynamic campaigns
    dynamicCampaigns = dynamicCampaigns.filter(c => !campaignIds.includes(c.id))
    
    return HttpResponse.json({ 
      success: true, 
      message: `${campaignIds.length} campaign(s) deleted`,
      deletedIds: campaignIds
    })
  }),

  // POST /api/agent/execute - Agent execution
  http.post(`${API_BASE}/agent/execute`, async ({ request }) => {
    try {
      const errorScenario = getActiveErrorScenario()
      const body = await request.json()
      const prompt = (body.prompt || '').toLowerCase()
    
    // Agent error
    if (errorScenario === ERROR_SCENARIOS.AGENT_ERROR) {
      return HttpResponse.json(
        {
          error: true,
          code: 'AGENT_EXECUTION_FAILED',
          message: 'I encountered an error processing your request. Please try again.'
        },
        { status: 500 }
      )
    }
    
    // Slow response
    if (errorScenario === ERROR_SCENARIOS.SLOW_RESPONSE) {
      await delay(5000)
    }
    
    // Detect user intent from prompt
    const isReportRequest = prompt.includes('report') || prompt.includes('generate report') || prompt.includes('show report')
    const isCopyOptimizeRequest = prompt.includes('optimize') && (prompt.includes('copy') || prompt.includes('ad copy'))
    // Campaign request: check for campaign-related keywords
    const isCampaignRequest = 
      prompt.includes('create campaign') || 
      prompt.includes('new campaign') || 
      prompt.includes('create a campaign') ||
      prompt.includes('make a campaign') ||
      (!isReportRequest && !isCopyOptimizeRequest && (prompt.includes('campaign') || prompt.includes('spend') || prompt.includes('budget')))
    
    // Handle report generation request
    if (isReportRequest) {
      // Extract date range from prompt (default to last 7 days)
      const daysMatch = prompt.match(/(\d+)\s*days?/)
      const days = daysMatch ? parseInt(daysMatch[1]) : 7
      
      const endDate = new Date()
      const startDate = new Date()
      startDate.setDate(startDate.getDate() - days)
      
      // Combine static and dynamic campaigns for report
      const allCampaigns = [...MOCK_CAMPAIGNS, ...dynamicCampaigns]
      
      return HttpResponse.json({
        message: `I've generated a performance report for the last ${days} days.`,
        tool_calls: [
          {
            tool: 'generate_report',
            args: {
              startDate: startDate.toISOString(),
              endDate: endDate.toISOString()
            },
            result: {
              startDate: startDate.toISOString(),
              endDate: endDate.toISOString(),
              metrics: {
                totalSpend: 12345.67,
                totalConversions: 234,
                averageROAS: 2.5,
                averageCTR: 0.05,
                averageCPC: 1.25
              },
              topCampaigns: allCampaigns
                .filter(c => c.spend > 0)
                .sort((a, b) => (b.roas || 0) - (a.roas || 0))
                .slice(0, 5),
              bottomCampaigns: allCampaigns
                .filter(c => c.spend > 0)
                .sort((a, b) => (a.roas || 0) - (b.roas || 0))
                .slice(0, 5)
            }
          }
        ]
      })
    }
    
    // Handle copy optimization request
    if (isCopyOptimizeRequest) {
      return HttpResponse.json({
        message: 'I\'ve optimized the ad copy for your campaigns. Check the Copy Refresh page to see the suggestions.',
        tool_calls: [
          {
            tool: 'optimize_copy',
            args: {},
            result: {
              message: 'Copy optimization completed'
            }
          }
        ]
      })
    }
    
    // Default: Create campaign (if prompt mentions campaign or is ambiguous)
    const campaignId = `campaign_${Date.now()}`
    
    // Extract campaign name from prompt (look for text after "for" or "campaign for" or use first part)
    let campaignName = 'New Campaign'
    const forMatch = prompt.match(/(?:campaign|create|new).*?for\s+([^,]+?)(?:\s|$|,|spend|budget)/i)
    if (forMatch && forMatch[1]) {
      campaignName = forMatch[1].trim()
    } else {
      // Try to extract name from beginning of prompt
      const nameMatch = prompt.match(/(?:create|new)\s+(?:a\s+)?campaign\s+(?:for\s+)?([^,]+?)(?:\s|$|,|spend|budget)/i)
      if (nameMatch && nameMatch[1]) {
        campaignName = nameMatch[1].trim()
      }
    }
    
    // Extract budget from prompt (look for $X or "spend $X" or "X per day")
    let dailyBudget = 50 // default
    const budgetMatch = prompt.match(/(?:spend|budget|daily).*?\$?(\d+(?:,\d{3})*(?:\.\d{2})?)/i) || 
                        prompt.match(/\$(\d+(?:,\d{3})*(?:\.\d{2})?)/i)
    if (budgetMatch && budgetMatch[1]) {
      dailyBudget = parseFloat(budgetMatch[1].replace(/,/g, ''))
    }
    
    const newCampaign = {
      id: campaignId,
      name: campaignName,
      budget: { daily: dailyBudget },
      status: 'active',
      spend: 0,
      impressions: 0,
      clicks: 0,
      conversions: 0,
      ctr: 0,
      cpc: 0,
      roas: 0,
      createdAt: new Date().toISOString(),
      _syncStatus: 'optimistic',
      _createdBy: 'agent'
    }
    
    // Store dynamically created campaign
    dynamicCampaigns.push(newCampaign)
    
    return HttpResponse.json({
      message: `Campaign "${campaignName}" created successfully with a daily budget of $${dailyBudget.toLocaleString()}.`,
      tool_calls: [
        {
          tool: 'create_campaign',
          args: {
            name: campaignName,
            budget: { daily: dailyBudget }
          },
          result: newCampaign
        }
      ]
    })
    } catch (error) {
      console.error('MSW Agent handler error:', error)
      return HttpResponse.json(
        {
          error: true,
          code: 'AGENT_EXECUTION_FAILED',
          message: error.message || 'An error occurred processing your request.'
        },
        { status: 500 }
      )
    }
  }),

  // POST /api/reports/generate - Generate report
  http.post(`${API_BASE}/reports/generate`, async ({ request }) => {
    const body = await request.json()
    return HttpResponse.json({
      startDate: body.startDate,
      endDate: body.endDate,
      metrics: {
        totalSpend: 12345.67,
        totalConversions: 234,
        averageROAS: 2.5,
        averageCTR: 0.05,
        averageCPC: 1.25
      },
      topCampaigns: MOCK_CAMPAIGNS.slice(0, 5),
      bottomCampaigns: MOCK_CAMPAIGNS.slice(-5)
    })
  }),

  // POST /api/copy-refresh/optimize - Optimize copy
  http.post(`${API_BASE}/copy-refresh/optimize`, async ({ request }) => {
    const body = await request.json()
    return HttpResponse.json({
      campaignId: body.campaignId,
      currentCopy: 'Original ad copy text',
      variants: [
        { id: 1, copy: 'Optimized variant 1', score: 85 },
        { id: 2, copy: 'Optimized variant 2', score: 82 },
        { id: 3, copy: 'Optimized variant 3', score: 80 }
      ]
    })
  }),

  // GET /api/agent/alerts - Get alerts
  http.get(`${API_BASE}/agent/alerts`, async ({ request }) => {
    const errorScenario = getActiveErrorScenario()
    
    // Network error
    if (errorScenario === ERROR_SCENARIOS.NETWORK_ERROR) {
      return HttpResponse.error()
    }
    
    // Unauthorized
    if (errorScenario === ERROR_SCENARIOS.UNAUTHORIZED) {
      return HttpResponse.json(
        { error: true, code: 'AUTH_FAILED', message: 'Token expired' },
        { status: 401 }
      )
    }
    
    // Slow response
    if (errorScenario === ERROR_SCENARIOS.SLOW_RESPONSE) {
      await delay(3000)
    }
    
    // Get account ID from header
    const accountId = request.headers.get('X-Account-Id') || '1'
    
    // Filter alerts by account ID
    const filteredAlerts = MOCK_ALERTS.filter(a => a.accountId === accountId)
    
    return HttpResponse.json({
      alerts: filteredAlerts
    })
  }),

  // POST /api/agent/execute-action - Execute alert action
  http.post(`${API_BASE}/agent/execute-action`, async ({ request }) => {
    const body = await request.json()
    const { actionId, params } = body
    
    // Simulate action execution
    await delay(500)
    
    return HttpResponse.json({
      success: true,
      message: 'Action executed successfully',
      actionId,
      params
    })
  }),

  // DELETE /api/agent/alerts/:id - Dismiss alert
  http.delete(`${API_BASE}/agent/alerts/:id`, ({ params }) => {
    const alert = MOCK_ALERTS.find(a => a.id === params.id)
    if (!alert) {
      return HttpResponse.json(
        { error: true, code: 'NOT_FOUND', message: 'Alert not found' },
        { status: 404 }
      )
    }
    
    return HttpResponse.json({
      success: true,
      message: 'Alert dismissed'
    })
  }),

  // GET /api/logs - Get activity logs
  http.get(`${API_BASE}/logs`, async ({ request }) => {
    const errorScenario = getActiveErrorScenario()
    
    // Network error
    if (errorScenario === ERROR_SCENARIOS.NETWORK_ERROR) {
      return HttpResponse.error()
    }
    
    // Unauthorized
    if (errorScenario === ERROR_SCENARIOS.UNAUTHORIZED) {
      return HttpResponse.json(
        { error: true, code: 'AUTH_FAILED', message: 'Token expired' },
        { status: 401 }
      )
    }
    
    // Slow response
    if (errorScenario === ERROR_SCENARIOS.SLOW_RESPONSE) {
      await delay(3000)
    }
    
    // Get account ID from header
    const accountId = request.headers.get('X-Account-Id') || '1'
    
    // Get query params
    const url = new URL(request.url)
    const actor = url.searchParams.get('actor')
    const action = url.searchParams.get('action')
    const startDate = url.searchParams.get('startDate')
    const endDate = url.searchParams.get('endDate')
    
    // Filter logs by account ID
    let filteredLogs = MOCK_LOGS.filter(log => log.accountId === accountId)
    
    // Filter by actor
    if (actor && actor !== 'all') {
      filteredLogs = filteredLogs.filter(log => log.actor === actor)
    }
    
    // Filter by action
    if (action && action !== 'all') {
      filteredLogs = filteredLogs.filter(log => log.action === action)
    }
    
    // Filter by date range
    if (startDate) {
      filteredLogs = filteredLogs.filter(log => new Date(log.timestamp) >= new Date(startDate))
    }
    if (endDate) {
      filteredLogs = filteredLogs.filter(log => new Date(log.timestamp) <= new Date(endDate))
    }
    
    // Sort by timestamp (newest first)
    filteredLogs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    
    return HttpResponse.json({
      logs: filteredLogs
    })
  }),

  // POST /api/logs/:id/undo - Undo a log action
  http.post(`${API_BASE}/logs/:id/undo`, async ({ params, request }) => {
    const log = MOCK_LOGS.find(l => l.id === params.id)
    if (!log) {
      return HttpResponse.json(
        { error: true, code: 'NOT_FOUND', message: 'Log entry not found' },
        { status: 404 }
      )
    }
    
    if (!log.undoable) {
      return HttpResponse.json(
        { error: true, code: 'NOT_UNDOABLE', message: 'This action cannot be undone' },
        { status: 400 }
      )
    }
    
    // Simulate undo - in real app, this would revert the action
    return HttpResponse.json({
      success: true,
      message: 'Action undone successfully',
      log: {
        ...log,
        undoneAt: new Date().toISOString(),
        undoneBy: 'user'
      }
    })
  }),

  // GET /api/logs/export - Export logs as CSV
  http.get(`${API_BASE}/logs/export`, async ({ request }) => {
    const accountId = request.headers.get('X-Account-Id') || '1'
    const url = new URL(request.url)
    const actor = url.searchParams.get('actor')
    const action = url.searchParams.get('action')
    
    let filteredLogs = MOCK_LOGS.filter(log => log.accountId === accountId)
    
    if (actor && actor !== 'all') {
      filteredLogs = filteredLogs.filter(log => log.actor === actor)
    }
    if (action && action !== 'all') {
      filteredLogs = filteredLogs.filter(log => log.action === action)
    }
    
    // Generate CSV (simplified)
    const csvHeaders = 'Timestamp,Actor,Action,Subject,Reasoning\n'
    const csvRows = filteredLogs.map(log => {
      const timestamp = new Date(log.timestamp).toLocaleString()
      const actor = log.actorName
      const action = log.action.replace(/_/g, ' ')
      const subject = log.subject.name
      const reasoning = log.reasoning?.why || 'N/A'
      return `"${timestamp}","${actor}","${action}","${subject}","${reasoning}"`
    }).join('\n')
    
    return HttpResponse.text(csvHeaders + csvRows, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="logs-${new Date().toISOString().split('T')[0]}.csv"`
      }
    })
  })
]

