// Chat Sidebar Component
// Right sidebar for agent chat interface

import { useState } from 'react'
import { useAgentStore } from '@/stores/useAgentStore'
import { MessageList } from './MessageList'
import { InputBar } from './InputBar'
import { QuickActions } from './QuickActions'
import { agentAPI } from '@/api/agent'
import { campaignAPI } from '@/api/campaigns'
import { useCampaignStore } from '@/stores/useCampaignStore'
import { toast } from '@/common/Toast'

export const ChatSidebar = () => {
  const { messages, processing, addMessage, setProcessing, addRecentAction } = useAgentStore()
  const { addCampaign, verifyCampaign } = useCampaignStore()
  
  const handleSendMessage = async (text) => {
    if (!text.trim() || processing) return
    
    // Add user message
    addMessage({
      role: 'user',
      content: text,
      timestamp: new Date().toISOString()
    })
    
    setProcessing(true)
    
    try {
      // Call agent API
      const response = await agentAPI.execute(text)
      
      // Add assistant message
      addMessage({
        role: 'assistant',
        content: response.message,
        tool_calls: response.tool_calls,
        timestamp: new Date().toISOString()
      })
      
      // Process tool calls
      if (response.tool_calls) {
        for (const toolCall of response.tool_calls) {
          if (toolCall.tool === 'create_campaign' && toolCall.result) {
            // Add campaign optimistically
            addCampaign({
              ...toolCall.result,
              _syncStatus: 'optimistic',
              _createdBy: 'agent'
            })
            
            // Verify after 10 seconds
            setTimeout(async () => {
              try {
                const verified = await campaignAPI.getById(toolCall.result.id)
                verifyCampaign(toolCall.result.id, verified)
              } catch (err) {
                useCampaignStore.getState().updateSyncStatus(toolCall.result.id, 'sync_failed')
              }
            }, 10000)
            
            // Add to recent actions
            addRecentAction({
              type: 'campaign_created',
              campaignId: toolCall.result.id,
              campaignName: toolCall.result.name,
              timestamp: new Date().toISOString()
            })
          } else if (toolCall.tool === 'generate_report' && toolCall.result) {
            // Handle report generation
            addRecentAction({
              type: 'report_generated',
              startDate: toolCall.result.startDate,
              endDate: toolCall.result.endDate,
              timestamp: new Date().toISOString()
            })
            toast.success('Report generated! Check the Reports page.')
          } else if (toolCall.tool === 'optimize_copy' && toolCall.result) {
            // Handle copy optimization
            addRecentAction({
              type: 'copy_optimized',
              timestamp: new Date().toISOString()
            })
            toast.success('Copy optimization completed! Check the Copy Refresh page.')
          }
        }
      }
      
      toast.success('Agent executed successfully')
    } catch (err) {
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

