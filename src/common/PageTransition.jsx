// Page Transition Component
// Provides smooth, brief animations when content changes

import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * PageTransition Component
 * Wraps content and provides a brief fade-in/slide-up animation on route changes
 * Designed to be subtle and professional for marketers
 * 
 * @param {Object} props
 * @param {React.ReactNode} props.children - Content to animate
 */
export const PageTransition = ({ children }) => {
  const location = useLocation()
  const [isAnimating, setIsAnimating] = useState(false)
  const [displayChildren, setDisplayChildren] = useState(children)
  
  useEffect(() => {
    // Trigger animation on location change
    setIsAnimating(true)
    
    // Brief delay to ensure smooth transition
    const timer = setTimeout(() => {
      setDisplayChildren(children)
      setIsAnimating(false)
    }, 50)
    
    return () => clearTimeout(timer)
  }, [location.pathname, children])
  
  return (
    <div
      className={`transition-all duration-200 ease-out ${
        isAnimating
          ? 'opacity-0 translate-y-1'
          : 'opacity-100 translate-y-0'
      }`}
    >
      {displayChildren}
    </div>
  )
}

