const API_BASE = 'http://localhost:8000/api/v1';

class GeneMatrixAPI {
    constructor(baseUrl = API_BASE) {
        this.baseUrl = baseUrl;
        this.token = localStorage.getItem('gm_token');
    }

    async request(endpoint, options = {}) {
        const url = `${this.baseUrl}${endpoint}`;
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers,
        };

        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

        try {
            const response = await fetch(url, {
                ...options,
                headers,
            });

            if (response.status === 401) {
                this.handleUnauthorized();
                throw new Error('Unauthorized');
            }

            if (!response.ok) {
                const error = await response.json().catch(() => ({ detail: 'Request failed' }));
                throw new Error(error.detail || `HTTP ${response.status}`);
            }

            return response.json();
        } catch (error) {
            console.error(`API Error [${endpoint}]:`, error);
            throw error;
        }
    }

    handleUnauthorized() {
        localStorage.removeItem('gm_token');
        localStorage.removeItem('gm_user');
        window.location.href = 'login.html';
    }

    setToken(token) {
        this.token = token;
        localStorage.setItem('gm_token', token);
    }

    getUser() {
        return JSON.parse(localStorage.getItem('gm_user') || 'null');
    }

    async auth = {
        register: (data) => this.request('/register', { method: 'POST', body: JSON.stringify(data) }),
        login: async (email, password) => {
            const response = await this.request('/login', {
                method: 'POST',
                body: JSON.stringify({ email, password }),
            });
            this.setToken(response.access_token);
            localStorage.setItem('gm_user', JSON.stringify(response.user));
            return response;
        },
        logout: () => {
            this.token = null;
            localStorage.removeItem('gm_token');
            localStorage.removeItem('gm_user');
        },
        refresh: () => this.request('/refresh', { method: 'POST' }),
    };

    async sequences = {
        upload: (formData) => fetch(`${this.baseUrl}/sequences/upload`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${this.token}` },
            body: formData,
        }),
        get: (id) => this.request(`/sequences/${id}`),
        list: (params = {}) => {
            const query = new URLSearchParams(params).toString();
            return this.request(`/sequences${query ? `?${query}` : ''}`);
        },
        delete: (id) => this.request(`/sequences/${id}`, { method: 'DELETE' }),
        validate: (id) => this.request(`/sequences/${id}/validate`),
        compare: (seq1, seq2, params = {}) => this.request('/sequences/compare', {
            method: 'POST',
            body: JSON.stringify({ sequence1: seq1, sequence2: seq2, params }),
        }),
    };

    async analyses = {
        create: (data) => this.request('/analyses', { method: 'POST', body: JSON.stringify(data) }),
        list: (params = {}) => {
            const query = new URLSearchParams(params).toString();
            return this.request(`/analyses${query ? `?${query}` : ''}`);
        },
        get: (id) => this.request(`/analyses/${id}`),
        update: (id, data) => this.request(`/analyses/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
        delete: (id) => this.request(`/analyses/${id}`, { method: 'DELETE' }),
        run: (id) => this.request(`/analyses/${id}/run`, { method: 'POST' }),
        status: (id) => this.request(`/analyses/${id}/status`),
    };

    async variants = {
        list: (analysisId, params = {}) => {
            const query = new URLSearchParams(params).toString();
            return this.request(`/variants/${analysisId}${query ? `?${query}` : ''}`);
        },
        get: (id) => this.request(`/variants/detail/${id}`),
        annotations: (id) => this.request(`/variants/${id}/annotations`),
        batchQuery: (ids) => this.request('/variants/batch-query', {
            method: 'POST',
            body: JSON.stringify({ ids }),
        }),
    };

    async genes = {
        get: (symbol) => this.request(`/genes/${symbol}`),
        variants: (symbol) => this.request(`/genes/${symbol}/variants`),
        pathways: (symbol) => this.request(`/genes/${symbol}/pathways`),
        search: (query) => this.request(`/genes/search?q=${encodeURIComponent(query)}`),
    };

    async enrichment = {
        pathways: (geneList, database = 'KEGG', pValue = 0.05) => this.request('/enrichment/pathways', {
            method: 'POST',
            body: JSON.stringify({ gene_list: geneList, database, p_value_threshold: pValue }),
        }),
        go: (geneList, ontology = 'BP') => this.request('/enrichment/go', {
            method: 'POST',
            body: JSON.stringify({ gene_list: geneList, ontology }),
        }),
        phenotypes: (geneList) => this.request('/enrichment/phenotypes', {
            method: 'POST',
            body: JSON.stringify({ gene_list: geneList }),
        }),
    };

    async hypotheses = {
        list: (analysisId) => this.request(`/hypotheses${analysisId ? `?analysis_id=${analysisId}` : ''}`),
        get: (id) => this.request(`/hypotheses/${id}`),
        evidence: (id) => this.request(`/hypotheses/${id}/evidence`),
        generate: (analysisId) => this.request('/hypotheses/generate', {
            method: 'POST',
            body: JSON.stringify({ analysis_id: analysisId }),
        }),
    };

    async external = {
        genbank: (accession) => this.request(`/external/genbank/${accession}`),
        ensembl: (region) => this.request(`/external/ensembl/${region}`),
        clinvar: (variant) => this.request(`/external/clinvar/${variant}`),
        omim: (disease) => this.request(`/external/omim/${disease}`),
    };
}

window.gmAPI = new GeneMatrixAPI();