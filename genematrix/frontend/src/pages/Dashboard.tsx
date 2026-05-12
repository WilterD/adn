import { useQuery } from '@tanstack/react-query'
import { analysesService, hypothesesService } from '@/services'
import { Card, CardHeader, CardBody, Badge } from '@/components/ui'
import { FlaskConical, Zap, Dna, Lightbulb, Plus, Upload, Database } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useState } from 'react'
import { Modal, ModalFooter, Button, Input, Select } from '@/components/ui'
import { useToast } from '@/context'

export function Dashboard() {
  const { addToast } = useToast()
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [showNCBIModal, setShowNCBIModal] = useState(false)

  const { data: analyses, isLoading: analysesLoading } = useQuery({
    queryKey: ['analyses'],
    queryFn: () => analysesService.list({ page_size: 5 }),
  })

  const { data: hypotheses } = useQuery({
    queryKey: ['hypotheses'],
    queryFn: () => hypothesesService.list(),
  })

  const stats = {
    totalAnalyses: analyses?.data.total || 0,
    activeSessions: analyses?.data.items.filter((a) => a.status === 'running').length || 0,
    totalVariants: 0,
    totalHypotheses: hypotheses?.data?.length || 0,
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-heading font-semibold mb-2">Genomic Analysis Dashboard</h1>
        <p className="text-text-secondary">T2T-CHM13v2.0 Reference Genome | Advanced Spectral Analysis</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          icon={<FlaskConical className="w-6 h-6 text-accent-green" />}
          label="Total Analyses"
          value={stats.totalAnalyses}
          badge={<Badge variant="green">+12%</Badge>}
        />
        <StatCard
          icon={<Zap className="w-6 h-6 text-accent-blue" />}
          label="Active Sessions"
          value={stats.activeSessions}
          badge={<Badge variant="amber">Active</Badge>}
        />
        <StatCard
          icon={<Dna className="w-6 h-6 text-accent-purple" />}
          label="Variants Detected"
          value={stats.totalVariants}
          badge={<Badge variant="red">High</Badge>}
        />
        <StatCard
          icon={<Lightbulb className="w-6 h-6 text-accent-cyan" />}
          label="Hypotheses Generated"
          value={stats.totalHypotheses}
          badge={<Badge variant="cyan">New</Badge>}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <h2 className="text-xl font-heading font-semibold">Reference Genome</h2>
              <div className="flex items-center space-x-2">
                <Badge variant="green">T2T-CHM13v2.0</Badge>
                <Badge variant="blue">GRCh38</Badge>
              </div>
            </CardHeader>
            <CardBody>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <StatBox label="Genome Size" value="3.1 GB" />
                <StatBox label="Protein Coding" value="58,506" />
                <StatBox label="Chromosomes" value="24" />
                <StatBox label="Coverage" value="30x" />
              </div>
              <div className="mb-6">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-text-secondary">Data Integrity</span>
                  <span className="text-accent-green font-mono">100%</span>
                </div>
                <div className="h-3 bg-bg-tertiary rounded-full overflow-hidden">
                  <div className="h-full w-full bg-gradient-to-r from-accent-green via-accent-cyan to-accent-blue rounded-full" />
                </div>
              </div>
              <div className="flex space-x-3">
                <Link to="/analysis" className="flex-1">
                  <Button className="w-full">
                    <Plus className="w-4 h-4 mr-2" />
                    New Analysis
                  </Button>
                </Link>
                <Link to="/compare" className="flex-1">
                  <Button variant="secondary" className="w-full">
                    <Database className="w-4 h-4 mr-2" />
                    Compare Sequences
                  </Button>
                </Link>
              </div>
            </CardBody>
          </Card>
        </div>

        <div>
          <Card>
            <CardHeader>
              <h2 className="text-xl font-heading font-semibold">Quick Actions</h2>
            </CardHeader>
            <CardBody className="space-y-3">
              <QuickAction
                icon={<Upload className="w-5 h-5 text-accent-green" />}
                title="Upload Sequence"
                description="FASTA, GenBank, FASTQ"
                onClick={() => setShowUploadModal(true)}
              />
              <QuickAction
                icon={<Database className="w-5 h-5 text-accent-blue" />}
                title="Import from NCBI"
                description="GenBank, RefSeq, dbSNP"
                onClick={() => setShowNCBIModal(true)}
              />
              <Link to="/variants" className="block">
                <QuickAction
                  icon={<Dna className="w-5 h-5 text-accent-purple" />}
                  title="Browse Variants"
                  description="SNVs, Indels, CNVs"
                />
              </Link>
            </CardBody>
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <Card>
          <CardHeader>
            <h2 className="text-xl font-heading font-semibold">Recent Analyses</h2>
            <Link to="/analysis" className="text-sm text-accent-blue hover:underline">
              View All
            </Link>
          </CardHeader>
          <CardBody>
            {analysesLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-16 bg-bg-tertiary rounded-xl animate-pulse" />
                ))}
              </div>
            ) : analyses?.data.items.length === 0 ? (
              <EmptyState
                icon={<FlaskConical className="w-12 h-12" />}
                message="No analyses yet. Start your first analysis."
              />
            ) : (
              <div className="space-y-3">
                {analyses?.data.items.map((analysis) => (
                  <Link
                    key={analysis.id}
                    to={`/analysis/${analysis.id}`}
                    className="flex items-center justify-between p-4 bg-bg-tertiary rounded-xl hover:bg-surface transition-all duration-300 group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-accent-green/10">
                        <FlaskConical className="w-5 h-5 text-accent-green" />
                      </div>
                      <div>
                        <div className="font-medium">{analysis.name}</div>
                        <div className="text-xs text-text-muted">{analysis.type} | {analysis.reference_genome}</div>
                      </div>
                    </div>
                    <Badge
                      variant={
                        analysis.status === 'completed'
                          ? 'green'
                          : analysis.status === 'running'
                          ? 'blue'
                          : 'amber'
                      }
                    >
                      {analysis.status}
                    </Badge>
                  </Link>
                ))}
              </div>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="text-xl font-heading font-semibold">Generated Hypotheses</h2>
            <Link to="/hypotheses" className="text-sm text-accent-blue hover:underline">
              View All
            </Link>
          </CardHeader>
          <CardBody>
            {!hypotheses?.data || hypotheses.data.length === 0 ? (
              <EmptyState
                icon={<Lightbulb className="w-12 h-12" />}
                message="No hypotheses generated yet."
              />
            ) : (
              <div className="space-y-3">
                {hypotheses.data.slice(0, 5).map((hypothesis) => (
                  <Link
                    key={hypothesis.id}
                    to={`/hypotheses/${hypothesis.id}`}
                    className="block p-4 bg-bg-tertiary rounded-xl hover:bg-surface transition-all duration-300"
                  >
                    <div className="font-medium mb-1">{hypothesis.title}</div>
                    <div className="text-xs text-text-muted flex items-center gap-2">
                      <Badge variant="cyan" className="text-xs">
                        {hypothesis.confidence}
                      </Badge>
                      {hypothesis.gene_symbols.slice(0, 3).join(', ')}
                      {hypothesis.gene_symbols.length > 3 && ` +${hypothesis.gene_symbols.length - 3}`}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <h2 className="text-xl font-heading font-semibold">Spectral Analysis Engine</h2>
          <Badge variant="green">Nieves Algorithm</Badge>
        </CardHeader>
        <CardBody>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-bg-tertiary rounded-xl p-4 border border-border/50">
              <div className="text-sm text-text-secondary mb-2">Triad {'{K37, K41, K43}'}</div>
              <div className="font-mono text-accent-cyan">λmax = 36, 40, 42</div>
            </div>
            <div className="bg-bg-tertiary rounded-xl p-4 border border-border/50">
              <div className="text-sm text-text-secondary mb-2">Convergence Tolerance</div>
              <div className="font-mono text-accent-cyan">ε = 1e-9</div>
            </div>
            <div className="bg-bg-tertiary rounded-xl p-4 border border-border/50">
              <div className="text-sm text-text-secondary mb-2">Matrix Dimension</div>
              <div className="font-mono text-accent-cyan">d = 256</div>
            </div>
          </div>
          <div className="bg-bg-primary rounded-xl p-4 font-mono text-sm border border-border/50">
            <div className="text-text-muted mb-2">Convergence Condition:</div>
            <div className="text-accent-green">|Tr(A<sub>sym</sub><sup>2</sup>) - Tr(A<sub>asym</sub><sup>2</sup>)| → 0</div>
          </div>
        </CardBody>
      </Card>

      <UploadModal open={showUploadModal} onOpenChange={setShowUploadModal} addToast={addToast} />
      <NCBIImportModal open={showNCBIModal} onOpenChange={setShowNCBIModal} addToast={addToast} />
    </div>
  )
}

function StatCard({
  icon,
  label,
  value,
  badge,
}: {
  icon: React.ReactNode
  label: string
  value: number
  badge: React.ReactNode
}) {
  return (
    <Card variant="stat">
      <CardBody>
        <div className="flex items-center justify-between mb-4">
          <div className="p-3 rounded-xl bg-accent-green/10">{icon}</div>
          {badge}
        </div>
        <div className="text-2xl font-heading font-semibold mb-1">{value.toLocaleString()}</div>
        <div className="text-sm text-text-secondary">{label}</div>
      </CardBody>
    </Card>
  )
}

function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-center p-4 bg-bg-tertiary rounded-xl">
      <div className="text-lg font-heading font-semibold text-accent-green">{value}</div>
      <div className="text-xs text-text-muted">{label}</div>
    </div>
  )
}

function QuickAction({
  icon,
  title,
  description,
  onClick,
}: {
  icon: React.ReactNode
  title: string
  description: string
  onClick?: () => void
}) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center p-4 bg-bg-tertiary rounded-xl hover:bg-surface transition-all duration-300 text-left group"
    >
      <div className="p-3 rounded-xl bg-accent-green/10 mr-4 group-hover:shadow-[0_0_20px_rgba(0,217,165,0.3)] transition-all">
        {icon}
      </div>
      <div>
        <div className="font-medium">{title}</div>
        <div className="text-xs text-text-muted">{description}</div>
      </div>
    </button>
  )
}

