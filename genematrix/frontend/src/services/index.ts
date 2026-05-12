import apiClient from './api'
import type {
  Sequence,
  Analysis,
  Variant,
  Gene,
  Hypothesis,
  PathwayEnrichment,
  DashboardStats,
  PaginatedResponse,
} from '@/types'

export const authService = {
  register: (data: { email: string; password: string; name: string }) =>
    apiClient.post('/register', data),

  login: async (email: string, password: string) => {
    const response = await apiClient.post('/login', { email, password })
    localStorage.setItem('gm_token', response.data.access_token)
    localStorage.setItem('gm_user', JSON.stringify(response.data.user))
    return response.data
  },

  logout: () => {
    localStorage.removeItem('gm_token')
    localStorage.removeItem('gm_user')
  },

  getCurrentUser: () => {
    const user = localStorage.getItem('gm_user')
    return user ? JSON.parse(user) : null
  },

  getToken: () => localStorage.getItem('gm_token'),
}

export const sequencesService = {
  upload: (formData: FormData) =>
    apiClient.post<Sequence>('/sequences/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  list: (params?: { page?: number; page_size?: number; format?: string }) =>
    apiClient.get<PaginatedResponse<Sequence>>('/sequences', { params }),

  get: (id: string) => apiClient.get<Sequence>(`/sequences/${id}`),

  delete: (id: string) => apiClient.delete(`/sequences/${id}`),

  compare: (seq1: string, seq2: string, params?: object) =>
    apiClient.post('/sequences/compare', { sequence1: seq1, sequence2: seq2, params }),

  importVCF: (formData: FormData) =>
    apiClient.post('/sequences/vcf-import', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
}

export const analysesService = {
  create: (data: {
    name: string
    type: 'variant' | 'spectral' | 'complete'
    reference_genome?: string
    reference?: string
    sequences?: string[]
    parameters?: object
  }) => apiClient.post<Analysis>('/analyses', { name: data.name, type: data.type, reference: data.reference_genome || data.reference || 'T2T-CHM13v2.0' }),

  list: (params?: { page?: number; page_size?: number; status?: string }) =>
    apiClient.get<{analyses: any[], total: number}>('/analyses', { params }).then(res => ({
      data: {
        items: res.data.analyses.map((a: any) => ({ ...a, reference_genome: a.reference })),
        total: res.data.total,
        page: params?.page || 1,
        page_size: params?.page_size || 50,
        total_pages: Math.ceil(res.data.total / (params?.page_size || 50))
      }
    })),

  get: (id: string) => apiClient.get<any>(`/analyses/${id}`).then(res => ({
    data: { ...res.data, reference_genome: res.data.reference }
  })),

  update: (id: string, data: Partial<Analysis>) =>
    apiClient.put<Analysis>(`/analyses/${id}`, data),

  delete: (id: string) => apiClient.delete(`/analyses/${id}`),

  run: (id: string) => apiClient.post<any>(`/analyses/${id}/run`),

  getStatus: (id: string) => apiClient.get<any>(`/analyses/${id}/status`),
}

export const variantsService = {
  list: (analysisId: string, params?: { page?: number; page_size?: number; impact?: string }) =>
    apiClient.get<{variants: any[], total: number, page: number, page_size: number}>(`/variants/${analysisId}`, { params }).then(res => ({
      data: {
        items: res.data.variants || [],
        total: res.data.total || 0,
        page: res.data.page || 1,
        page_size: res.data.page_size || 50,
        total_pages: Math.ceil((res.data.total || 0) / (params?.page_size || 50))
      }
    })),

  get: (id: string) => apiClient.get<Variant>(`/variants/detail/${id}`),

  getAnnotations: (id: string) =>
    apiClient.get<Variant['annotations']>(`/variants/${id}/annotations`),

  batchQuery: (ids: string[]) =>
    apiClient.post<Variant[]>('/variants/batch-query', { ids }),
}

export const genesService = {
  get: (symbol: string) => apiClient.get<Gene>(`/genes/${symbol}`),

  getVariants: (symbol: string) =>
    apiClient.get<Variant[]>(`/genes/${symbol}/variants`),

  getPathways: (symbol: string) =>
    apiClient.get<PathwayEnrichment[]>(`/genes/${symbol}/pathways`),

  search: (query: string) =>
    apiClient.get<{ results: Gene[] }>(`/genes/search?q=${encodeURIComponent(query)}`),
}

export const enrichmentService = {
  pathways: (geneList: string[], database?: string, pValue?: number) =>
    apiClient.post<PathwayEnrichment[]>('/enrichment/pathways', {
      gene_list: geneList,
      database: database || 'KEGG',
      p_value_threshold: pValue || 0.05,
    }),

  go: (geneList: string[], ontology?: string) =>
    apiClient.post('/enrichment/go', { gene_list: geneList, ontology }),

  phenotypes: (geneList: string[]) =>
    apiClient.post('/enrichment/phenotypes', { gene_list: geneList }),
}

export const hypothesesService = {
  list: (analysisId?: string) =>
    apiClient.get<{hypotheses: any[], total: number}>(`/hypotheses${analysisId ? `?analysis_id=${analysisId}` : ''}`).then(res => ({
      data: res.data.hypotheses.map((h: any) => ({
        ...h,
        gene_symbols: h.variants || [],
        confidence: h.confidence >= 0.7 ? 'HIGH' : h.confidence >= 0.4 ? 'MEDIUM' : 'LOW'
      }))
    })),

  get: (id: string) => apiClient.get<Hypothesis>(`/hypotheses/${id}`),

  getEvidence: (id: string) => apiClient.get(`/hypotheses/${id}/evidence`),

  generate: (analysisId: string) =>
    apiClient.post<Hypothesis>('/hypotheses/generate', { analysis_id: analysisId }),
}

export const externalService = {
  genbank: (accession: string, region?: string) =>
    apiClient.get(`/external/genbank/${accession}${region ? `?region=${region}` : ''}`),

  ensembl: (region: string) => apiClient.get(`/external/ensembl/${region}`),

  clinvar: (variant: string) => apiClient.get(`/external/clinvar/${variant}`),

  omim: (disease: string) => apiClient.get(`/external/omim/${disease}`),
}

export const dashboardService = {
  getStats: () => apiClient.get<DashboardStats>('/dashboard/stats'),
}