// Account Selector Component
// Dropdown for selecting account (mock data for now)

import { useState, useRef, useEffect } from 'react'
import { ChevronDown } from 'lucide-react'

// Mock accounts data
const MOCK_ACCOUNTS = [
  { id: '1', name: 'Acme Corp' },
  { id: '2', name: 'Tech Startup Inc' },
  { id: '3', name: 'Global Marketing Co' }
]

export const AccountSelector = ({ 
  accounts = MOCK_ACCOUNTS, 
  currentAccount = '1',
  onChange 
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef(null)
  
  const selectedAccount = accounts.find(acc => acc.id === currentAccount) || accounts[0]
  
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }
    
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])
  
  const handleSelect = (accountId) => {
    if (onChange) {
      onChange(accountId)
    }
    setIsOpen(false)
  }
  
  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-neutral-100 transition-colors"
        aria-label="Select account"
        aria-expanded={isOpen}
      >
        <span className="text-sm font-medium text-neutral-900">{selectedAccount.name}</span>
        <ChevronDown className={`h-4 w-4 text-neutral-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      
      {isOpen && (
        <div className="absolute top-full left-0 mt-1 bg-white border border-neutral-200 rounded-md shadow-lg min-w-[180px] z-50">
          <div className="py-1">
            {accounts.map((account) => (
              <button
                key={account.id}
                onClick={() => handleSelect(account.id)}
                className={`w-full text-left px-4 py-2 text-sm hover:bg-neutral-100 transition-colors ${
                  account.id === currentAccount ? 'bg-brand-blue-50 text-brand-blue-700 font-medium' : 'text-neutral-700'
                }`}
              >
                {account.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

