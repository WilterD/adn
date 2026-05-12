export interface User {
  id: string
  email: string
  name: string
  institution?: string
  created_at: string
}

export interface AuthResponse {
  access_token: string
  token_type: string
  user: User
}

export interface Sequence {
  id: string
  name: string
  format: 'fasta' | 'genbank' | 'fastq'
  length: number
  gc_content?: number
  created_at: string
  sequence_data?: string
}

export interface Analysis {
  id: string
  name: string
  type: 'variant' | 'spectral' | 'complete'
  status: 'pending' | 'running' | 'completed' | 'failed'
  reference_genome: string
  created_at: string
  completed_at?: string
  results?: AnalysisResults
}

export interface AnalysisResults {
  variants_detected: number
  hypotheses_generated: number
  sequences_analysed: number
  execution_time?: number
}

export interface Variant {
  id: string
  analysis_id: string
  chromosome: string
  position: number
  ref: string
  alt: string
  variant_type: 'SNV' | 'INDEL' | 'CNV' | 'SV'
  impact: 'HIGH' | 'MODERATE' | 'LOW' | 'MODIFIER'
  gene?: Gene
  annotations?: VariantAnnotations
}

export interface VariantAnnotations {
  clinvar?: { significance: string; conditions: string[] }
  cadd?: { score: number }
  sift?: { prediction: string; score: number }
  polyphen?: { prediction: string; score: number }
}

export interface Gene {
  id: string
  symbol: string
  name: string
  chromosome: string
  start: number
  end: number
  strand: '+' | '-'
  description?: string
  gene_type?: string
}

export interface Hypothesis {
  id: string
  analysis_id: string
  title: string
  description: string
  gene_symbols: string[]
  p_value?: number
  confidence: 'HIGH' | 'MEDIUM' | 'LOW'
  created_at: string
}

export interface PathwayEnrichment {
  pathway_id: string
  name: string
  genes: string[]
  p_value: number
  adjusted_p_value: number
  source: string
}

export interface DashboardStats {
  total_analyses: number
  active_sessions: number
  variants_detected: number
  hypotheses_generated: number
}

export interface AnalysisProgress {
  step: 'ingest' | 'align' | 'variants' | 'annotate' | 'hypothesis'
  percent: number
  message: string
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  page_size: number
  total_pages: number
}