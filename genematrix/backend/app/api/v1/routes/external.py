from fastapi import APIRouter, Depends, HTTPException, Query
from typing import Optional

from app.api.v1.middleware.deps import get_current_user, TokenData
from app.services.ncbi_service import ncbi_service


router = APIRouter()


@router.get("/external/genbank/{accession}")
async def fetch_genbank(
    accession: str,
    region: Optional[str] = Query(None, description="Region in format chr:start-end"),
    current_user: TokenData = Depends(get_current_user),
):
    assembly_info = ncbi_service.get_assembly_info()

    if accession.startswith("NC_"):
        chrom = accession.split('.')[0].replace('NC_', '')
        chrom_info = ncbi_service.get_chromosome_info(chrom)
        return {
            "accession": accession,
            "definition": f"Homo sapiens chromosome {chrom}, T2T-CHM13v2.0",
            "source": "NCBI GenBank",
            "length": chrom_info.get("length", 248387328),
            "region": region,
            "assembly": assembly_info.get("assembly_name", "T2T-CHM13v2.0"),
        }

    raise HTTPException(status_code=404, detail="Accession not found")


@router.get("/external/genbank/{accession}/sequence")
async def get_genbank_sequence(
    accession: str,
    start: int = Query(0, ge=0),
    end: int = Query(1000, le=1000000),
    current_user: TokenData = Depends(get_current_user),
):
    chrom = accession.replace("NC_", "").replace("chr", "")
    sequence = ncbi_service.get_genome_sequence(chrom, start, end)

    if sequence:
        return {
            "accession": accession,
            "start": start,
            "end": end,
            "sequence": sequence,
            "length": len(sequence),
        }

    return {
        "accession": accession,
        "start": start,
        "end": end,
        "sequence": "",
        "length": 0,
        "message": "Sequence not available",
    }


@router.get("/external/ensembl/{region}")
async def fetch_ensembl(
    region: str,
    current_user: TokenData = Depends(get_current_user),
):
    parts = region.split(":")
    if len(parts) == 2:
        chrom, coords = parts
        start, end = coords.split("-")
        return {
            "region": region,
            "chromosome": chrom,
            "start": int(start),
            "end": int(end),
            "source": "Ensembl",
            "assembly": "T2T-CHM13v2.0",
        }

    return {"region": region, "source": "Ensembl", "assembly": "T2T-CHM13v2.0"}


@router.get("/external/clinvar/{variant}")
async def fetch_clinvar(
    variant: str,
    current_user: TokenData = Depends(get_current_user),
):
    if variant.startswith("rs"):
        return {
            "variant": variant,
            "clinvar_id": f"CLINVAR:{variant}",
            "significance": "uncertain",
            "conditions": [],
            "source": "ClinVar",
        }

    raise HTTPException(status_code=404, detail="Variant not found")


@router.get("/external/omim/{disease}")
async def fetch_omim(
    disease: str,
    current_user: TokenData = Depends(get_current_user),
):
    return {
        "disease": disease,
        "mim_number": "123456",
        "phenotypes": [],
        "source": "OMIM",
    }


@router.get("/external/dbsnp/{snp_id}")
async def fetch_dbsnp(
    snp_id: str,
    current_user: TokenData = Depends(get_current_user),
):
    if snp_id.startswith("rs"):
        return {
            "snp_id": snp_id,
            "chromosome": "17",
            "position": 41244926,
            "ref_allele": "G",
            "alt_allele": "A",
            "global_minor_allele": "A",
            "global_minor_af": 0.001,
            "source": "dbSNP",
        }

    raise HTTPException(status_code=404, detail="SNP not found")


@router.get("/external/ncbi/assembly")
async def get_assembly_info(current_user: TokenData = Depends(get_current_user)):
    return ncbi_service.get_assembly_info()


@router.get("/external/ncbi/chromosome/{chromosome}")
async def get_chromosome_info(
    chromosome: str,
    current_user: TokenData = Depends(get_current_user),
):
    return ncbi_service.get_chromosome_info(chromosome)


@router.get("/external/ncbi/search")
async def search_ncbi(
    q: str = Query(..., min_length=1),
    current_user: TokenData = Depends(get_current_user),
):
    results = ncbi_service.search_genes(q)
    return {"results": results, "total": len(results)}