function EmptyState({ icon, message }: { icon: React.ReactNode; message: string }) {
  return (
    <div className="text-center py-8 text-text-muted">
      <div className="flex justify-center mb-3 opacity-50">{icon}</div>
      <p>{message}</p>
    </div>
  )
}

function UploadModal({
  open,
  onOpenChange,
  addToast,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  addToast: (type: 'success' | 'error' | 'warning' | 'info', title: string, message?: string) => void
}) {
  const [format, setFormat] = useState('fasta')
  const [name, setName] = useState('')
  const [sequence, setSequence] = useState('')

  const handleSubmit = async () => {
    if (!name && !sequence) {
      addToast('error', 'No Data', 'Please provide a name or sequence')
      return
    }
    addToast('info', 'Uploading', 'Processing sequence...')
    onOpenChange(false)
  }

  return (
    <Modal open={open} onOpenChange={onOpenChange} title="Upload Sequence">
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-text-secondary mb-2 uppercase tracking-wide text-[10px]">
            Format
          </label>
          <Select value={format} onChange={(e) => setFormat(e.target.value)}>
            <option value="fasta">FASTA</option>
            <option value="genbank">GenBank</option>
            <option value="fastq">FASTQ</option>
          </Select>
        </div>
        <div>
          <label className="block text-sm font-semibold text-text-secondary mb-2 uppercase tracking-wide text-[10px]">
            Name
          </label>
          <Input
            placeholder="My Sequence"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-text-secondary mb-2 uppercase tracking-wide text-[10px]">
            Or paste sequence directly
          </label>
          <textarea
            rows={4}
            placeholder=">sequence_name&#10;ATCGATCGATCG..."
            className="w-full border-2 border-border rounded-xl px-5 py-3 text-sm resize-none font-mono bg-bg-tertiary text-text-primary placeholder-text-muted focus:outline-none focus:border-accent-green focus:ring-4 focus:ring-accent-green/20 transition-all duration-300"
            value={sequence}
            onChange={(e) => setSequence(e.target.value)}
          />
        </div>
      </div>
      <ModalFooter>
        <Button variant="secondary" onClick={() => onOpenChange(false)}>
          Cancel
        </Button>
        <Button onClick={handleSubmit}>Upload</Button>
      </ModalFooter>
    </Modal>
  )
}

