from fastapi import APIRouter, Depends
from typing import List, Optional
from pydantic import BaseModel

from app.api.v1.middleware.deps import get_current_user, TokenData


router = APIRouter()


class EnrichmentRequest(BaseModel):
    gene_list: List[str]
    database: str = "KEGG"
    p_value_threshold: float = 0.05
    ontology: Optional[str] = "BP"


class PathwayResult(BaseModel):
    id: str
    name: str
    genes: List[str]
    p_value: float
    adjusted_p_value: float


class GOEnrichmentResult(BaseModel):
    id: str
    name: str
    namespace: str
    genes: List[str]
    p_value: float


@router.post("/enrichment/pathways")
async def enrich_pathways(
    request: EnrichmentRequest,
    current_user: TokenData = Depends(get_current_user),
):
    mock_pathways = [
        {"id": "hsa05200", "name": "Pathways in cancer", "genes": request.gene_list[:4], "p_value": 0.0012, "adjusted_p_value": 0.023},
        {"id": "hsa03460", "name": "Fanconi anemia pathway", "genes": [g for g in ["BRCA1", "BRCA2"] if g in request.gene_list], "p_value": 0.0034, "adjusted_p_value": 0.045},
    ]

    return {"pathways": mock_pathways, "total": len(mock_pathways)}


@router.post("/enrichment/go")
async def enrich_go(
    request: EnrichmentRequest,
    current_user: TokenData = Depends(get_current_user),
):
    mock_go_results = [
        {"id": "GO:0006281", "name": "DNA repair", "namespace": "biological_process", "genes": request.gene_list[:3], "p_value": 0.0008},
        {"id": "GO:0005654", "name": "nucleoplasm", "namespace": "cellular_component", "genes": request.gene_list[:2], "p_value": 0.0021},
        {"id": "GO:0003677", "name": "DNA binding", "namespace": "molecular_function", "genes": request.gene_list[:3], "p_value": 0.0015},
    ]

    return {"terms": mock_go_results, "total": len(mock_go_results)}


@router.post("/enrichment/phenotypes")
async def enrich_phenotypes(
    request: EnrichmentRequest,
    current_user: TokenData = Depends(get_current_user),
):
    mock_phenotypes = [
        {"id": "HP:0003003", "name": "Breast carcinoma", "genes": [g for g in ["BRCA1", "BRCA2"] if g in request.gene_list], "p_value": 0.001},
        {"id": "HP:0000978", "name": "Increased susceptibility to fractures", "genes": [g for g in ["TP53", "PTEN"] if g in request.gene_list], "p_value": 0.015},
    ]

    return {"phenotypes": mock_phenotypes, "total": len(mock_phenotypes)}