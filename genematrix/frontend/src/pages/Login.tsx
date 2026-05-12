import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/context'
import { Card, CardBody, Button, Input } from '@/components/ui'
import { LogIn, Loader } from 'lucide-react'

export function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      await login(email, password)
      navigate('/')
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Invalid credentials')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-bg-primary flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <svg className="w-16 h-16 text-accent-green mx-auto mb-4" viewBox="0 0 32 32" fill="none">
            <path d="M16 2L4 8v16l12 6 12-6V8L16 2z" stroke="currentColor" strokeWidth="2" />
            <path d="M16 2v28M4 8l12 6 12-6" stroke="currentColor" strokeWidth="2" />
            <circle cx="16" cy="16" r="4" fill="currentColor" />
          </svg>
          <h1 className="text-3xl font-heading font-semibold mb-2">GeneMatrix</h1>
          <p className="text-text-secondary">Advanced Genomic Analysis Platform</p>
        </div>

        <Card>
          <CardBody className="p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-text-secondary mb-2 uppercase tracking-wide text-[10px]">
                  Email
                </label>
                <Input
                  type="email"
                  placeholder="researcher@institution.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-text-secondary mb-2 uppercase tracking-wide text-[10px]">
                  Password
                </label>
                <Input
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              {error && (
                <div className="p-3 bg-accent-red/10 border border-accent-red/30 rounded-xl text-accent-red text-sm">
                  {error}
                </div>
              )}

              <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
                {isLoading ? (
                  <Loader className="w-5 h-5 animate-spin" />
                ) : (
                  <LogIn className="w-5 h-5" />
                )}
                <span className="ml-2">Sign In</span>
              </Button>
            </form>

            <div className="mt-6 text-center text-sm text-text-muted">
              <p>
                New to GeneMatrix?{' '}
                <a href="/register" className="text-accent-green hover:underline">
                  Request access
                </a>
              </p>
            </div>
          </CardBody>
        </Card>

        <div className="mt-6 text-center text-xs text-text-muted">
          <p>T2T-CHM13v2.0 Reference Genome</p>
          <p className="mt-1">Powered by Spectral Sequence Analysis</p>
        </div>
      </div>
    </div>
  )
}