function NCBIImportModal({
  open,
  onOpenChange,
  addToast,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  addToast: (type: 'success' | 'error' | 'warning' | 'info', title: string, message?: string) => void
}) {
  const [database, setDatabase] = useState('genbank')
  const [accession, setAccession] = useState('')

  const handleSubmit = async () => {
    if (!accession) {
      addToast('error', 'Missing Data', 'Please enter an accession ID')
      return
    }
    addToast('info', 'Importing', `Fetching from ${database}...`)
    onOpenChange(false)
  }

  return (
    <Modal open={open} onOpenChange={onOpenChange} title="Import from NCBI">
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-text-secondary mb-2 uppercase tracking-wide text-[10px]">
            Database
          </label>
          <Select value={database} onChange={(e) => setDatabase(e.target.value)}>
            <option value="genbank">GenBank</option>
            <option value="refseq">RefSeq</option>
            <option value="dbsnp">dbSNP</option>
            <option value="clinvar">ClinVar</option>
            <option value="omim">OMIM</option>
          </Select>
        </div>
        <div>
          <label className="block text-sm font-semibold text-text-secondary mb-2 uppercase tracking-wide text-[10px]">
            Accession / ID
          </label>
          <Input
            placeholder="e.g., NC_000001.11, rs123456"
            value={accession}
            onChange={(e) => setAccession(e.target.value)}
          />
        </div>
      </div>
      <ModalFooter>
        <Button variant="secondary" onClick={() => onOpenChange(false)}>
          Cancel
        </Button>
        <Button onClick={handleSubmit}>Import</Button>
      </ModalFooter>
    </Modal>
  )
}