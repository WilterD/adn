import { useState, useEffect, useCallback } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { analysesService } from '@/services'
import { Card, CardHeader, CardBody, Button, Input, Select, Badge, ProgressBar } from '@/components/ui'
import { Play, Plus, Trash2, CheckCircle, Loader } from 'lucide-react'
import { useToast } from '@/context'
import { Link } from 'react-router-dom'

export function Analysis() {
  const { addToast } = useToast()
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [runningAnalysisId, setRunningAnalysisId] = useState<string | null>(null)
  const [progress, setProgress] = useState<{ step: string; percent: number; message: string } | null>(null)

  const { data: analysesData, refetch: refetchAnalyses } = useQuery({
    queryKey: ['analyses'],
    queryFn: () => analysesService.list({ page_size: 50 }),
  })

  const createMutation = useMutation({
    mutationFn: analysesService.create,
    onSuccess: () => {
      addToast('success', 'Analysis Created', 'Your analysis has been created successfully')
      refetchAnalyses()
    },
    onError: () => {
      addToast('error', 'Creation Failed', 'Could not create analysis')
    },
  })

  const runMutation = useMutation({
    mutationFn: (id: string) => analysesService.run(id),
    onSuccess: () => {
      addToast('success', 'Analysis Started', 'Your analysis is now running')
    },
    onError: () => {
      addToast('error', 'Run Failed', 'Could not start analysis')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: analysesService.delete,
    onSuccess: () => {
      addToast('success', 'Deleted', 'Analysis has been removed')
      refetchAnalyses()
    },
  })

  const connectWebSocket = useCallback((analysisId: string) => {
    const token = localStorage.getItem('gm_token')
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    const ws = new WebSocket(`${protocol}//${window.location.host}/ws?token=${token}`)

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data)
      if (data.analysis_id === analysisId) {
        setProgress(data.progress)
      }
    }

    ws.onclose = () => {
      setTimeout(() => {
        if (runningAnalysisId === analysisId) {
          setRunningAnalysisId(null)
          setProgress(null)
        }
      }, 2000)
    }

    return ws
  }, [])

  useEffect(() => {
    if (runningAnalysisId) {
      const ws = connectWebSocket(runningAnalysisId)
      return () => ws.close()
    }
  }, [runningAnalysisId, connectWebSocket])

  const handleRunAnalysis = (id: string) => {
    setRunningAnalysisId(id)
    setProgress({ step: 'ingest', percent: 0, message: 'Starting...' })
    runMutation.mutate(id)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-heading font-semibold mb-2">Analysis</h1>
        <p className="text-text-secondary">Create and manage genomic analysis sessions</p>
      </div>

      <div className="flex justify-end mb-6">
        <Button onClick={() => setShowCreateModal(true)}>
          <Plus className="w-4 h-4 mr-2" />
          New Analysis
        </Button>
      </div>

      {runningAnalysisId && progress && (
        <Card className="mb-6">
          <CardHeader>
            <h2 className="text-xl font-heading font-semibold">Analysis Progress</h2>
            <Badge variant="blue">Running</Badge>
          </CardHeader>
          <CardBody>
            <ProgressBar value={progress.percent} showLabel className="mb-6" />
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {['ingest', 'align', 'variants', 'annotate', 'hypothesis'].map((step) => (
                <div
                  key={step}
                  className={`text-center p-3 rounded-lg ${
                    progress.step === step ? 'bg-accent-green/10' : 'bg-bg-tertiary'
                  }`}
                >
                  <div className={`text-lg font-heading font-semibold ${
                    progress.step === step ? 'text-accent-green' : 'text-text-muted'
                  }`}>
                    {progress.step === step ? `${progress.percent}%` : '0%'}
                  </div>
                  <div className="text-xs text-text-muted capitalize">{step}</div>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      )}

      <Card>
        <CardHeader>
          <h2 className="text-xl font-heading font-semibold">All Analyses</h2>
        </CardHeader>
        <CardBody className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gradient-to-r from-bg-tertiary to-surface text-xs uppercase tracking-wider font-bold text-text-secondary">
                <tr>
                  <th className="px-6 py-4 text-left">Name</th>
                  <th className="px-6 py-4 text-left">Type</th>
                  <th className="px-6 py-4 text-left">Reference</th>
                  <th className="px-6 py-4 text-left">Status</th>
                  <th className="px-6 py-4 text-left">Created</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {analysesData?.data.items.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-text-muted">
                      No analyses yet. Create your first analysis to get started.
                    </td>
                  </tr>
                ) : (
                  analysesData?.data.items.map((analysis) => (
                    <tr key={analysis.id} className="border-b border-border/30 hover:bg-accent-green/5 transition-colors">
                      <td className="px-6 py-4 font-medium">{analysis.name}</td>
                      <td className="px-6 py-4">
                        <Badge variant={
                          analysis.type === 'variant' ? 'green' :
                          analysis.type === 'spectral' ? 'blue' : 'purple'
                        }>
                          {analysis.type}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-text-secondary">{analysis.reference_genome}</td>
                      <td className="px-6 py-4">
                        <Badge variant={
                          analysis.status === 'completed' ? 'green' :
                          analysis.status === 'running' ? 'blue' :
                          analysis.status === 'failed' ? 'red' : 'amber'
                        }>
                          {analysis.status}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-text-muted">
                        {new Date(analysis.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {analysis.status === 'pending' && (
                            <button
                              onClick={() => handleRunAnalysis(analysis.id)}
                              className="p-2 rounded-lg hover:bg-accent-green/10 transition-colors"
                              title="Run Analysis"
                            >
                              <Play className="w-4 h-4 text-accent-green" />
                            </button>
                          )}
                          {analysis.status === 'completed' && (
                            <Link
                              to={`/variants?analysis=${analysis.id}`}
                              className="p-2 rounded-lg hover:bg-accent-green/10 transition-colors"
                              title="View Results"
                            >
                              <CheckCircle className="w-4 h-4 text-accent-green" />
                            </Link>
                          )}
                          <button
                            onClick={() => deleteMutation.mutate(analysis.id)}
                            className="p-2 rounded-lg hover:bg-accent-red/10 transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4 text-accent-red" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardBody>
      </Card>

      <CreateAnalysisModal
        open={showCreateModal}
        onOpenChange={setShowCreateModal}
        onCreate={(data) => createMutation.mutate(data)}
        isCreating={createMutation.isPending}
      />
    </div>
  )
}

function CreateAnalysisModal({
  open,
  onOpenChange,
  onCreate,
  isCreating,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreate: (data: { name: string; type: 'variant' | 'spectral' | 'complete'; reference_genome: string }) => void
  isCreating: boolean
}) {
  const [name, setName] = useState('')
  const [type, setType] = useState<'variant' | 'spectral' | 'complete'>('variant')
  const [reference, setReference] = useState('T2T-CHM13v2.0')

  const handleSubmit = () => {
    if (!name) return
    onCreate({ name, type, reference_genome: reference })
    setName('')
    onOpenChange(false)
  }

  return (
    <div className={`fixed inset-0 z-50 ${open ? 'block' : 'hidden'}`}>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => onOpenChange(false)} />
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-bg-secondary/95 backdrop-blur-xl border-2 border-border/50 rounded-3xl shadow-[0_25px_80px_rgba(0,0,0,0.6)]">
        <div className="p-6 border-b-2 border-border/50">
          <h3 className="text-xl font-heading font-semibold">New Analysis</h3>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-text-secondary mb-2 uppercase tracking-wide text-[10px]">
              Analysis Name
            </label>
            <Input
              placeholder="My Analysis"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-text-secondary mb-2 uppercase tracking-wide text-[10px]">
              Reference Genome
            </label>
            <Select value={reference} onChange={(e) => setReference(e.target.value)}>
              <option value="T2T-CHM13v2.0">T2T-CHM13v2.0 (Recommended)</option>
              <option value="GRCh38">GRCh38</option>
              <option value="GRCh37">GRCh37</option>
            </Select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-text-secondary mb-2 uppercase tracking-wide text-[10px]">
              Analysis Type
            </label>
            <div className="grid grid-cols-3 gap-3">
              {(['variant', 'spectral', 'complete'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setType(t)}
                  className={`p-4 rounded-lg border-2 transition-colors ${
                    type === t
                      ? t === 'variant' ? 'border-accent-green bg-accent-green/5' :
                        t === 'spectral' ? 'border-accent-blue bg-accent-blue/5' :
                        'border-accent-purple bg-accent-purple/5'
                      : 'border-border hover:border-text-muted'
                  }`}
                >
                  <div className="font-medium capitalize">{t}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="p-6 border-t-2 border-border/50 flex justify-end gap-3">
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!name || isCreating}>
            {isCreating ? <Loader className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            <span className="ml-2">Create</span>
          </Button>
        </div>
      </div>
    </div>
  )
}