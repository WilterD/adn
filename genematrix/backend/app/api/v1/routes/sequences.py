from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from typing import Optional, List
from pydantic import BaseModel
from datetime import datetime
import uuid

from app.api.v1.middleware.deps import get_current_user, TokenData
from app.algorithms.spectral_analyzer import spectral_analyzer
from app.services.repositories import SequenceRepository, VariantRepository


router = APIRouter()


class SequenceResponse(BaseModel):
    id: str
    name: str
    type: str
    sequence: str
    length: int
    created_at: datetime


class CompareRequest(BaseModel):
    sequence1: str
    sequence2: str
    params: Optional[dict] = None


class CompareResponse(BaseModel):
    similarity_score: float
    converged: bool
    iterations: int
    metrics1: dict
    metrics2: dict
    divergent_regions: List[str]


@router.post("/sequences/upload")
async def upload_sequence(
    name: str = Form(...),
    format: str = Form(...),
    sequence: str = Form(...),
    current_user: TokenData = Depends(get_current_user),
):
    if format not in ["fasta", "genbank", "fastq"]:
        raise HTTPException(status_code=400, detail="Invalid format")

    clean_seq = _clean_sequence(sequence)

    seq_data = SequenceRepository.create(
        name=name,
        seq_type=format,
        sequence=clean_seq,
        user_id=current_user.user_id
    )

    return SequenceResponse(
        id=seq_data["id"],
        name=seq_data["name"],
        type=seq_data["type"],
        sequence=seq_data["sequence"],
        length=seq_data["length"],
        created_at=seq_data["created_at"]
    )


@router.get("/sequences/{sequence_id}")
async def get_sequence(
    sequence_id: str,
    current_user: TokenData = Depends(get_current_user),
):
    seq_data = SequenceRepository.get_by_id(sequence_id)
    if not seq_data:
        raise HTTPException(status_code=404, detail="Sequence not found")

    return SequenceResponse(
        id=seq_data["id"],
        name=seq_data["name"],
        type=seq_data["type"],
        sequence=seq_data["sequence"],
        length=seq_data["length"],
        created_at=seq_data["created_at"]
    )


@router.get("/sequences")
async def list_sequences(
    skip: int = 0,
    limit: int = 50,
    current_user: TokenData = Depends(get_current_user),
):
    sequences = SequenceRepository.list_all(skip=skip, limit=limit)
    total = SequenceRepository.count()

    return {
        "sequences": [
            {
                "id": s["id"],
                "name": s["name"],
                "type": s["type"],
                "sequence": s["sequence"][:100] + "..." if len(s["sequence"]) > 100 else s["sequence"],
                "length": s["length"],
                "created_at": s["created_at"]
            }
            for s in sequences
        ],
        "total": total
    }


@router.delete("/sequences/{sequence_id}")
async def delete_sequence(
    sequence_id: str,
    current_user: TokenData = Depends(get_current_user),
):
    success = SequenceRepository.delete(sequence_id)
    if not success:
        raise HTTPException(status_code=404, detail="Sequence not found")

    return {"message": "Sequence deleted"}


@router.post("/sequences/compare")
async def compare_sequences(
    request: CompareRequest,
    current_user: TokenData = Depends(get_current_user),
):
    if len(request.sequence1) < 10 or len(request.sequence2) < 10:
        raise HTTPException(status_code=400, detail="Sequences too short (min 10 bp)")

    params = request.params or {}
    analyzer = spectral_analyzer

    if "dimension" in params:
        analyzer.dimension = params["dimension"]
    if "triad" in params:
        analyzer.triad = tuple(params["triad"])
    if "tolerance" in params:
        analyzer.tolerance = params["tolerance"]
    if "max_iterations" in params:
        analyzer.max_iterations = params["max_iterations"]
    if "top_k" in params:
        analyzer.top_k = params["top_k"]

    result = analyzer.compare_sequences(request.sequence1, request.sequence2)

    return result


@router.get("/sequences/{sequence_id}/validate")
async def validate_sequence(
    sequence_id: str,
    current_user: TokenData = Depends(get_current_user),
):
    seq_data = SequenceRepository.get_by_id(sequence_id)
    if not seq_data:
        raise HTTPException(status_code=404, detail="Sequence not found")

    sequence = seq_data["sequence"]
    is_valid, errors = _validate_dna_sequence(sequence)

    return {
        "valid": is_valid,
        "errors": errors,
        "length": len(sequence),
        "gc_content": seq_data.get("gc_content", 0.0),
    }


VARIANTS_DB = {}


@router.post("/sequences/vcf-import")
async def import_vcf(
    name: str = Form(...),
    vcf: UploadFile = File(...),
    current_user: TokenData = Depends(get_current_user),
):
    if not vcf.filename.endswith(('.vcf', '.vcf.gz')):
        raise HTTPException(status_code=400, detail="Invalid VCF file format")

    content = await vcf.read()
    vcf_text = content.decode('utf-8', errors='ignore')

    variants = _parse_vcf(vcf_text)

    from app.services.repositories import AnalysisRepository, VariantRepository

    analysis = AnalysisRepository.create(
        name=name,
        reference="T2T-CHM13v2.0",
        analysis_type="variant",
        user_id=current_user.user_id
    )

    count = 0
    for variant in variants:
        variant['analysis_id'] = analysis["id"]
        variant_id = str(uuid.uuid4())
        variant['id'] = variant_id
        VARIANTS_DB[variant_id] = variant

        VariantRepository.create(
            analysis_id=analysis["id"],
            chromosome=variant["chromosome"],
            position=variant["position"],
            ref=variant["ref"],
            alt=variant["alt"],
            var_type=variant["type"],
            impact=variant["impact"]
        )
        count += 1

    return {
        "message": "VCF imported successfully",
        "analysis_id": analysis["id"],
        "variants_count": count,
        "variants_sample": variants[:5] if len(variants) > 5 else variants,
    }


def _clean_sequence(sequence: str) -> str:
    clean = sequence.upper().replace(" ", "").replace("\n", "").replace("\r", "")
    clean = "".join(c for c in clean if c in "ATCGUNatcgun")
    return clean


def _validate_dna_sequence(sequence: str) -> tuple:
    valid_bases = set("ATCGUNatcgun")
    errors = []

    for i, base in enumerate(sequence):
        if base not in valid_bases:
            errors.append(f"Invalid base '{base}' at position {i}")

    return len(errors) == 0, errors


def _calculate_gc_content(sequence: str) -> float:
    if not sequence:
        return 0.0

    gc_count = sum(1 for c in sequence.upper() if c in "GC")
    return round(gc_count / len(sequence) * 100, 2)


def _parse_vcf(vcf_text: str) -> List[dict]:
    variants = []
    lines = vcf_text.split('\n')

    for line in lines:
        if line.startswith('#') or not line.strip():
            continue

        parts = line.split('\t')
        if len(parts) >= 5:
            chrom = parts[0].replace('chr', '')
            pos = int(parts[1])
            ref = parts[2]
            alt = parts[3]
            info = parts[4] if len(parts) > 4 else ""

            var_type = _determine_variant_type(ref, alt)

            variant = {
                "chromosome": chrom,
                "position": pos,
                "ref": ref,
                "alt": alt,
                "type": var_type,
                "impact": "MODIFIER",
            }
            variants.append(variant)

    return variants


def _determine_variant_type(ref: str, alt: str) -> str:
    if len(ref) == len(alt) == 1:
        return "SNP"
    elif len(ref) > len(alt):
        return "DEL"
    elif len(ref) < len(alt):
        return "INS"
    else:
        return "COMPLEX"