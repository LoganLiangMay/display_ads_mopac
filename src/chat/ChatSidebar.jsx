// Chat Sidebar Component
// Right sidebar for agent chat interface

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAgentStore } from '@/stores/useAgentStore'
import { MessageList } from './MessageList'
import { InputBar } from './InputBar'
import { QuickActions } from './QuickActions'
import { ReportThinkingIndicator } from './ReportThinkingIndicator'
import { agentAPI } from '@/api/agent'
import { campaignAPI } from '@/api/campaigns'
import { useCampaignStore } from '@/stores/useCampaignStore'
import { useReportsStore } from '@/stores/useReportsStore'
import { ROUTES } from '@/constants/routes'
import { toast } from '@/common/Toast'

export const ChatSidebar = () => {
  const navigate = useNavigate()
  const { messages, processing, addMessage, updateMessages, setProcessing, addRecentAction } = useAgentStore()
  const { addCampaign, verifyCampaign } = useCampaignStore()
  const { setCurrentReport } = useReportsStore()
  
  const handleSendMessage = async (text) => {
    if (!text.trim() || processing) return
    
    // Add user message
    addMessage({
      role: 'user',
      content: text,
      timestamp: new Date().toISOString()
    })
    
    setProcessing(true)
    
    // Detect if this is a report request to use specialized thinking indicator
    const isReportRequest = text.toLowerCase().includes('report') || 
                            text.toLowerCase().includes('generate report') ||
                            text.toLowerCase().includes('show report')
    
    // Add thinking indicator message (use report-specific for report requests)
    const thinkingMessageId = Date.now()
    addMessage({
      role: isReportRequest ? 'report_thinking' : 'thinking',
      id: thinkingMessageId,
      timestamp: new Date().toISOString()
    })
    
    try {
      // Calculate minimum thinking duration
      // Report requests: ~3.5 seconds (shorter, more focused)
      // Campaign requests: ~6.5 seconds (longer, more stages)
      const minThinkingDuration = isReportRequest ? 3500 : 6500
      
      // Race between thinking animation and API call
      const [response] = await Promise.all([
        agentAPI.execute(text),
        new Promise(resolve => setTimeout(resolve, minThinkingDuration))
      ])
      
      // Remove thinking indicator
      updateMessages(msgs => msgs.filter(m => m.id !== thinkingMessageId))
      
      // Create handler for report clicks (if this message has report tool calls)
      const hasReportToolCall = response.tool_calls?.some(tc => tc.tool === 'generate_report')
      const handleReportClick = hasReportToolCall ? (reportData) => {
        // Format report data for Reports page
        const formattedReport = {
          ...reportData,
          generatedAt: new Date().toISOString(),
          generatedBy: 'agent'
        }
        setCurrentReport(formattedReport)
        navigate(ROUTES.REPORTS)
      } : undefined
      
      // Add assistant message
      addMessage({
        role: 'assistant',
        content: response.message,
        tool_calls: response.tool_calls,
        timestamp: new Date().toISOString(),
        onReportClick: handleReportClick
      })
      
      // Process tool calls
      if (response.tool_calls) {
        for (const toolCall of response.tool_calls) {
          if (toolCall.tool === 'create_campaign' && toolCall.result) {
            const campaignName = toolCall.result.name
            
            // Show campaign creation status stages
            addMessage({
              role: 'campaign_status',
              status: 'creating',
              campaignName: campaignName,
              timestamp: new Date().toISOString()
            })
            
            // Add campaign optimistically
            addCampaign({
              ...toolCall.result,
              _syncStatus: 'optimistic',
              _createdBy: 'agent'
            })
            
            // Update status to verifying after 1 second
            setTimeout(() => {
              updateMessages(msgs => {
                const statusMessageIndex = msgs.findIndex(
                  m => m.role === 'campaign_status' && m.campaignName === campaignName
                )
                if (statusMessageIndex !== -1) {
                  const updated = [...msgs]
                  updated[statusMessageIndex] = {
                    ...updated[statusMessageIndex],
                    status: 'verifying'
                  }
                  return updated
                }
                return msgs
              })
            }, 1000)
            
            // Verify after 10 seconds
            setTimeout(async () => {
              try {
                const verified = await campaignAPI.getById(toolCall.result.id)
                verifyCampaign(toolCall.result.id, verified)
                
                // Update status to complete
                updateMessages(msgs => {
                  const statusMessageIndex = msgs.findIndex(
                    m => m.role === 'campaign_status' && m.campaignName === campaignName
                  )
                  if (statusMessageIndex !== -1) {
                    const updated = [...msgs]
                    updated[statusMessageIndex] = {
                      ...updated[statusMessageIndex],
                      status: 'complete'
                    }
                    return updated
                  }
                  return msgs
                })
                
                // Add success celebration
                addMessage({
                  role: 'success',
                  content: `Campaign "${campaignName}" created successfully!`,
                  timestamp: new Date().toISOString()
                })
              } catch (err) {
                useCampaignStore.getState().updateSyncStatus(toolCall.result.id, 'sync_failed')
                
                // Update status to failed
                updateMessages(msgs => {
                  const statusMessageIndex = msgs.findIndex(
                    m => m.role === 'campaign_status' && m.campaignName === campaignName
                  )
                  if (statusMessageIndex !== -1) {
                    const updated = [...msgs]
                    updated[statusMessageIndex] = {
                      ...updated[statusMessageIndex],
                      status: 'failed'
                    }
                    return updated
                  }
                  return msgs
                })
              }
            }, 10000)
            
            // Add to recent actions
            addRecentAction({
              type: 'campaign_created',
              campaignId: toolCall.result.id,
              campaignName: campaignName,
              timestamp: new Date().toISOString()
            })
          } else if (toolCall.tool === 'generate_report' && toolCall.result) {
            // Handle report generation - store report and navigate to Reports page
            const reportData = {
              ...toolCall.result,
              generatedAt: new Date().toISOString(),
              generatedBy: 'agent'
            }
            console.log('ChatSidebar: Setting currentReport for new agent response:', reportData)
            setCurrentReport(reportData)
            addRecentAction({
              type: 'report_generated',
              startDate: toolCall.result.startDate,
              endDate: toolCall.result.endDate,
              timestamp: new Date().toISOString()
            })
            
            // Add success celebration
            addMessage({
              role: 'success',
              content: 'Report generated successfully!',
              timestamp: new Date().toISOString()
            })
            
            // Navigate to Reports page to show the generated report
            // Use a small delay to ensure state is set, then navigate
            setTimeout(() => {
              console.log('ChatSidebar: Navigating to Reports page')
              navigate(ROUTES.REPORTS, { replace: false })
            }, 100) // Reduced delay - state should be set immediately
          } else if (toolCall.tool === 'optimize_copy' && toolCall.result) {
            // Handle copy optimization - navigate to Copy Refresh page
            addRecentAction({
              type: 'copy_optimized',
              timestamp: new Date().toISOString()
            })
            
            // Add success celebration
            addMessage({
              role: 'success',
              content: 'Copy optimization completed!',
              timestamp: new Date().toISOString()
            })
            
            setTimeout(() => {
              navigate(ROUTES.COPY_REFRESH)
            }, 2000) // Wait for animation to show
          }
        }
      }
      
      // Only show generic success if no specific action was taken
      if (!response.tool_calls || response.tool_calls.length === 0) {
        addMessage({
          role: 'success',
          content: 'Request completed successfully!',
          timestamp: new Date().toISOString()
        })
      }
    } catch (err) {
      // Remove thinking indicator on error
      updateMessages(msgs => msgs.filter(m => m.id !== thinkingMessageId))
      
      addMessage({
        role: 'assistant',
        content: `I encountered an error: ${err.message || 'Unknown error'}. Please try again.`,
        timestamp: new Date().toISOString()
      })
      toast.error('Agent execution failed')
      console.error('Agent execution failed:', err)
    } finally {
      setProcessing(false)
    }
  }
  
  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-neutral-200">
        <h2 className="text-lg font-semibold text-neutral-900">Agent Chat</h2>
        <p className="text-sm text-neutral-500 mt-1">
          Ask me to create campaigns, optimize copy, or generate reports
        </p>
      </div>
      
      {/* Quick Actions */}
      {messages.length === 0 && (
        <QuickActions onActionClick={handleSendMessage} />
      )}
      
      {/* Message List */}
      <div className="flex-1 overflow-auto">
        <MessageList messages={messages} processing={processing} />
      </div>
      
      {/* Input Bar */}
      <div className="p-4 border-t border-neutral-200">
        <InputBar onSend={handleSendMessage} disabled={processing} />
      </div>
    </div>
  )
}

