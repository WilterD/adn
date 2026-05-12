# GeneMatrix - Advanced Genomic Analysis Platform

## User Manual v1.0

---

## Table of Contents

1. [Overview](#overview)
2. [Getting Started](#getting-started)
3. [Authentication](#authentication)
4. [Dashboard](#dashboard)
5. [Sequence Management](#sequence-management)
6. [Sequence Comparison](#sequence-comparison)
7. [Variant Analysis](#variant-analysis)
8. [Gene Search](#gene-search)
9. [Hypotheses Generation](#hypotheses-generation)
10. [NCBI Integration](#ncbi-integration)
11. [VCF Import](#vcf-import)
12. [Spectral Analysis Engine](#spectral-analysis-engine)
13. [API Reference](#api-reference)

---

## Overview

**GeneMatrix** is an advanced genomic analysis platform powered by the **Nieves Algorithm** - a proprietary spectral analysis method using GHEDN (Generalized Hybrid Eigenvalue Decomposition Network) with K37, K41, K43 triad configuration.

### Key Features

- **Spectral Sequence Comparison**: Advanced eigenvalue-based sequence alignment
- **VCF Import**: Load and analyze variant calling results
- **NCBI Integration**: Fetch sequences from GenBank, RefSeq, dbSNP, ClinVar, OMIM
- **Gene Search**: Query known genes with pathway information
- **Hypotheses Generation**: AI-driven research hypothesis creation
- **T2T-CHM13v2.0 Reference**: Complete telomere-to-telomere human reference genome

---

## Getting Started

### Accessing the Platform

1. Open your browser to `http://localhost:3000`
2. The Dashboard will display system statistics and quick actions

### Browser Requirements

- Modern browser with JavaScript enabled
- Recommended: Chrome, Firefox, Safari, Edge (latest versions)

---

## Authentication

### Creating an Account

1. Click **Sign In** on the login page
2. Select the **Create Account** tab
3. Enter your name, email, and password
4. Click **Create Account**
5. Sign in with your new credentials

### Signing In

1. Enter your email and password
2. Click **Sign In**
3. On success, you will be redirected to the Dashboard

### Demo Mode

- Use any email/password combination to sign in
- Or click **Continue as Guest** to explore without an account

---

## Dashboard

The main dashboard provides:

### Statistics Cards

| Metric | Description |
|--------|-------------|
| **Total Analyses** | Number of analyses performed |
| **Active Sessions** | Currently running analyses |
| **Variants Detected** | Total variants in the system |
| **Hypotheses Generated** | Research hypotheses created |

### Reference Genome Panel

- **Genome**: T2T-CHM13v2.0
- **Alternative**: GRCh38
- **Size**: 3.1 GB
- **Protein Coding Genes**: 58,506
- **Chromosomes**: 24
- **Coverage**: 30x

### Quick Actions

- **Upload Sequence**: Import FASTA, GenBank, or FASTQ files
- **Import from NCBI**: Fetch data from NCBI databases
- **Browse Variants**: View and filter detected variants
- **Import VCF File**: Load VCF variant calling results

---

## Sequence Management

### Uploading a Sequence

1. Click **Upload Sequence** in Quick Actions
2. Select format: FASTA, GenBank, or FASTQ
3. Enter a name for the sequence
4. Choose a file OR paste sequence directly
5. Click **Upload**

**API Endpoint**: `POST /api/v1/sequences/upload`

### Listing Sequences

**API Endpoint**: `GET /api/v1/sequences`

Returns paginated list of user's sequences with:
- ID, name, type, length
- First 100 characters of sequence
- Creation timestamp

### Viewing a Sequence

**API Endpoint**: `GET /api/v1/sequences/{sequence_id}`

Returns full sequence data including:
- Complete sequence string
- Length
- Creation date

### Deleting a Sequence

**API Endpoint**: `DELETE /api/v1/sequences/{sequence_id}`

Removes the sequence from the system.

### Validating a Sequence

**API Endpoint**: `GET /api/v1/sequences/{sequence_id}/validate`

Returns:
- `valid`: Boolean indicating validity
- `errors`: List of invalid bases found
- `length`: Sequence length
- `gc_content`: GC content percentage

---

## Sequence Comparison

The spectral analysis engine compares two sequences using the Nieves Algorithm.

### How It Works

1. Both sequences are converted to k-mer frequency matrices
2. The GHEDN triad (K37, K41, K43) generates eigenvalue signatures
3. Symmetric and asymmetric matrices are constructed
4. Convergence is achieved when `|Tr(Asym²) - Tr(Sym²)| → 0`
5. Similarity score is computed from eigenvalue correlations

### Comparing Two Sequences

1. Navigate to **Compare** page
2. Enter or select first sequence
3. Enter or select second sequence
4. Adjust parameters (optional):
   - **Dimension**: Matrix dimension (default: 256)
   - **Triad**: K-mer sizes (default: [37, 41, 43])
   - **Tolerance**: Convergence threshold (default: 1e-9)
   - **Max Iterations**: Maximum iterations (default: 100)
5. Click **Compare**

**API Endpoint**: `POST /api/v1/sequences/compare`

**Request Body**:
```json
{
  "sequence1": "ATCGATCG...",
  "sequence2": "GCTAGCTA...",
  "params": {
    "dimension": 256,
    "triad": [37, 41, 43],
    "tolerance": 1e-9,
    "max_iterations": 100
  }
}
```

**Response**:
```json
{
  "similarity_score": 0.95,
  "converged": true,
  "iterations": 42,
  "metrics1": {...},
  "metrics2": {...},
  "divergent_regions": ["chr1:1000-1050", "chr2:5000-5100"]
}
```

---

## Variant Analysis

### Loading Variants via VCF

1. Click **Import VCF File** in Quick Actions
2. Enter a sample name
3. Drag & drop or select VCF file (.vcf or .vcf.gz)
4. Click **Import**

**API Endpoint**: `POST /api/v1/sequences/vcf-import`

### Browsing Variants

1. Navigate to **Variants** page
2. View all imported variants with:
   - Chromosome and position
   - Reference and alternate alleles
   - Variant type (SNP, DEL, INS, COMPLEX)
   - Impact level (MODIFIER, LOW, MODERATE, HIGH)

### Filtering Variants

Use filters to narrow results:
- **Type**: SNP, DEL, INS, COMPLEX
- **Impact**: MODIFIER, LOW, MODERATE, HIGH
- **Chromosome**: Filter by chromosome number
- **Gene**: Filter by associated gene

### Variant Details

**API Endpoint**: `GET /api/v1/variants/detail/{variant_id}`

Returns full variant information including:
- Chromosome and position
- Reference and alternate alleles
- Variant type
- Impact classification
- SIFT and PolyPhen predictions (if available)
- CADD score (if available)

### Batch Query

**API Endpoint**: `POST /api/v1/variants/batch-query`

Query multiple variants by their IDs.

### Variant Annotations

**API Endpoint**: `GET /api/v1/variants/{variant_id}/annotations`

Returns annotations including:
- SIFT prediction
- PolyPhen prediction
- CADD score
- GERP score
- PhastCons
- PhyloP
- External links to dbSNP, ClinVar, gnomAD

---

## Gene Search

### Searching for a Gene

1. Use the **global search** in the navigation bar
2. Type gene symbol (e.g., "BRCA1") or name
3. Select from dropdown results

**API Endpoint**: `GET /api/v1/genes/search?q={query}`

### Gene Details

**API Endpoint**: `GET /api/v1/genes/{symbol}`

Returns:
- Gene symbol and full name
- Chromosome location
- Start and end coordinates
- Strand orientation
- Number of transcripts
- Known variant count

### Available Genes

| Symbol | Name | Chromosome |
|--------|------|------------|
| BRCA1 | BRCA1 DNA Repair Associated | 17 |
| BRCA2 | BRCA2 DNA Repair Associated | 13 |
| TP53 | Tumor Protein P53 | 17 |
| EGFR | Epidermal Growth Factor Receptor | 7 |
| MYC | MYC Proto-Oncogene | 8 |
| PTEN | Phosphatase and Tensin Homolog | 10 |
| RB1 | RB Transcriptional Corepressor 1 | 13 |
| APC | APC WNT Signaling Pathway Regulator | 5 |

### Gene Variants

**API Endpoint**: `GET /api/v1/genes/{symbol}/variants`

Returns variants associated with the specified gene.

### Gene Pathways

**API Endpoint**: `GET /api/v1/genes/{symbol}/pathways`

Returns KEGG pathways associated with the gene.

---

## Hypotheses Generation

The system generates research hypotheses based on analyzed variants.

### Generating Hypotheses

1. Complete a variant analysis
2. Navigate to **Hypotheses** page
3. Click **Generate Hypotheses**
4. Select an analysis (optional)
5. Review generated hypotheses

**API Endpoint**: `POST /api/v1/hypotheses/generate`

### Hypothesis Types

- **Cancer**: Cancer susceptibility predictions
- **Pharmacogenomics**: Drug metabolism variants
- **Rare Disease**: Rare disease associations

### Hypothesis Structure

Each hypothesis contains:
- `title`: Short descriptive title
- `description`: Detailed explanation
- `confidence`: Confidence score (0-1)
- `variants`: Associated variant IDs
- `evidence`: Supporting evidence citations

### Viewing Hypothesis Evidence

**API Endpoint**: `GET /api/v1/hypotheses/{hypothesis_id}/evidence`

Returns supporting evidence including:
- Literature citations
- Pathway descriptions
- Functional annotations

---

## NCBI Integration

### Fetching from GenBank

**API Endpoint**: `GET /api/v1/external/genbank/{accession}`

Fetch assembly information for an accession (e.g., `NC_000001.11`).

### Getting GenBank Sequence

**API Endpoint**: `GET /api/v1/external/genbank/{accession}/sequence`

Parameters:
- `start`: Start position (default: 0)
- `end`: End position (default: 1000, max: 1,000,000)

### Searching NCBI

**API Endpoint**: `GET /api/v1/external/ncbi/search?q={query}`

Search NCBI for genes and sequences.

### Other NCBI Endpoints

| Endpoint | Description |
|----------|-------------|
| `GET /api/v1/external/ncbi/assembly` | Get assembly info |
| `GET /api/v1/external/ncbi/chromosome/{chrom}` | Get chromosome info |

### External Databases

| Database | Endpoint | Example |
|----------|----------|---------|
| Ensembl | `/api/v1/external/ensembl/{region}` | `chr1:1-1000` |
| ClinVar | `/api/v1/external/clinvar/{variant}` | `rs123456` |
| OMIM | `/api/v1/external/omim/{disease}` | Disease name |
| dbSNP | `/api/v1/external/dbsnp/{snp_id}` | `rs123456` |

---

## VCF Import

### Supported Formats

- **VCF**: Standard VCF format (.vcf)
- **Compressed VCF**: BGZF compressed (.vcf.gz)

### Import Process

1. File is parsed line by line
2. Header lines (starting with `#`) are skipped
3. Data lines are processed:
   - CHROM: Chromosome number
   - POS: Position
   - ID: Variant ID (usually dbSNP rs ID)
   - REF: Reference allele
   - ALT: Alternate allele

### Variant Type Detection

| Change | Type |
|--------|------|
| len(REF) == len(ALT) == 1 | SNP |
| len(REF) > len(ALT) | DEL |
| len(REF) < len(ALT) | INS |
| Other cases | COMPLEX |

---

## Spectral Analysis Engine

### Algorithm Overview

The Nieves Algorithm uses spectral methods for sequence comparison:

1. **K-mer Counting**: Extract all k-mers of length K from sequence
2. **Frequency Matrix**: Build normalized k-mer frequency matrix
3. **Eigenvalue Decomposition**: Apply GHEDN triad (K=37, 41, 43)
4. **Matrix Construction**:
   - Symmetric matrix: A_sym = (M + M^T) / 2
   - Asymmetric matrix: A_asym = (M - M^T) / 2
5. **Convergence**: Minimize `|Tr(A_sym²) - Tr(A_asym²)|`
6. **Similarity**: Compute eigenvalue correlation

### Default Parameters

| Parameter | Value | Description |
|-----------|-------|-------------|
| Dimension | 256 | Embedding dimension |
| Triad | [37, 41, 43] | K-mer sizes for GHEDN |
| Tolerance | 1e-9 | Convergence threshold |
| Max Iterations | 100 | Maximum iterations |
| Top K | 10 | Top eigenvalues to compare |

### Convergence Condition

```
|Tr(A_sym²) - Tr(A_asym²)| → 0
```

When the trace difference approaches zero, the matrices are symmetric and the sequences are similar.

---

## API Reference

### Base URL

```
http://localhost:8000/api/v1
```

### Authentication

All endpoints except `/register`, `/login`, and `/health` require Bearer token authentication.

```
Authorization: Bearer <access_token>
```

### Endpoints Summary

#### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/register` | Create new account |
| POST | `/login` | Sign in |
| POST | `/refresh` | Refresh access token |
| DELETE | `/logout` | Sign out |
| GET | `/me` | Get current user info |

#### Sequences

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/sequences/upload` | Upload sequence |
| GET | `/sequences` | List sequences |
| GET | `/sequences/{id}` | Get sequence |
| DELETE | `/sequences/{id}` | Delete sequence |
| POST | `/sequences/compare` | Compare two sequences |
| GET | `/sequences/{id}/validate` | Validate sequence |
| POST | `/sequences/vcf-import` | Import VCF file |

#### Analyses

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/analyses` | Create analysis |
| GET | `/analyses` | List analyses |
| GET | `/analyses/{id}` | Get analysis |
| PUT | `/analyses/{id}` | Update analysis |
| DELETE | `/analyses/{id}` | Delete analysis |
| POST | `/analyses/{id}/run` | Run analysis |
| GET | `/analyses/{id}/status` | Get status |

#### Variants

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/variants/{analysis_id}` | List variants |
| GET | `/variants/detail/{id}` | Get variant details |
| POST | `/variants/batch-query` | Batch query |
| GET | `/variants/{id}/annotations` | Get annotations |

#### Genes

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/genes/search` | Search genes |
| GET | `/genes/{symbol}` | Get gene details |
| GET | `/genes/{symbol}/variants` | Get gene variants |
| GET | `/genes/{symbol}/pathways` | Get gene pathways |

#### Hypotheses

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/hypotheses` | List hypotheses |
| GET | `/hypotheses/{id}` | Get hypothesis |
| GET | `/hypotheses/{id}/evidence` | Get evidence |
| POST | `/hypotheses/generate` | Generate hypotheses |

#### External

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/external/genbank/{accession}` | Get GenBank info |
| GET | `/external/genbank/{accession}/sequence` | Get sequence |
| GET | `/external/ensembl/{region}` | Get Ensembl data |
| GET | `/external/clinvar/{variant}` | Get ClinVar data |
| GET | `/external/omim/{disease}` | Get OMIM data |
| GET | `/external/dbsnp/{snp_id}` | Get dbSNP data |
| GET | `/external/ncbi/assembly` | Get NCBI assembly |
| GET | `/external/ncbi/chromosome/{chr}` | Get chromosome |
| GET | `/external/ncbi/search` | Search NCBI |

### Response Formats

#### Success Response

```json
{
  "key": "value"
}
```

#### Error Response

```json
{
  "detail": "Error message"
}
```

#### Paginated Response

```json
{
  "items": [...],
  "total": 100,
  "page": 1,
  "page_size": 50
}
```

---

## Troubleshooting

### Common Issues

**Sequences too short**
- Minimum 10 base pairs required for comparison
- Upload longer sequences

**Invalid sequence characters**
- Only A, T, C, G, U, N allowed
- Other characters are automatically removed

**VCF import fails**
- Ensure file is valid VCF format
- Check file extension (.vcf or .vcf.gz)

**Authentication errors**
- Token may have expired
- Try logging out and back in

### System Information

- **Version**: 1.0.0
- **Reference Genome**: T2T-CHM13v2.0
- **API Documentation**: `/api/docs`

---

## Support

For issues or questions, please refer to the API documentation at `/api/docs` or contact the development team.