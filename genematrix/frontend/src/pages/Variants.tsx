import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { variantsService } from '@/services'
import { Card, CardHeader, CardBody, Badge, Input, Select, Button } from '@/components/ui'
import { Download, RefreshCw, Search } from 'lucide-react'
import { useRef } from 'react'
import { useToast } from '@/context'

export function Variants() {
  const { addToast } = useToast()
  const [analysisId, setAnalysisId] = useState('')
  const [impactFilter, setImpactFilter] = useState('')
  const parentRef = useRef<HTMLDivElement>(null)

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['variants', analysisId, impactFilter],
    queryFn: () => variantsService.list(analysisId, { impact: impactFilter || undefined }),
    enabled: !!analysisId,
  })

  const handleExport = () => {
    if (!data?.data.items) return
    const csv = [
      ['Chromosome', 'Position', 'Ref', 'Alt', 'Type', 'Impact'].join(','),
      ...data.data.items.map((v) =>
        [v.chromosome, v.position, v.ref, v.alt, v.variant_type, v.impact].join(',')
      ),
    ].join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `variants_${analysisId}.csv`
    a.click()
    URL.revokeObjectURL(url)
    addToast('success', 'Exported', 'Variants exported to CSV')
  }

  const impactColors: Record<string, 'red' | 'amber' | 'blue' | 'cyan'> = {
    HIGH: 'red',
    MODERATE: 'amber',
    LOW: 'blue',
    MODIFIER: 'cyan',
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-heading font-semibold mb-2">Variant Browser</h1>
        <p className="text-text-secondary">Browse and analyze detected variants from your analyses</p>
      </div>

      <Card className="mb-6">
        <CardBody className="flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-semibold text-text-secondary mb-2 uppercase tracking-wide text-[10px]">
              Analysis ID
            </label>
            <Input
              placeholder="Enter analysis ID"
              value={analysisId}
              onChange={(e) => setAnalysisId(e.target.value)}
            />
          </div>
          <div className="w-48">
            <label className="block text-sm font-semibold text-text-secondary mb-2 uppercase tracking-wide text-[10px]">
              Impact Filter
            </label>
            <Select value={impactFilter} onChange={(e) => setImpactFilter(e.target.value)}>
              <option value="">All Impacts</option>
              <option value="HIGH">High</option>
              <option value="MODERATE">Moderate</option>
              <option value="LOW">Low</option>
              <option value="MODIFIER">Modifier</option>
            </Select>
          </div>
          <Button variant="secondary" onClick={() => refetch()}>
            <RefreshCw className="w-4 h-4" />
          </Button>
          <Button onClick={handleExport} disabled={!data?.data.items.length}>
            <Download className="w-4 h-4" />
            <span className="ml-2">Export</span>
          </Button>
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-xl font-heading font-semibold">
            {data?.data.total || 0} Variants
          </h2>
        </CardHeader>
        <CardBody className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gradient-to-r from-bg-tertiary to-surface text-xs uppercase tracking-wider font-bold text-text-secondary sticky top-0">
                <tr>
                  <th className="px-6 py-4 text-left">Chromosome</th>
                  <th className="px-6 py-4 text-left">Position</th>
                  <th className="px-6 py-4 text-left">Ref</th>
                  <th className="px-6 py-4 text-left">Alt</th>
                  <th className="px-6 py-4 text-left">Type</th>
                  <th className="px-6 py-4 text-left">Impact</th>
                  <th className="px-6 py-4 text-left">Gene</th>
                </tr>
              </thead>
            </table>
          </div>

          <div
            ref={parentRef}
            className="max-h-[600px] overflow-y-auto scrollbar-thin"
            style={{ contain: 'strict' }}
          >
            <table className="w-full text-sm">
              <tbody>
                {!analysisId ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-text-muted">
                      <Search className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>Enter an analysis ID to browse variants</p>
                    </td>
                  </tr>
                ) : isLoading ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-text-muted">
                      <RefreshCw className="w-8 h-8 mx-auto mb-3 animate-spin" />
                      <p>Loading variants...</p>
                    </td>
                  </tr>
                ) : data?.data.items.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-text-muted">
                      No variants found for this analysis
                    </td>
                  </tr>
                ) : (
                  data?.data.items.map((variant) => (
                    <tr
                      key={variant.id}
                      className="border-b border-border/30 hover:bg-accent-green/5 transition-colors cursor-pointer"
                    >
                      <td className="px-6 py-3 font-mono">{variant.chromosome}</td>
                      <td className="px-6 py-3 font-mono">{variant.position.toLocaleString()}</td>
                      <td className="px-6 py-3 font-mono text-accent-green">{variant.ref}</td>
                      <td className="px-6 py-3 font-mono text-accent-red">{variant.alt}</td>
                      <td className="px-6 py-3">
                        <Badge variant="cyan">{variant.variant_type}</Badge>
                      </td>
                      <td className="px-6 py-3">
                        <Badge variant={impactColors[variant.impact]}>
                          {variant.impact}
                        </Badge>
                      </td>
                      <td className="px-6 py-3">{variant.gene?.symbol || '-'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardBody>
      </Card>
    </div>
  )
}