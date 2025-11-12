import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import path from 'path'
import fs from 'fs'

// Vite plugin to resolve @ alias based on importing file location
function resolveAliasPlugin() {
  const copyRefreshSrc = path.resolve(__dirname, '../copy-refresh/frontend/src')
  const campaignsSrc = path.resolve(__dirname, '../campaigns/1. Marin Adtech/2. Agentic Campaign Manager/Module-Agentic_Campaign_Manager/src')
  const unifiedSrc = path.resolve(__dirname, './src')
  
  return {
    name: 'resolve-alias-based-on-context',
    enforce: 'pre', // Run before default Vite resolution
    resolveId(id, importer) {
      // Only handle @/ imports (not @copy-refresh or @campaigns)
      if (!id.startsWith('@/')) return null
      
      // Extract the path after @/
      const importPath = id.slice(2)
      
      // Check if importer is from copy-refresh or campaigns
      // Handle both absolute and relative paths
      let isCopyRefreshFile = false
      let isCampaignsFile = false
      if (importer) {
        try {
          // Normalize the importer path (handle both absolute and relative)
          const normalizedImporter = path.isAbsolute(importer) 
            ? importer 
            : path.resolve(process.cwd(), importer)
          const normalizedCopyRefreshSrc = path.resolve(copyRefreshSrc)
          const normalizedCampaignsSrc = path.resolve(campaignsSrc)
          
          // Check if importer is within copy-refresh's src directory
          isCopyRefreshFile = normalizedImporter.startsWith(normalizedCopyRefreshSrc) ||
            importer.includes('copy-refresh/frontend/src') ||
            importer.includes('copy-refresh\\frontend\\src') || // Windows path
            importer.includes('../copy-refresh/frontend/src') // Relative path from unified client
          
          // Check if importer is within campaigns' src directory
          // Handle paths with spaces and complex directory structures
          const campaignsPathMatch = /campaigns[\/\\].*?Module-Agentic_Campaign_Manager[\/\\]src/i
          isCampaignsFile = normalizedImporter.startsWith(normalizedCampaignsSrc) ||
            campaignsPathMatch.test(importer) ||
            campaignsPathMatch.test(normalizedImporter) ||
            importer.includes('Module-Agentic_Campaign_Manager/src') ||
            importer.includes('Module-Agentic_Campaign_Manager\\src')
        } catch (e) {
          // If path resolution fails, check string includes
          isCopyRefreshFile = importer.includes('copy-refresh/frontend/src') ||
            importer.includes('copy-refresh\\frontend\\src')
          isCampaignsFile = importer.includes('Module-Agentic_Campaign_Manager/src') ||
            importer.includes('Module-Agentic_Campaign_Manager\\src') ||
            /campaigns[\/\\].*?Module-Agentic_Campaign_Manager/i.test(importer)
        }
      }
      
      if (isCopyRefreshFile) {
        // Resolve relative to copy-refresh's src
        const resolved = path.resolve(copyRefreshSrc, importPath)
        
        // First check if it's a directory - if so, resolve to index file
        try {
          if (fs.existsSync(resolved)) {
            const stat = fs.statSync(resolved)
            if (stat.isDirectory()) {
              // Try index files (TypeScript first since copy-refresh uses TS)
              for (const ext of ['.ts', '.tsx', '.js', '.jsx']) {
                const indexPath = path.join(resolved, `index${ext}`)
                if (fs.existsSync(indexPath)) {
                  return indexPath
                }
              }
            }
          }
        } catch (e) {
          // Continue to file resolution
        }
        
        // Check if file exists (with common extensions)
        // Try TypeScript extensions first since copy-refresh uses TS
        const extensions = ['.ts', '.tsx', '.js', '.jsx', '.json']
        for (const ext of extensions) {
          const fullPath = resolved + ext
          try {
            if (fs.existsSync(fullPath)) {
              const stat = fs.statSync(fullPath)
              if (!stat.isDirectory()) {
                // Return absolute path
                return fullPath
              }
            }
          } catch (e) {
            // Continue to next extension
          }
        }
        
        // If path doesn't exist, try as directory (for cases like @/types without explicit /index)
        try {
          for (const ext of ['.ts', '.tsx', '.js', '.jsx']) {
            const indexPath = path.join(resolved, `index${ext}`)
            if (fs.existsSync(indexPath)) {
              return indexPath
            }
          }
        } catch (e) {
          // Continue
        }
        
        // Return the resolved path - Vite will try to resolve it with its own logic
        return resolved
      }
      
      if (isCampaignsFile) {
        // Resolve relative to campaigns' src
        const resolved = path.resolve(campaignsSrc, importPath)
        
        // First check if it's a directory - if so, resolve to index file
        try {
          if (fs.existsSync(resolved)) {
            const stat = fs.statSync(resolved)
            if (stat.isDirectory()) {
              // Try index files (TypeScript first since campaigns uses TS)
              for (const ext of ['.ts', '.tsx', '.js', '.jsx']) {
                const indexPath = path.join(resolved, `index${ext}`)
                if (fs.existsSync(indexPath)) {
                  return indexPath
                }
              }
            }
          }
        } catch (e) {
          // Continue to file resolution
        }
        
        // Check if file exists (with common extensions)
        // Try TypeScript extensions first since campaigns uses TS
        const extensions = ['.ts', '.tsx', '.js', '.jsx', '.json']
        for (const ext of extensions) {
          const fullPath = resolved + ext
          try {
            if (fs.existsSync(fullPath)) {
              const stat = fs.statSync(fullPath)
              if (!stat.isDirectory()) {
                // Return absolute path
                return fullPath
              }
            }
          } catch (e) {
            // Continue to next extension
          }
        }
        
        // If path doesn't exist, try as directory (for cases like @/types without explicit /index)
        try {
          for (const ext of ['.ts', '.tsx', '.js', '.jsx']) {
            const indexPath = path.join(resolved, `index${ext}`)
            if (fs.existsSync(indexPath)) {
              return indexPath
            }
          }
        } catch (e) {
          // Continue
        }
        
        // If file doesn't exist in campaigns, fall back to unified client
        // This allows campaigns to import shared utilities from unified client
        const unifiedFallback = path.resolve(unifiedSrc, importPath)
        for (const ext of ['.ts', '.tsx', '.js', '.jsx', '.json']) {
          const fallbackPath = unifiedFallback + ext
          try {
            if (fs.existsSync(fallbackPath)) {
              const stat = fs.statSync(fallbackPath)
              if (!stat.isDirectory()) {
                return fallbackPath
              }
            }
          } catch (e) {
            // Continue
          }
        }
        
        // Return the resolved path - Vite will try to resolve it with its own logic
        return resolved
      }
      
      // Default: resolve to unified client's src for unified client files
      const unifiedResolved = path.resolve(unifiedSrc, importPath)
      // Check if file exists
      const extensions = ['.js', '.jsx', '.ts', '.tsx', '.json']
      for (const ext of extensions) {
        const fullPath = unifiedResolved + ext
        if (fs.existsSync(fullPath)) {
          return fullPath
        }
      }
      // Return the resolved path
      return unifiedResolved
    }
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), resolveAliasPlugin()],
  resolve: {
    alias: {
      // Don't define @ here - let the plugin handle it based on context
      // Explicit aliases for direct imports
      '@copy-refresh': path.resolve(__dirname, '../copy-refresh/frontend/src'),
      '@campaigns': path.resolve(__dirname, '../campaigns/1. Marin Adtech/2. Agentic Campaign Manager/Module-Agentic_Campaign_Manager/src')
    }
  },
  server: {
    port: 5173,
    open: true,
    proxy: {
      // Proxy copy-refresh API calls to copy-refresh backend
      '/api/assets': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
      '/api/generate-variants': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
      '/api/suggestions': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
      '/api/variants': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
      '/api/variations': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
      '/api/ads': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
      '/api/copy-refresh': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
      // Proxy campaigns API calls to campaigns backend
      '/api/campaigns': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      }
    }
  }
})
