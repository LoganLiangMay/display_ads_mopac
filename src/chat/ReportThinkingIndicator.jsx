// Report Thinking Indicator Component
// Shows progressive status messages for report generation

import { useState, useEffect } from 'react'

const REPORT_STAGES = [
  { text: 'Generating report...', duration: 400 }, // Phase 1: Quick initial feedback (200-500ms best practice)
  { text: 'AI is gathering data...', duration: 1200 }, // Phase 2: More informative (1-2s)
  { text: 'Structuring report sections...', duration: 1000 }, // Phase 3: Final step (2-3s)
  { text: 'Finalizing report...', duration: 400 } // Phase 4: Almost done
]

/**
 * ReportThinkingIndicator Component
 * Shows progressive status messages for report generation
 * 
 * @param {Object} props
 * @param {Function} props.onComplete - Called when all stages complete
 * @param {number} props.minDuration - Minimum display time in ms (default: sum of all stages)
 */
export const ReportThinkingIndicator = ({ onComplete, minDuration }) => {
  const [stageIndex, setStageIndex] = useState(0)
  const currentStage = REPORT_STAGES[stageIndex] || REPORT_STAGES[REPORT_STAGES.length - 1]
  
  // Calculate total duration if not provided
  const totalDuration = minDuration || REPORT_STAGES.reduce((sum, stage) => sum + stage.duration, 0)
  const [startTime] = useState(() => Date.now())
  
  useEffect(() => {
    if (stageIndex < REPORT_STAGES.length - 1) {
      const timer = setTimeout(() => {
        setStageIndex(prev => prev + 1)
      }, currentStage.duration)
      return () => clearTimeout(timer)
    } else {
      // Ensure minimum duration is met
      const elapsed = Date.now() - startTime
      const remaining = Math.max(0, totalDuration - elapsed)
      
      const finalTimer = setTimeout(() => {
        if (onComplete) {
          onComplete()
        }
      }, remaining)
      
      return () => clearTimeout(finalTimer)
    }
  }, [stageIndex, currentStage.duration, onComplete, totalDuration, startTime])
  
  return (
    <div className="flex items-center gap-3 p-4 bg-primary-50 rounded-lg border border-primary-200">
      <div className="flex gap-1">
        <span 
          className="w-2 h-2 bg-primary-600 rounded-full animate-bounce" 
          style={{ animationDelay: '0ms' }} 
        />
        <span 
          className="w-2 h-2 bg-primary-600 rounded-full animate-bounce" 
          style={{ animationDelay: '150ms' }} 
        />
        <span 
          className="w-2 h-2 bg-primary-600 rounded-full animate-bounce" 
          style={{ animationDelay: '300ms' }} 
        />
      </div>
      <span className="text-sm text-primary-900 font-medium">
        {currentStage.text}
      </span>
    </div>
  )
}

