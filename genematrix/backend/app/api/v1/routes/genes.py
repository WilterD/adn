from fastapi import APIRouter, Depends, HTTPException, Query
from typing import Optional, List
from pydantic import BaseModel

from app.api.v1.middleware.deps import get_current_user, TokenData


router = APIRouter()


class GeneResponse(BaseModel):
    symbol: str
    name: str
    chromosome: str
    start: int
    end: int
    strand: str
    transcript_count: int = 0
    variant_count: int = 0


MOCK_GENES = {
    "BRCA1": {"symbol": "BRCA1", "name": "BRCA1 DNA Repair Associated", "chromosome": "17", "start": 43044294, "end": 43125364, "strand": "-", "transcript_count": 23, "variant_count": 156},
    "BRCA2": {"symbol": "BRCA2", "name": "BRCA2 DNA Repair Associated", "chromosome": "13", "start": 32315474, "end": 32399374, "strand": "+", "transcript_count": 15, "variant_count": 89},
    "TP53": {"symbol": "TP53", "name": "Tumor Protein P53", "chromosome": "17", "start": 7668402, "end": 7687550, "strand": "-", "transcript_count": 13, "variant_count": 234},
    "EGFR": {"symbol": "EGFR", "name": "Epidermal Growth Factor Receptor", "chromosome": "7", "start": 55019017, "end": 55211628, "strand": "+", "transcript_count": 29, "variant_count": 178},
    "MYC": {"symbol": "MYC", "name": "MYC Proto-Oncogene", "chromosome": "8", "start": 127735434, "end": 127742951, "strand": "+", "transcript_count": 4, "variant_count": 67},
    "PTEN": {"symbol": "PTEN", "name": "Phosphatase and Tensin Homolog", "chromosome": "10", "start": 89692905, "end": 89728532, "strand": "-", "transcript_count": 11, "variant_count": 145},
    "RB1": {"symbol": "RB1", "name": "RB Transcriptional Corepressor 1", "chromosome": "13", "start": 48303747, "end": 48481890, "strand": "-", "transcript_count": 10, "variant_count": 98},
    "APC": {"symbol": "APC", "name": "APC WNT Signaling Pathway Regulator", "chromosome": "5", "start": 112707498, "end": 112846239, "strand": "+", "transcript_count": 17, "variant_count": 212},
}


@router.get("/genes/search")
async def search_genes(
    q: str = Query(..., min_length=1),
    limit: int = Query(10, le=100),
    current_user: TokenData = Depends(get_current_user),
):
    query = q.upper()
    results = [
        gene for gene in MOCK_GENES.values()
        if query in gene["symbol"] or query in gene["name"].upper()
    ][:limit]

    return {"results": results, "total": len(results)}


@router.get("/genes/{symbol}", response_model=GeneResponse)
async def get_gene(
    symbol: str,
    current_user: TokenData = Depends(get_current_user),
):
    symbol_upper = symbol.upper()

    if symbol_upper not in MOCK_GENES:
        raise HTTPException(status_code=404, detail=f"Gene {symbol} not found")

    return MOCK_GENES[symbol_upper]


@router.get("/genes/{symbol}/variants")
async def get_gene_variants(
    symbol: str,
    current_user: TokenData = Depends(get_current_user),
):
    symbol_upper = symbol.upper()

    if symbol_upper not in MOCK_GENES:
        raise HTTPException(status_code=404, detail=f"Gene {symbol} not found")

    return {"gene": symbol_upper, "variants": []}


@router.get("/genes/{symbol}/pathways")
async def get_gene_pathways(
    symbol: str,
    current_user: TokenData = Depends(get_current_user),
):
    symbol_upper = symbol.upper()

    if symbol_upper not in MOCK_GENES:
        raise HTTPException(status_code=404, detail=f"Gene {symbol} not found")

    pathways_map = {
        "BRCA1": ["hsa05200", "hsa03460", "hsa05150"],
        "BRCA2": ["hsa03460", "hsa05200"],
        "TP53": ["hsa04115", "hsa05200", "hsa04914"],
        "EGFR": ["hsa04012", "hsa05200", "hsa01521"],
        "MYC": ["hsa05200", "hsa04110"],
        "PTEN": ["hsa04110", "hsa05200"],
        "RB1": ["hsa04110", "hsa05200"],
        "APC": ["hsa05200", "hsa04310"],
    }

    pathways = pathways_map.get(symbol_upper, [])

    return {
        "gene": symbol_upper,
        "pathways": [{"id": p, "name": f"Pathway {p}"} for p in pathways],
    }