from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel


class Sequence(BaseModel):
    id: str
    name: str
    type: str
    sequence: str
    length: int
    gc_content: Optional[float] = None
    created_at: datetime
    created_by: Optional[str] = None


class SequenceCreate(BaseModel):
    name: str
    type: str
    sequence: str


class SequenceResponse(BaseModel):
    id: str
    name: str
    type: str
    sequence: str
    length: int
    gc_content: Optional[float] = None
    created_at: datetime


class SequenceValidation(BaseModel):
    valid: bool
    errors: List[str]
    length: int
    gc_content: float