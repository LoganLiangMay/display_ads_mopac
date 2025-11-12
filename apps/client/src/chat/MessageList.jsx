// Message List Component
// Displays chat messages and scrolls to bottom on new message

import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { ToolCallDisplay } from './ToolCallDisplay'
import { ThinkingIndicator } from './ThinkingIndicator'
import { ReportThinkingIndicator } from './ReportThinkingIndicator'
import { CampaignCreationStatus } from './CampaignCreationStatus'
import { SuccessAnimation } from './SuccessAnimation'
import { useReportsStore } from '@/stores/useReportsStore'
import { ROUTES } from '@/constants/routes'
import { User, Bot } from 'lucide-react'

export const MessageList = ({ messages, processing }) => {
  const navigate = useNavigate()
  const { setCurrentReport } = useReportsStore()
  
  // Create report click handler for messages that don't have one
  const createReportClickHandler = () => {
    return (reportData) => {
      console.log('MessageList: Report clicked, data:', reportData)
      const formattedReport = {
        ...reportData,
        generatedAt: new Date().toISOString(),
        generatedBy: 'agent'
      }
      console.log('MessageList: Setting currentReport:', formattedReport)
      setCurrentReport(formattedReport)
      // Small delay to ensure state is set before navigation
      setTimeout(() => {
        console.log('MessageList: Navigating to Reports page')
        navigate(ROUTES.REPORTS, { replace: false })
      }, 100) // Slightly longer delay to ensure state is set
    }
  }
  const messagesEndRef = useRef(null)
  
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }
  
  useEffect(() => {
    scrollToBottom()
  }, [messages, processing])
  
  if (messages.length === 0 && !processing) {
    return (
      <div className="flex items-center justify-center h-full text-neutral-500">
        <div className="text-center">
          <Bot className="w-12 h-12 mx-auto mb-4 text-neutral-400" />
          <p className="text-sm">Start a conversation with the agent</p>
          <p className="text-xs mt-2">Try: "Create a summer sale campaign with $50/day budget"</p>
        </div>
      </div>
    )
  }
  
  return (
    <div className="p-4 space-y-4">
      {messages.map((message, index) => {
        // Handle special message types
        if (message.role === 'thinking') {
          return (
            <div key={index} className="flex gap-3 justify-start">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center">
                <Bot className="w-5 h-5 text-primary-600" />
              </div>
              <div className="max-w-[80%]">
                {message.component || <ThinkingIndicator />}
              </div>
            </div>
          )
        }
        
        if (message.role === 'report_thinking') {
          return (
            <div key={index} className="flex gap-3 justify-start">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center">
                <Bot className="w-5 h-5 text-primary-600" />
              </div>
              <div className="max-w-[80%]">
                {message.component || <ReportThinkingIndicator />}
              </div>
            </div>
          )
        }
        
        if (message.role === 'campaign_status') {
          return (
            <div key={index} className="flex gap-3 justify-start">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center">
                <Bot className="w-5 h-5 text-primary-600" />
              </div>
              <div className="max-w-[80%]">
                <CampaignCreationStatus 
                  status={message.status} 
                  campaignName={message.campaignName}
                />
              </div>
            </div>
          )
        }
        
        if (message.role === 'success') {
          return (
            <div key={index} className="flex gap-3 justify-start">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center">
                <Bot className="w-5 h-5 text-primary-600" />
              </div>
              <div className="max-w-[80%]">
                <SuccessAnimation message={message.content} />
              </div>
            </div>
          )
        }
        
        // Regular message
        return (
          <div
            key={index}
            className={`flex gap-3 ${
              message.role === 'user' ? 'justify-end' : 'justify-start'
            }`}
          >
            {message.role === 'assistant' && (
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center">
                <Bot className="w-5 h-5 text-primary-600" />
              </div>
            )}
            
            <div
              className={`max-w-[80%] rounded-lg p-3 ${
                message.role === 'user'
                  ? 'bg-primary-500 text-white'
                  : 'bg-neutral-100 text-neutral-900'
              }`}
            >
              <div className="text-sm whitespace-pre-wrap">{message.content}</div>
              
              {message.tool_calls && message.tool_calls.length > 0 && (
                <div className="mt-2 space-y-2">
                  {message.tool_calls.map((toolCall, idx) => {
                    // Use message's handler if available, otherwise create one for report tool calls
                    let reportClickHandler = message.onReportClick
                    if (!reportClickHandler && toolCall.tool === 'generate_report' && toolCall.result) {
                      reportClickHandler = createReportClickHandler()
                    }
                    
                    return (
                      <ToolCallDisplay 
                        key={idx} 
                        toolCall={toolCall}
                        onReportClick={reportClickHandler}
                      />
                    )
                  })}
                </div>
              )}
              
              {message.timestamp && (
                <div
                  className={`text-xs mt-1 ${
                    message.role === 'user' ? 'text-primary-100' : 'text-neutral-500'
                  }`}
                >
                  {new Date(message.timestamp).toLocaleTimeString()}
                </div>
              )}
            </div>
            
            {message.role === 'user' && (
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-neutral-200 flex items-center justify-center">
                <User className="w-5 h-5 text-neutral-600" />
              </div>
            )}
          </div>
        )
      })}
      
      {/* Only show generic processing indicator if there's no thinking message already */}
      {processing && !messages.some(m => m.role === 'thinking' || m.role === 'report_thinking') && (
        <div className="flex gap-3 justify-start">
          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center">
            <Bot className="w-5 h-5 text-primary-600" />
          </div>
          <div className="bg-neutral-100 rounded-lg p-3">
            <div className="flex items-center gap-2 text-sm text-neutral-600">
              <div className="w-2 h-2 bg-neutral-400 rounded-full animate-bounce" />
              <div className="w-2 h-2 bg-neutral-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
              <div className="w-2 h-2 bg-neutral-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
              <span className="ml-2">Agent is thinking...</span>
            </div>
          </div>
        </div>
      )}
      
      <div ref={messagesEndRef} />
    </div>
  )
}

