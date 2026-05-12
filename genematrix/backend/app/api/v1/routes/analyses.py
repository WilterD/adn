from fastapi import APIRouter, Depends, HTTPException
from typing import Optional, List
from pydantic import BaseModel
from datetime import datetime

from app.api.v1.middleware.deps import get_current_user, TokenData
from app.services.repositories import AnalysisRepository


router = APIRouter()


class AnalysisCreate(BaseModel):
    name: str
    reference: str = "T2T-CHM13v2.0"
    type: str = "variant"
    sequence_ids: List[str] = []
    annotation_options: dict = {}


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


@router.post("/analyses")
async def create_analysis(
    analysis: AnalysisCreate,
    current_user: TokenData = Depends(get_current_user),
):
    analysis_data = AnalysisRepository.create(
        name=analysis.name,
        reference=analysis.reference,
        analysis_type=analysis.type,
        user_id=current_user.user_id,
        config=analysis.annotation_options
    )

    return AnalysisResponse(
        id=analysis_data["id"],
        name=analysis_data["name"],
        reference=analysis_data["reference"],
        type=analysis_data["type"],
        status=analysis_data["status"],
        created_at=analysis_data["created_at"],
        completed_at=None
    )


@router.get("/analyses")
async def list_analyses(
    skip: int = 0,
    limit: int = 50,
    current_user: TokenData = Depends(get_current_user),
):
    analyses = AnalysisRepository.list_all(skip=skip, limit=limit)
    total = AnalysisRepository.count()

    return {
        "analyses": [
            AnalysisResponse(
                id=a["id"],
                name=a["name"],
                reference=a["reference"],
                type=a["type"],
                status=a["status"],
                created_at=a["created_at"],
                completed_at=a.get("completed_at")
            )
            for a in analyses
        ],
        "total": total
    }


@router.get("/analyses/{analysis_id}")
async def get_analysis(
    analysis_id: str,
    current_user: TokenData = Depends(get_current_user),
):
    analysis = AnalysisRepository.get_by_id(analysis_id)
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")

    return AnalysisResponse(
        id=analysis["id"],
        name=analysis["name"],
        reference=analysis["reference"],
        type=analysis["type"],
        status=analysis["status"],
        created_at=analysis["created_at"],
        completed_at=analysis.get("completed_at")
    )


@router.put("/analyses/{analysis_id}")
async def update_analysis(
    analysis_id: str,
    analysis: AnalysisCreate,
    current_user: TokenData = Depends(get_current_user),
):
    existing = AnalysisRepository.get_by_id(analysis_id)
    if not existing:
        raise HTTPException(status_code=404, detail="Analysis not found")

    return AnalysisResponse(
        id=analysis_id,
        name=analysis.name,
        reference=analysis.reference,
        type=analysis.type,
        status=existing["status"],
        created_at=existing["created_at"],
        completed_at=existing.get("completed_at")
    )


@router.delete("/analyses/{analysis_id}")
async def delete_analysis(
    analysis_id: str,
    current_user: TokenData = Depends(get_current_user),
):
    success = AnalysisRepository.delete(analysis_id)
    if not success:
        raise HTTPException(status_code=404, detail="Analysis not found")

    return {"message": "Analysis deleted"}


@router.post("/analyses/{analysis_id}/run")
async def run_analysis(
    analysis_id: str,
    current_user: TokenData = Depends(get_current_user),
):
    analysis = AnalysisRepository.get_by_id(analysis_id)
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")

    AnalysisRepository.update_status(analysis_id, "running")

    return {"message": "Analysis started", "analysis_id": analysis_id}


@router.get("/analyses/{analysis_id}/status")
async def get_analysis_status(
    analysis_id: str,
    current_user: TokenData = Depends(get_current_user),
):
    analysis = AnalysisRepository.get_by_id(analysis_id)
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")

    status_map = {
        "created": ("pending", 0.0),
        "running": ("running", 0.5),
        "completed": ("completed", 1.0),
        "failed": ("failed", 0.0),
    }

    status, progress = status_map.get(analysis["status"], ("unknown", 0.0))

    return AnalysisStatus(
        id=analysis_id,
        status=status,
        progress=progress,
        stage=analysis["type"],
        variants_count=0,
        errors=[],
    )