// Logo Component
// AdsPro logo with placeholder icon

import { useNavigate } from 'react-router-dom'
import { Sparkles } from 'lucide-react'
import { ROUTES } from '@/constants/routes'

export const Logo = ({ size = 'md', onClick }) => {
  const navigate = useNavigate()
  
  const sizeClasses = {
    sm: 'h-6 w-6',
    md: 'h-8 w-8',
    lg: 'h-10 w-10'
  }
  
  const textSizes = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl'
  }
  
  const handleClick = () => {
    if (onClick) {
      onClick()
    } else {
      navigate(ROUTES.DASHBOARD)
    }
  }
  
  return (
    <button
      onClick={handleClick}
      className="flex items-center gap-2 hover:opacity-80 transition-opacity"
      aria-label="AdsPro Logo - Go to Dashboard"
    >
      <div className={`${sizeClasses[size]} bg-brand-blue-600 rounded-lg flex items-center justify-center`}>
        <Sparkles className={`${size === 'sm' ? 'h-4 w-4' : size === 'md' ? 'h-5 w-5' : 'h-6 w-6'} text-white`} />
      </div>
      <span className={`${textSizes[size]} font-bold text-neutral-900`}>AdsPro</span>
    </button>
  )
}

