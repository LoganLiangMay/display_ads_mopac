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

  // GET /api/copy-refresh/list - List campaigns with copy performance
  http.get(`${API_BASE}/copy-refresh/list`, async ({ request }) => {
    const errorScenario = getActiveErrorScenario()
    
    // Network error
    if (errorScenario === ERROR_SCENARIOS.NETWORK_ERROR) {
      return HttpResponse.error()
    }
    
    // Slow response
    if (errorScenario === ERROR_SCENARIOS.SLOW_RESPONSE) {
      await delay(3000)
    }
    
    // Get account ID from header
    const accountId = request.headers.get('X-Account-Id') || '1'
    
    // Filter campaigns by account ID
    const allCampaigns = [...MOCK_CAMPAIGNS, ...dynamicCampaigns]
    const filteredCampaigns = allCampaigns.filter(c => c.accountId === accountId)
    
    return HttpResponse.json({
      campaigns: filteredCampaigns.map(campaign => ({
        ...campaign,
        copyPerformance: {
          currentCTR: campaign.ctr || 2.5,
          averageCTR: 3.0,
          needsOptimization: (campaign.ctr || 2.5) < 2.8
        }
      }))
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

  // GET /api/ad-fraud/list - List ad fraud data
  http.get(`${API_BASE}/ad-fraud/list`, async ({ request }) => {
    const errorScenario = getActiveErrorScenario()
    
    // Network error
    if (errorScenario === ERROR_SCENARIOS.NETWORK_ERROR) {
      return HttpResponse.error()
    }
    
    // Slow response
    if (errorScenario === ERROR_SCENARIOS.SLOW_RESPONSE) {
      await delay(3000)
    }
    
    // Get account ID from header
    const accountId = request.headers.get('X-Account-Id') || '1'
    
    // Filter campaigns by account ID
    const allCampaigns = [...MOCK_CAMPAIGNS, ...dynamicCampaigns]
    const filteredCampaigns = allCampaigns.filter(c => c.accountId === accountId)
    
    // Generate fraud data for campaigns
    const fraudData = filteredCampaigns.map(campaign => ({
      campaignId: campaign.id,
      campaignName: campaign.name,
      suspiciousClicks: Math.floor((campaign.clicks || 0) * 0.05),
      suspiciousSpend: (campaign.spend || 0) * 0.05,
      riskLevel: campaign.spend > 1000 ? 'medium' : 'low',
      lastAnalyzed: new Date().toISOString()
    }))
    
    return HttpResponse.json({
      fraudData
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

  // POST /api/agent/generate-keywords - Generate keywords using AI
  http.post(`${API_BASE}/agent/generate-keywords`, async ({ request }) => {
    try {
      const body = await request.json()
      const { url, description } = body
      
      // Simulate AI processing delay
      await delay(1500)
      
      // Extract domain and business type from URL
      const domain = url ? url.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0] : ''
      const domainParts = domain.split('.')
      const businessName = domainParts[0] || ''
      
      // Detect business type from domain/URL
      const detectBusinessType = () => {
        const urlLower = url.toLowerCase()
        const domainLower = domain.toLowerCase()
        
        // Hotel keywords
        if (urlLower.includes('hotel') || domainLower.includes('hotel') || 
            urlLower.includes('inn') || domainLower.includes('inn') ||
            urlLower.includes('lodge') || domainLower.includes('lodge') ||
            urlLower.includes('resort') || domainLower.includes('resort')) {
          return 'hotel'
        }
        
        // Restaurant keywords
        if (urlLower.includes('restaurant') || domainLower.includes('restaurant') ||
            urlLower.includes('dining') || domainLower.includes('dining') ||
            urlLower.includes('cafe') || domainLower.includes('cafe') ||
            urlLower.includes('eatery') || domainLower.includes('eatery')) {
          return 'restaurant'
        }
        
        // Software/Tech keywords
        if (urlLower.includes('software') || domainLower.includes('software') ||
            urlLower.includes('tech') || domainLower.includes('tech') ||
            urlLower.includes('app') || domainLower.includes('app') ||
            urlLower.includes('digital') || domainLower.includes('digital')) {
          return 'software'
        }
        
        // E-commerce keywords
        if (urlLower.includes('shop') || domainLower.includes('shop') ||
            urlLower.includes('store') || domainLower.includes('store') ||
            urlLower.includes('buy') || domainLower.includes('buy')) {
          return 'ecommerce'
        }
        
        // Service business keywords
        if (urlLower.includes('service') || domainLower.includes('service') ||
            urlLower.includes('consulting') || domainLower.includes('consulting')) {
          return 'service'
        }
        
        return 'general'
      }
      
      // Extract location hints from domain/URL
      const extractLocation = () => {
        const urlLower = url.toLowerCase()
        const domainLower = domain.toLowerCase()
        
        // Common location patterns
        const locations = {
          'texas': ['south texas', 'texas', 'south texas hotel', 'texas hotel'],
          'california': ['california', 'california hotel', 'ca hotel'],
          'florida': ['florida', 'florida hotel', 'fl hotel'],
          'new york': ['new york', 'ny hotel', 'new york hotel']
        }
        
        for (const [location, keywords] of Object.entries(locations)) {
          if (urlLower.includes(location) || domainLower.includes(location)) {
            return keywords
          }
        }
        
        return []
      }
      
      const businessType = detectBusinessType()
      const locationKeywords = extractLocation()
      
      // Generate keywords based on business type
      const generateKeywords = () => {
        const keywords = []
        
        if (businessType === 'hotel') {
          // Hotel-specific keywords
          keywords.push('hotel')
          keywords.push('hotels')
          keywords.push('accommodation')
          keywords.push('lodging')
          keywords.push('hotel booking')
          keywords.push('hotel reservation')
          keywords.push('hotel rooms')
          keywords.push('best hotels')
          keywords.push('cheap hotels')
          keywords.push('hotel deals')
          keywords.push('hotel near me')
          keywords.push('hotel stay')
          keywords.push('hotel accommodation')
          keywords.push('hotel rates')
          keywords.push('hotel prices')
          
          // Add location-specific keywords
          if (locationKeywords.length > 0) {
            locationKeywords.forEach(loc => {
              keywords.push(loc)
              keywords.push(`hotel in ${loc}`)
              keywords.push(`hotels near ${loc}`)
            })
          }
          
          // Add business name variations
          if (businessName && businessName !== 'hotel') {
            keywords.push(businessName)
            keywords.push(`${businessName} hotel`)
          }
        } else if (businessType === 'restaurant') {
          keywords.push('restaurant')
          keywords.push('dining')
          keywords.push('food')
          keywords.push('restaurant near me')
          keywords.push('best restaurant')
          keywords.push('dinner')
          keywords.push('lunch')
          keywords.push('restaurant reservation')
          keywords.push('fine dining')
          keywords.push('casual dining')
          keywords.push('restaurant menu')
          keywords.push('restaurant reviews')
          keywords.push('restaurant booking')
          keywords.push('eat out')
          keywords.push('dine in')
        } else if (businessType === 'software') {
          keywords.push('software development')
          keywords.push('web development')
          keywords.push('custom software')
          keywords.push('software solutions')
          keywords.push('enterprise software')
          keywords.push('software consulting')
          keywords.push('application development')
          keywords.push('software services')
          keywords.push('technology solutions')
          keywords.push('digital transformation')
          keywords.push('software engineering')
          keywords.push('cloud software')
          keywords.push('software platform')
          keywords.push('business software')
          keywords.push('software tools')
        } else if (businessType === 'ecommerce') {
          keywords.push('online shopping')
          keywords.push('buy online')
          keywords.push('shop online')
          keywords.push('ecommerce')
          keywords.push('online store')
          keywords.push('shopping')
          keywords.push('products')
          keywords.push('online purchase')
          keywords.push('shop now')
          keywords.push('buy now')
          keywords.push('online deals')
          keywords.push('shopping deals')
          keywords.push('online marketplace')
          keywords.push('retail')
          keywords.push('ecommerce store')
        } else {
          // General keywords
          keywords.push(businessName || 'business')
          keywords.push('services')
          keywords.push('solutions')
          keywords.push('professional')
          keywords.push('quality')
          keywords.push('expert')
          keywords.push('reliable')
          keywords.push('trusted')
          keywords.push('best')
          keywords.push('affordable')
          keywords.push('local')
          keywords.push('near me')
          keywords.push('contact')
          keywords.push('quote')
          keywords.push('information')
        }
        
        // If description provided, extract relevant keywords
        if (description) {
          const descKeywords = description
            .toLowerCase()
            .split(/\s+/)
            .filter(word => word.length > 4 && !['that', 'this', 'with', 'from', 'about'].includes(word))
            .slice(0, 5)
          keywords.unshift(...descKeywords)
        }
        
        // Return unique keywords (limit to 15)
        return [...new Set(keywords)].slice(0, 15)
      }
      
      const generatedKeywords = generateKeywords()
      
      return HttpResponse.json({
        success: true,
        keywords: generatedKeywords
      })
    } catch (error) {
      console.error('MSW Keyword generation handler error:', error)
      return HttpResponse.json(
        {
          error: true,
          code: 'KEYWORD_GENERATION_FAILED',
          message: error.message || 'Failed to generate keywords. Please try again.'
        },
        { status: 500 }
      )
    }
  }),

  // POST /api/agent/generate-ad-copy - Generate ad copy using AI
  http.post(`${API_BASE}/agent/generate-ad-copy`, async ({ request }) => {
    try {
      const body = await request.json()
      const { name, keywords = [], url = '', objective, expectedOutcomes = [], type } = body
      
      // Simulate AI processing delay
      await delay(2000)
      
      // Extract business name from URL or campaign name
      const domain = url ? url.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0] : ''
      const businessName = name || domain.split('.')[0] || 'Business'
      
      // Generate business-specific headlines based on campaign data
      const generateHeadlines = () => {
        const headlines = []
        
        // Use campaign name variations
        if (name) {
          headlines.push(`${name} - Get Started Today`)
          headlines.push(`Try ${name} - Free Trial Available`)
          headlines.push(`${name} - Trusted by Thousands`)
        }
        
        // Use keywords to create relevant headlines
        if (keywords.length > 0) {
          const primaryKeywords = keywords.slice(0, 5)
          primaryKeywords.forEach(keyword => {
            const capitalized = keyword.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
            headlines.push(`Best ${capitalized} Solutions`)
            headlines.push(`Professional ${capitalized} Services`)
            headlines.push(`${capitalized} - Expert Solutions`)
          })
        }
        
        // Use objective to create targeted headlines
        if (objective === 'drive_sales') {
          headlines.push(`Shop ${businessName} - Special Offers Today`)
          headlines.push(`Buy Now - Limited Time Deals`)
          headlines.push(`Save Big on ${businessName} Products`)
        } else if (objective === 'website_traffic') {
          headlines.push(`Visit ${businessName} - Discover More`)
          headlines.push(`Explore ${businessName} - Learn More Today`)
          headlines.push(`${businessName} - Your Next Step`)
        } else if (objective === 'generate_leads') {
          headlines.push(`Get Free Quote from ${businessName}`)
          headlines.push(`Contact ${businessName} - Expert Consultation`)
          headlines.push(`Request Info - ${businessName} Solutions`)
        } else if (objective === 'phone_calls') {
          headlines.push(`Call ${businessName} - Speak to an Expert`)
          headlines.push(`Phone ${businessName} - Get Help Now`)
          headlines.push(`Call Today - ${businessName} Support`)
        } else if (objective === 'brand_awareness') {
          headlines.push(`Discover ${businessName}`)
          headlines.push(`Learn About ${businessName}`)
          headlines.push(`${businessName} - Innovation You Can Trust`)
        }
        
        // Use URL/domain to create location or service-specific headlines
        if (domain) {
          const domainName = domain.split('.')[0]
          headlines.push(`${domainName.charAt(0).toUpperCase() + domainName.slice(1)} - Quality You Can Trust`)
        }
        
        // Fill remaining slots with generic but relevant headlines
        const genericHeadlines = [
          `Transform Your Business with ${businessName}`,
          `${businessName} - Results You Can See`,
          `Experience the ${businessName} Difference`,
          `Join Thousands Using ${businessName}`,
          `${businessName} - Built for Success`,
          `Start Your Journey with ${businessName}`,
          `${businessName} - Solutions That Work`,
          `Get Started with ${businessName} Today`
        ]
        
        headlines.push(...genericHeadlines)
        
        // Return unique headlines, limit to 15, ensure max 30 chars each
        return [...new Set(headlines)]
          .slice(0, 15)
          .map(h => h.length > 30 ? h.substring(0, 27) + '...' : h)
      }
      
      // Generate business-specific descriptions
      const generateDescriptions = () => {
        const descriptions = []
        
        // Use campaign name and objective
        if (objective === 'drive_sales') {
          descriptions.push(`Shop ${businessName} for quality products at great prices. Fast shipping and excellent customer service. Start shopping today!`)
          descriptions.push(`Discover amazing deals at ${businessName}. Browse our selection and find exactly what you need. Satisfaction guaranteed.`)
        } else if (objective === 'website_traffic') {
          descriptions.push(`Visit ${businessName} to explore our services and learn how we can help you succeed. Browse our resources and get started today.`)
          descriptions.push(`Discover ${businessName} - your trusted partner for quality solutions. Learn more about what we offer and how we can help you.`)
        } else if (objective === 'generate_leads') {
          descriptions.push(`Get a free consultation from ${businessName}. Our experts are ready to help you find the perfect solution. Contact us today!`)
          descriptions.push(`Request more information about ${businessName} services. We'll provide personalized recommendations tailored to your needs.`)
        } else if (objective === 'phone_calls') {
          descriptions.push(`Call ${businessName} today to speak with our team. We're here to answer your questions and help you get started.`)
          descriptions.push(`Speak directly with ${businessName} experts. Get immediate answers and personalized service when you call us now.`)
        } else if (objective === 'brand_awareness') {
          descriptions.push(`Learn about ${businessName} and discover why we're the trusted choice for thousands of customers. Explore our story today.`)
          descriptions.push(`${businessName} is committed to excellence and innovation. Discover what makes us different and how we can help you.`)
        } else {
          // Generic descriptions
          descriptions.push(`Experience ${businessName} - trusted solutions for your needs. Quality service and expert support. Get started today!`)
          descriptions.push(`Discover ${businessName} - your partner for success. We provide reliable solutions and exceptional service. Learn more now.`)
        }
        
        // Use keywords to create more specific descriptions
        if (keywords.length > 0) {
          const keywordList = keywords.slice(0, 3).join(', ')
          descriptions.push(`Looking for ${keywordList}? ${businessName} offers expert solutions tailored to your needs. Contact us today for more information.`)
        }
        
        // Fill remaining slots
        const genericDescriptions = [
          `Trust ${businessName} for reliable service and proven results. Join thousands of satisfied customers and see the difference quality makes.`,
          `${businessName} delivers exceptional value and outstanding support. Experience the difference and take your business to the next level today.`
        ]
        
        descriptions.push(...genericDescriptions)
        
        // Return unique descriptions, limit to 4, ensure max 90 chars each
        return [...new Set(descriptions)]
          .slice(0, 4)
          .map(d => d.length > 90 ? d.substring(0, 87) + '...' : d)
      }
      
      const generatedHeadlines = generateHeadlines()
      const generatedDescriptions = generateDescriptions()
      
      return HttpResponse.json({
        success: true,
        headlines: generatedHeadlines,
        descriptions: generatedDescriptions
      })
    } catch (error) {
      console.error('MSW Ad copy generation handler error:', error)
      return HttpResponse.json(
        {
          error: true,
          code: 'AD_COPY_GENERATION_FAILED',
          message: error.message || 'Failed to generate ad copy. Please try again.'
        },
        { status: 500 }
      )
    }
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

