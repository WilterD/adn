from typing import Optional, List, Dict
from pydantic import BaseModel


class Gene(BaseModel):
    symbol: str
    name: str
    chromosome: str
    start: int
    end: int
    strand: str
    transcript_count: int = 0
    variant_count: int = 0


class GeneSearchResult(BaseModel):
    results: List[Dict]
    total: int


class GeneVariants(BaseModel):
    gene: str
    variants: List[Dict]


class GenePathway(BaseModel):
    id: str
    name: str


class GenePathways(BaseModel):
    gene: str
    pathways: List[GenePathway]


class EnrichmentResult(BaseModel):
    id: str
    name: str
    genes: List[str]
    p_value: float
    adjusted_p_value: Optional[float] = None
    namespace: Optional[str] = None


class PathwayEnrichment(BaseModel):
    pathways: List[Dict]
    total: int


class GOEnrichment(BaseModel):
    terms: List[Dict]
    total: int


class PhenotypeEnrichment(BaseModel):
    phenotypes: List[Dict]
    total: int