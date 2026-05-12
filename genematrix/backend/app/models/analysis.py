from datetime import datetime
from typing import Optional, List, Dict
from pydantic import BaseModel


class Analysis(BaseModel):
    id: str
    name: str
    reference: str
    type: str
    status: str
    created_at: datetime
    completed_at: Optional[datetime] = None
    created_by: Optional[str] = None
    config: Dict = {}


class AnalysisCreate(BaseModel):
    name: str
    reference: str = "T2T-CHM13v2.0"
    type: str = "variant"
    sequence_ids: List[str] = []
    annotation_options: Dict = {}


class AnalysisResponse(BaseModel):
    id: str
    name: str
    reference: str
    type: str
    status: str
    created_at: datetime
    completed_at: Optional[datetime] = None


class AnalysisStatus(BaseModel):
    id: str
    status: str
    progress: float
    stage: str
    variants_count: int = 0
    errors: List[str] = []


class Variant(BaseModel):
    id: str
    analysis_id: str
    chromosome: str
    position: int
    ref: str
    alt: str
    type: str
    gene: Optional[str] = None
    impact: str
    consequence: Optional[str] = None
    sift: Optional[str] = None
    polyphen: Optional[str] = None
    cadd: Optional[float] = None
    created_at: datetime


class VariantAnnotations(BaseModel):
    variant_id: str
    annotations: Dict
    external_links: Dict