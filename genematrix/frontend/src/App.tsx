import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider, ToastProvider, ToastContainer, useAuth } from '@/context'
import { AppShell } from '@/components/layout'
import { Dashboard, Analysis, Compare, Variants, Genes, Hypotheses, HypothesisDetail, Login, Profile, Settings } from '@/pages'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      retry: 1,
    },
  },
})

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="min-h-screen bg-bg-primary flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-accent-green border-t-transparent rounded-full" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}

function AppRoutes() {
  const { isAuthenticated } = useAuth()

  return (
    <Routes>
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/" replace /> : <Login />}
      />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AppShell>
              <Dashboard />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/analysis"
        element={
          <ProtectedRoute>
            <AppShell>
              <Analysis />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/analysis/:id"
        element={
          <ProtectedRoute>
            <AppShell>
              <Analysis />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/compare"
        element={
          <ProtectedRoute>
            <AppShell>
              <Compare />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/variants"
        element={
          <ProtectedRoute>
            <AppShell>
              <Variants />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/genes"
        element={
          <ProtectedRoute>
            <AppShell>
              <Genes />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/hypotheses"
        element={
          <ProtectedRoute>
            <AppShell>
              <Hypotheses />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/hypotheses/:id"
        element={
          <ProtectedRoute>
            <AppShell>
              <HypothesisDetail />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <AppShell>
              <Profile />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <AppShell>
              <Settings />
            </AppShell>
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export function App() {
  return (
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <ToastProvider>
            <AppRoutes />
            <ToastContainer />
          </ToastProvider>
        </AuthProvider>
      </QueryClientProvider>
    </BrowserRouter>
  )
}