from fastapi import APIRouter, Depends, HTTPException, Query
from typing import Optional, List
from pydantic import BaseModel

from app.api.v1.middleware.deps import get_current_user, TokenData


router = APIRouter()


class VariantResponse(BaseModel):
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


VARIANTS_DB = {}


@router.get("/variants/{analysis_id}")
async def list_variants(
    analysis_id: str,
    skip: int = 0,
    limit: int = 50,
    type: Optional[str] = None,
    impact: Optional[str] = None,
    chromosome: Optional[str] = None,
    gene: Optional[str] = None,
    current_user: TokenData = Depends(get_current_user),
):
    variants = [
        v for v in VARIANTS_DB.values()
        if v["analysis_id"] == analysis_id
    ]

    if type:
        variants = [v for v in variants if v["type"] == type]
    if impact:
        variants = [v for v in variants if v["impact"] == impact]
    if chromosome:
        variants = [v for v in variants if v["chromosome"] == chromosome]
    if gene:
        variants = [v for v in variants if v.get("gene") == gene]

    total = len(variants)
    page_variants = variants[skip : skip + limit]

    return {
        "variants": page_variants,
        "total": total,
        "page": skip // limit + 1,
        "page_size": limit,
    }


@router.get("/variants/detail/{variant_id}", response_model=VariantResponse)
async def get_variant(
    variant_id: str,
    current_user: TokenData = Depends(get_current_user),
):
    if variant_id not in VARIANTS_DB:
        raise HTTPException(status_code=404, detail="Variant not found")

    return VARIANTS_DB[variant_id]


@router.post("/variants/batch-query")
async def batch_query_variants(
    ids: List[str],
    current_user: TokenData = Depends(get_current_user),
):
    results = []
    for id in ids:
        if id in VARIANTS_DB:
            results.append(VARIANTS_DB[id])

    return {"variants": results, "total": len(results)}


@router.get("/variants/{variant_id}/annotations")
async def get_variant_annotations(
    variant_id: str,
    current_user: TokenData = Depends(get_current_user),
):
    if variant_id not in VARIANTS_DB:
        raise HTTPException(status_code=404, detail="Variant not found")

    variant = VARIANTS_DB[variant_id]

    return {
        "variant_id": variant_id,
        "annotations": {
            "sift": variant.get("sift", "unknown"),
            "polyphen": variant.get("polyphen", "unknown"),
            "cadd": variant.get("cadd"),
            "gerp": None,
            "phastcons": None,
            "phyloP": None,
        },
        "external_links": {
            "dbsnp": f"https://www.ncbi.nlm.nih.gov/snp/{variant_id}",
            "clinvar": f"https://www.ncbi.nlm.nih.gov/clinvar/?term={variant_id}",
            "gnomad": f"https://gnomad.broadinstitute.org/variant/{variant['chromosome']}-{variant['position']}-{variant['ref']}-{variant['alt']}",
        },
    }