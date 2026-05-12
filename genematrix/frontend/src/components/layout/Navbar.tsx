import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '@/context'
import {
  LayoutDashboard,
  FlaskConical,
  GitCompare,
  Dna,
  BookOpen,
  Lightbulb,
  LogOut,
  Search,
  Menu,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'

const navItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/analysis', label: 'Analysis', icon: FlaskConical },
  { href: '/compare', label: 'Compare', icon: GitCompare },
  { href: '/variants', label: 'Variants', icon: Dna },
  { href: '/genes', label: 'Genes', icon: BookOpen },
  { href: '/hypotheses', label: 'Hypotheses', icon: Lightbulb },
]

export function Navbar() {
  const location = useLocation()
  const { user, logout } = useAuth()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <nav className="bg-bg-secondary/80 backdrop-blur-xl border-b border-border/50 sticky top-0 z-50 shadow-glass">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-4">
            <Link to="/" className="flex items-center space-x-2">
              <svg className="w-8 h-8 text-accent-green" viewBox="0 0 32 32" fill="none">
                <path d="M16 2L4 8v16l12 6 12-6V8L16 2z" stroke="currentColor" strokeWidth="2" />
                <path d="M16 2v28M4 8l12 6 12-6" stroke="currentColor" strokeWidth="2" />
                <circle cx="16" cy="16" r="4" fill="currentColor" />
              </svg>
              <span className="font-heading text-xl font-semibold">GeneMatrix</span>
            </Link>

            <div className="hidden md:flex space-x-1">
              {navItems.map((item) => {
                const Icon = item.icon
                const isActive = location.pathname === item.href
                return (
                  <Link
                    key={item.href}
                    to={item.href}
                    className={cn(
                      'flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-300',
                      isActive
                        ? 'text-accent-green bg-accent-green/10 border border-accent-green/30 shadow-[0_0_15px_rgba(0,217,165,0.15)]'
                        : 'text-text-secondary hover:text-accent-green hover:bg-surface/80 border border-transparent'
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                )
              })}
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="hidden lg:block relative">
              <input
                type="text"
                placeholder="Search genes, variants..."
                className="w-72 bg-bg-tertiary/80 backdrop-blur-sm border-2 border-border rounded-xl pl-12 pr-5 py-3 text-sm placeholder-text-muted focus:outline-none focus:border-accent-green focus:ring-4 focus:ring-accent-green/20 transition-all duration-300"
              />
              <Search className="w-5 h-5 text-text-muted absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center space-x-2 p-2 rounded-xl hover:bg-surface transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-accent-purple flex items-center justify-center">
                  <span className="text-sm font-medium">{user ? getInitials(user.name) : '??'}</span>
                </div>
                <span className="hidden md:block text-sm">{user?.name || 'Guest'}</span>
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-surface border border-border rounded-xl shadow-xl py-1 animate-fade-in">
                  <Link to="/profile" className="block px-4 py-2 text-sm hover:bg-bg-tertiary transition-colors">
                    Profile
                  </Link>
                  <Link to="/settings" className="block px-4 py-2 text-sm hover:bg-bg-tertiary transition-colors">
                    Settings
                  </Link>
                  <a href="#" className="block px-4 py-2 text-sm hover:bg-bg-tertiary transition-colors">
                    API Keys
                  </a>
                  <hr className="border-border my-1" />
                  <button
                    onClick={logout}
                    className="w-full text-left px-4 py-2 text-sm text-accent-red hover:bg-bg-tertiary flex items-center gap-2 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl hover:bg-surface transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-border/50 bg-bg-secondary px-4 py-4 space-y-2 animate-fade-in">
          <div className="relative mb-4">
            <input
              type="text"
              placeholder="Search..."
              className="w-full bg-bg-tertiary border border-border rounded-xl pl-12 pr-4 py-2 text-sm"
            />
            <Search className="w-4 h-4 text-text-muted absolute left-4 top-1/2 -translate-y-1/2" />
          </div>
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = location.pathname === item.href
            return (
              <Link
                key={item.href}
                to={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  'flex items-center gap-3 px-4 py-3 rounded-xl transition-colors',
                  isActive ? 'text-accent-green bg-accent-green/10' : 'text-text-secondary hover:text-accent-green'
                )}
              >
                <Icon className="w-5 h-5" />
                {item.label}
              </Link>
            )
          })}
        </div>
      )}
    </nav>
  )
}