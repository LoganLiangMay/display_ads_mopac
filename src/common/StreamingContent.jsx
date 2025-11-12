// Streaming Content Component
// Progressively reveals content with a typing/streaming effect

import { useState, useEffect } from 'react'

/**
 * StreamingContent Component
 * Progressively reveals content sections to reduce perceived wait time
 * 
 * @param {Object} props
 * @param {Array} props.sections - Array of content sections to reveal
 * @param {number} props.delayBetweenSections - Delay between sections in ms (default: 200)
 * @param {number} props.initialDelay - Initial delay before first section (default: 0)
 */
export const StreamingContent = ({ 
  sections = [], 
  delayBetweenSections = 200,
  initialDelay = 0,
  children 
}) => {
  const [visibleSections, setVisibleSections] = useState([])
  
  useEffect(() => {
    if (sections.length === 0) {
      // If no sections provided, show children immediately
      return
    }
    
    let timeoutId
    let currentIndex = 0
    
    const showNextSection = () => {
      if (currentIndex < sections.length) {
        setVisibleSections(prev => [...prev, currentIndex])
        currentIndex++
        timeoutId = setTimeout(showNextSection, delayBetweenSections)
      }
    }
    
    timeoutId = setTimeout(showNextSection, initialDelay)
    
    return () => {
      if (timeoutId) clearTimeout(timeoutId)
    }
  }, [sections, delayBetweenSections, initialDelay])
  
  // If sections provided, render them progressively
  if (sections.length > 0) {
    return (
      <div className="space-y-4">
        {sections.map((section, index) => {
          const isVisible = visibleSections.includes(index)
          return (
            <div
              key={index}
              className={`transition-all duration-300 ${
                isVisible
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-0 translate-y-2'
              }`}
            >
              {section}
            </div>
          )
        })}
      </div>
    )
  }
  
  // If children provided, show them with fade-in
  return (
    <div className="animate-in fade-in duration-500">
      {children}
    </div>
  )
}

