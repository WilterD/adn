import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { hypothesesService, analysesService } from '@/services'
import { Card, CardHeader, CardBody, Badge, Select } from '@/components/ui'
import { Lightbulb, ChevronRight, Clock, Loader } from 'lucide-react'
import { Link } from 'react-router-dom'

export function Hypotheses() {
  const [filterAnalysis, setFilterAnalysis] = useState('')

  const { data: hypotheses, isLoading } = useQuery({
    queryKey: ['hypotheses', filterAnalysis],
    queryFn: () => hypothesesService.list(filterAnalysis || undefined),
  })

  const { data: analyses } = useQuery({
    queryKey: ['analyses'],
    queryFn: () => analysesService.list({ page_size: 100 }),
  })

  const confidenceColors: Record<string, 'green' | 'amber' | 'red'> = {
    HIGH: 'green',
    MEDIUM: 'amber',
    LOW: 'red',
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-heading font-semibold mb-2">Generated Hypotheses</h1>
        <p className="text-text-secondary">AI-generated hypotheses from spectral analysis results</p>
      </div>

      <div className="flex flex-wrap gap-4 mb-6">
        <div className="w-64">
          <label className="block text-sm font-semibold text-text-secondary mb-2 uppercase tracking-wide text-[10px]">
            Filter by Analysis
          </label>
          <Select
            value={filterAnalysis}
            onChange={(e) => setFilterAnalysis(e.target.value)}
          >
            <option value="">All Analyses</option>
            {analyses?.data.items.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader className="w-8 h-8 animate-spin text-accent-green" />
        </div>
      ) : hypotheses?.data.length === 0 ? (
        <Card>
          <CardBody className="text-center py-12 text-text-muted">
            <Lightbulb className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No hypotheses generated yet.</p>
            <p className="text-sm mt-2">Run an analysis to generate hypotheses.</p>
          </CardBody>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {hypotheses?.data.map((hypothesis) => (
            <Link key={hypothesis.id} to={`/hypotheses/${hypothesis.id}`}>
              <Card className="h-full hover:shadow-glass-hover transition-all duration-300 cursor-pointer group">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <Badge variant={confidenceColors[hypothesis.confidence]}>
                      {hypothesis.confidence} Confidence
                    </Badge>
                    <ChevronRight className="w-5 h-5 text-text-muted group-hover:text-accent-green transition-colors" />
                  </div>
                </CardHeader>
                <CardBody>
                  <h3 className="text-lg font-heading font-semibold mb-2 group-hover:text-accent-green transition-colors">
                    {hypothesis.title}
                  </h3>
                  <p className="text-sm text-text-secondary mb-4 line-clamp-2">
                    {hypothesis.description}
                  </p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {hypothesis.gene_symbols.slice(0, 5).map((gene) => (
                      <Badge key={gene} variant="cyan" className="text-xs">
                        {gene}
                      </Badge>
                    ))}
                    {hypothesis.gene_symbols.length > 5 && (
                      <Badge variant="muted" className="text-xs">
                        +{hypothesis.gene_symbols.length - 5} more
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-text-muted">
                    <Clock className="w-4 h-4" />
                    {new Date(hypothesis.created_at).toLocaleString()}
                    {hypothesis.p_value && (
                      <span className="ml-2">p-value: {hypothesis.p_value.toFixed(4)}</span>
                    )}
                  </div>
                </CardBody>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}