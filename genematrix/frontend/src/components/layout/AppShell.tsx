import { ReactNode } from 'react'
import { Navbar } from './Navbar'

interface AppShellProps {
  children: ReactNode
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="min-h-screen bg-bg-primary text-text-primary font-body flex flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <footer className="bg-bg-secondary border-t border-border py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-4 mb-4 md:mb-0">
              <span className="font-heading text-sm">GeneMatrix v1.0</span>
              <span className="text-text-muted">|</span>
              <span className="text-sm text-text-muted">Powered by Spectral Analysis</span>
            </div>
            <div className="flex items-center space-x-4">
              <span className="flex items-center text-sm text-text-muted">
                <span className="w-2 h-2 rounded-full bg-accent-green mr-2 animate-pulse" />
                System Online
              </span>
              <a href="/api-docs" className="text-sm text-accent-blue hover:underline">
                API Docs
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}