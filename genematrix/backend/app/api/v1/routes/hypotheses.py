from fastapi import APIRouter, Depends, HTTPException
from typing import List, Optional
from pydantic import BaseModel
from datetime import datetime
import uuid

from app.api.v1.middleware.deps import get_current_user, TokenData
from app.services.repositories import HypothesisRepository


router = APIRouter()


class HypothesisResponse(BaseModel):
    id: str
    analysis_id: Optional[str]
    type: str
    title: str
    description: str
    confidence: float
    variants: List[str]
    evidence: List[dict]
    created_at: datetime


@router.get("/hypotheses")
async def list_hypotheses(
    analysis_id: Optional[str] = None,
    type: Optional[str] = None,
    current_user: TokenData = Depends(get_current_user),
):
    hypotheses = HypothesisRepository.list_by_analysis(analysis_id)

    if type:
        hypotheses = [h for h in hypotheses if h["type"] == type]

    return {"hypotheses": hypotheses, "total": len(hypotheses)}


@router.get("/hypotheses/{hypothesis_id}")
async def get_hypothesis(
    hypothesis_id: str,
    current_user: TokenData = Depends(get_current_user),
):
    hypothesis = HypothesisRepository.get_by_id(hypothesis_id)
    if not hypothesis:
        raise HTTPException(status_code=404, detail="Hypothesis not found")

    return hypothesis


@router.get("/hypotheses/{hypothesis_id}/evidence")
async def get_hypothesis_evidence(
    hypothesis_id: str,
    current_user: TokenData = Depends(get_current_user),
):
    hypothesis = HypothesisRepository.get_by_id(hypothesis_id)
    if not hypothesis:
        raise HTTPException(status_code=404, detail="Hypothesis not found")

    return {"evidence": hypothesis.get("evidence", [])}


@router.post("/hypotheses/generate")
async def generate_hypotheses(
    analysis_id: Optional[str] = None,
    current_user: TokenData = Depends(get_current_user),
):
    mock_hypotheses = [
        {
            "analysis_id": analysis_id,
            "type": "cancer",
            "title": "BRCA1 variants may increase breast cancer risk",
            "description": "Based on the identified variants in the BRCA1 gene, there is evidence supporting increased susceptibility to breast and ovarian cancer. The detected missense variants are in conserved DNA repair domains.",
            "confidence": 0.85,
            "variants": ["rs123456", "rs789012"],
            "evidence": [
                {"type": "literature", "citation": "Antoniou et al. 2003"},
                {"type": "pathway", "description": "DNA repair pathway impairment"},
            ],
        },
        {
            "analysis_id": analysis_id,
            "type": "pharmacogenomics",
            "title": "CYP2C19 variants may affect drug metabolism",
            "description": "Variants in the CYP2C19 gene may alter the metabolism of proton pump inhibitors and clopidogrel, potentially affecting drug efficacy.",
            "confidence": 0.72,
            "variants": ["rs4244285"],
            "evidence": [
                {"type": "pharmacology", "description": "Altered enzyme activity"},
            ],
        },
    ]

    created = []
    for h in mock_hypotheses:
        hyp_data = HypothesisRepository.create(
            analysis_id=h["analysis_id"],
            hypothesis_type=h["type"],
            title=h["title"],
            description=h["description"],
            confidence=h["confidence"],
            variants=h["variants"],
            evidence=h["evidence"]
        )
        created.append(hyp_data)

    return {"hypotheses": created, "total": len(created)}