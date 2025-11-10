// ProtectedRoute Component
// NOTE: This is a placeholder. Kiran will provide the actual implementation.
// For now, this allows routing to work without blocking development.

import { Navigate } from 'react-router-dom'

/**
 * ProtectedRoute - Wraps routes that require authentication
 * 
 * This is a placeholder implementation. The actual component will be provided by Kiran
 * and will use useAuthStore to check authentication status.
 * 
 * For development purposes, this always allows access.
 * In production, Kiran's version will check auth and redirect to /login if not authenticated.
 */
export const ProtectedRoute = ({ children }) => {
  // TODO: Replace with Kiran's implementation that uses useAuthStore
  // const isAuthenticated = useAuthStore(s => s.isAuthenticated)
  // if (!isAuthenticated) {
  //   return <Navigate to="/login" replace />
  // }
  
  // Temporary: Always allow access for development
  return children
}

