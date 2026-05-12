import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { hypothesesService } from '@/services'
import { Card, CardHeader, CardBody, Badge, Button } from '@/components/ui'
import { Lightbulb, ArrowLeft, Clock, FlaskConical, Gene, FileText } from 'lucide-react'
import { useToast } from '@/context'

export function HypothesisDetail() {
  const { id } = useParams<{ id: string }>()
  const { addToast } = useToast()

  const { data: hypothesis, isLoading, error } = useQuery({
    queryKey: ['hypothesis', id],
    queryFn: () => hypothesesService.get(id!),
    enabled: !!id,
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin w-8 h-8 border-4 border-accent-green border-t-transparent rounded-full" />
      </div>
    )
  }

  if (error || !hypothesis?.data) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <Link to="/hypotheses" className="flex items-center gap-2 text-accent-blue hover:underline mb-6">
          <ArrowLeft className="w-4 h-4" /> Back to Hypotheses
        </Link>
        <Card>
          <CardBody className="text-center py-12">
            <p className="text-accent-red">Hypothesis not found</p>
          </CardBody>
        </Card>
      </div>
    )
  }

  const h = hypothesis.data
  const confidenceLevel = h.confidence >= 0.7 ? 'HIGH' : h.confidence >= 0.4 ? 'MEDIUM' : 'LOW'
  const confidenceColors: Record<string, 'green' | 'amber' | 'red'> = {
    HIGH: 'green',
    MEDIUM: 'amber',
    LOW: 'red',
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link to="/hypotheses" className="flex items-center gap-2 text-accent-blue hover:underline mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Hypotheses
      </Link>

      <div className="mb-8">
        <div className="flex items-start justify-between mb-4">
          <Badge variant={confidenceColors[confidenceLevel]} className="text-sm">
            {confidenceLevel} Confidence ({Math.round(h.confidence * 100)}%)
          </Badge>
          <Badge variant="cyan" className="text-sm capitalize">{h.type}</Badge>
        </div>
        <h1 className="text-3xl font-heading font-semibold mb-2">{h.title}</h1>
        <p className="text-text-secondary text-lg">{h.description}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <h2 className="text-xl font-heading font-semibold flex items-center gap-2">
                <FileText className="w-5 h-5" /> Evidence
              </h2>
            </CardHeader>
            <CardBody>
              {h.evidence && h.evidence.length > 0 ? (
                <div className="space-y-4">
                  {h.evidence.map((e, i) => (
                    <div key={i} className="p-4 bg-bg-tertiary rounded-xl border border-border/50">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="blue" className="text-xs capitalize">{e.type}</Badge>
                      </div>
                      {e.description && <p className="text-sm text-text-secondary">{e.description}</p>}
                      {e.citation && <p className="text-sm text-text-muted italic">Citation: {e.citation}</p>}
                      {e.pathway && <p className="text-sm text-text-muted">Pathway: {e.pathway}</p>}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-text-muted text-center py-4">No evidence available</p>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="text-xl font-heading font-semibold flex items-center gap-2">
                <Gene className="w-5 h-5" /> Associated Variants
              </h2>
            </CardHeader>
            <CardBody>
              {h.variants && h.variants.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {h.variants.map((v, i) => (
                    <Badge key={i} variant="purple" className="text-sm font-mono">
                      {v}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-text-muted text-center py-4">No variants associated</p>
              )}
            </CardBody>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <h2 className="text-xl font-heading font-semibold flex items-center gap-2">
                <Clock className="w-5 h-5" /> Metadata
              </h2>
            </CardHeader>
            <CardBody className="space-y-3">
              <div>
                <div className="text-xs text-text-muted uppercase tracking-wide">Created</div>
                <div className="text-sm">{new Date(h.created_at).toLocaleString()}</div>
              </div>
              {h.analysis_id && (
                <div>
                  <div className="text-xs text-text-muted uppercase tracking-wide">Analysis ID</div>
                  <Link to={`/analysis/${h.analysis_id}`} className="text-sm text-accent-blue hover:underline">
                    {h.analysis_id}
                  </Link>
                </div>
              )}
              {h.p_value && (
                <div>
                  <div className="text-xs text-text-muted uppercase tracking-wide">P-value</div>
                  <div className="text-sm font-mono">{h.p_value.toFixed(6)}</div>
                </div>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="text-xl font-heading font-semibold flex items-center gap-2">
                <FlaskConical className="w-5 h-5" /> Actions
              </h2>
            </CardHeader>
            <CardBody className="space-y-3">
              <Button className="w-full" onClick={() => addToast('info', 'Feature', 'Generate report coming soon')}>
                Generate Report
              </Button>
              <Button variant="secondary" className="w-full" onClick={() => addToast('info', 'Feature', 'Export coming soon')}>
                Export Data
              </Button>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  )
}