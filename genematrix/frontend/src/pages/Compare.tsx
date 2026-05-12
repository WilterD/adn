import { useState } from 'react'
import { Card, CardHeader, CardBody, Button, Textarea, Badge } from '@/components/ui'
import { GitCompare, ArrowRight, Loader } from 'lucide-react'
import { useToast } from '@/context'
import { sequencesService } from '@/services'
import { useMutation } from '@tanstack/react-query'

export function Compare() {
  const { addToast } = useToast()
  const [seq1, setSeq1] = useState('')
  const [seq2, setSeq2] = useState('')
  const [result, setResult] = useState<any>(null)

  const compareMutation = useMutation({
    mutationFn: () => sequencesService.compare(seq1, seq2),
    onSuccess: (data) => {
      setResult(data.data)
      addToast('success', 'Comparison Complete', 'Spectral comparison finished successfully')
    },
    onError: () => {
      addToast('error', 'Comparison Failed', 'Could not compare sequences')
    },
  })

  const handleCompare = () => {
    if (!seq1 || !seq2) {
      addToast('error', 'Missing Data', 'Please provide both sequences')
      return
    }
    compareMutation.mutate()
  }

  const BASE_COLORS: Record<string, string> = {
    A: '#00D9A5',
    T: '#EF4444',
    G: '#F59E0B',
    C: '#3B82F6',
    N: '#5C6773',
  }

  const colorizeSequence = (seq: string) => {
    return seq.split('').map((base, i) => (
      <span key={i} style={{ color: BASE_COLORS[base.toUpperCase()] || BASE_COLORS.N, fontWeight: 600 }}>
        {base}
      </span>
    ))
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-heading font-semibold mb-2">Sequence Comparison</h1>
        <p className="text-text-secondary">Compare sequences using spectral analysis with Nieves Algorithm</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <Card>
          <CardHeader>
            <h2 className="text-xl font-heading font-semibold">Sequence 1</h2>
            <Badge variant="green">FASTA</Badge>
          </CardHeader>
          <CardBody>
            <Textarea
              rows={10}
              placeholder=">sequence1&#10;ATCGATCGATCG..."
              value={seq1}
              onChange={(e) => setSeq1(e.target.value)}
            />
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="text-xl font-heading font-semibold">Sequence 2</h2>
            <Badge variant="blue">FASTA</Badge>
          </CardHeader>
          <CardBody>
            <Textarea
              rows={10}
              placeholder=">sequence2&#10;GCTAGCTAGCT..."
              value={seq2}
              onChange={(e) => setSeq2(e.target.value)}
            />
          </CardBody>
        </Card>
      </div>

      <div className="flex justify-center mb-8">
        <Button
          onClick={handleCompare}
          disabled={compareMutation.isPending}
          size="lg"
        >
          {compareMutation.isPending ? (
            <Loader className="w-5 h-5 animate-spin" />
          ) : (
            <GitCompare className="w-5 h-5" />
          )}
          <span className="ml-2">Compare Sequences</span>
          <ArrowRight className="w-5 h-5 ml-2" />
        </Button>
      </div>

      {result && (
        <Card>
          <CardHeader>
            <h2 className="text-xl font-heading font-semibold">Comparison Results</h2>
            <Badge variant="green">Complete</Badge>
          </CardHeader>
          <CardBody>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-bg-tertiary rounded-xl p-6 text-center">
                <div className="text-3xl font-heading font-semibold text-accent-green mb-2">
                  {result.similarity?.toFixed(2) || '0.00'}%
                </div>
                <div className="text-sm text-text-secondary">Similarity Score</div>
              </div>
              <div className="bg-bg-tertiary rounded-xl p-6 text-center">
                <div className="text-3xl font-heading font-semibold text-accent-blue mb-2">
                  {result.distance?.toFixed(4) || '0.0000'}
                </div>
                <div className="text-sm text-text-secondary">Spectral Distance</div>
              </div>
              <div className="bg-bg-tertiary rounded-xl p-6 text-center">
                <div className="text-3xl font-heading font-semibold text-accent-purple mb-2">
                  {result.shared_kmers || 0}
                </div>
                <div className="text-sm text-text-secondary">Shared K-mers</div>
              </div>
            </div>

            {result.consensus && (
              <div className="mt-6">
                <h3 className="text-lg font-heading font-semibold mb-3">Consensus Sequence</h3>
                <div className="bg-bg-primary rounded-xl p-4 font-mono text-sm overflow-x-auto border border-border/50">
                  <pre className="leading-relaxed tracking-wide">
                    {colorizeSequence(result.consensus)}
                  </pre>
                </div>
              </div>
            )}
          </CardBody>
        </Card>
      )}
    </div>
  )
}