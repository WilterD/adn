from datetime import datetime
from typing import Optional, List, Dict
from pydantic import BaseModel


class Hypothesis(BaseModel):
    id: str
    analysis_id: Optional[str]
    type: str
    title: str
    description: str
    confidence: float
    variants: List[str]
    evidence: List[Dict]
    created_at: datetime


class HypothesisList(BaseModel):
    hypotheses: List[Hypothesis]
    total: int


class HypothesisEvidence(BaseModel):
    evidence: List[Dict]