from pydantic_settings import BaseSettings
from functools import lru_cache
from typing import List


class Settings(BaseSettings):
    APP_NAME: str = "GeneMatrix"
    VERSION: str = "1.0.0"
    API_V1_PREFIX: str = "/api/v1"
    DEBUG: bool = True

    DATABASE_URL: str = "postgresql+asyncpg://postgres:postgres@localhost:5432/genematrix"
    MONGO_URL: str = "mongodb://localhost:27017"
    MONGO_DB: str = "genematrix"
    REDIS_URL: str = "redis://localhost:6379"

    NEO4J_URI: str = "bolt://localhost:7687"
    NEO4J_USER: str = "neo4j"
    NEO4J_PASSWORD: str = "password"

    SECRET_KEY: str = "your-secret-key-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7

    REFERENCE_GENOME_PATH: str = "/opt/lampp/htdocs/adn/ncbi_dataset/data"
    REFERENCE_GENOME_NAME: str = "T2T-CHM13v2.0"

    SPECTRAL_DIMENSION: int = 256
    SPECTRAL_TRIAD: List[int] = [37, 41, 43]
    SPECTRAL_TOLERANCE: float = 1e-9
    SPECTRAL_MAX_ITERATIONS: int = 100

    MAX_UPLOAD_SIZE: int = 500 * 1024 * 1024
    ALLOWED_EXTENSIONS: List[str] = [".fasta", ".fa", ".fna", ".gb", ".gbff", ".fastq", ".fq", ".vcf", ".vcf.gz"]

    CORS_ORIGINS: List[str] = ["http://localhost:3000", "http://localhost:5173", "http://localhost:8000"]

    class Config:
        env_file = ".env"
        case_sensitive = True


@lru_cache()
def get_settings() -> Settings:
    return Settings()


settings = get_settings()