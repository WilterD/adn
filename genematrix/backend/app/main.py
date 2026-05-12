from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from contextlib import asynccontextmanager

from app.core.config import settings
from app.api.v1.routes import auth, sequences, analyses, variants, genes, enrichment, hypotheses, external


@asynccontextmanager
async def lifespan(app: FastAPI):
    print(f"Starting {settings.APP_NAME} v{settings.VERSION}")
    yield
    print("Shutting down...")


app = FastAPI(
    title=settings.APP_NAME,
    description="Advanced Genomic Analysis Platform with Spectral Sequence Comparison",
    version=settings.VERSION,
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
    lifespan=lifespan,
)

app.add_middleware(GZipMiddleware, minimum_size=1000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix=settings.API_V1_PREFIX, tags=["Authentication"])
app.include_router(sequences.router, prefix=settings.API_V1_PREFIX, tags=["Sequences"])
app.include_router(analyses.router, prefix=settings.API_V1_PREFIX, tags=["Analyses"])
app.include_router(variants.router, prefix=settings.API_V1_PREFIX, tags=["Variants"])
app.include_router(genes.router, prefix=settings.API_V1_PREFIX, tags=["Genes"])
app.include_router(enrichment.router, prefix=settings.API_V1_PREFIX, tags=["Enrichment"])
app.include_router(hypotheses.router, prefix=settings.API_V1_PREFIX, tags=["Hypotheses"])
app.include_router(external.router, prefix=settings.API_V1_PREFIX, tags=["External"])


@app.get("/")
async def root():
    return {
        "name": settings.APP_NAME,
        "version": settings.VERSION,
        "status": "online",
        "reference_genome": settings.REFERENCE_GENOME_NAME,
    }


@app.get("/health")
async def health_check():
    return {"status": "healthy", "version": settings.VERSION}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)