from typing import Optional, List, Dict, Any
from datetime import datetime
import uuid
import json

from app.services.database import db
from app.api.v1.middleware.deps import get_password_hash, verify_password


class UserRepository:
    @staticmethod
    def create(email: str, name: str, password: str) -> Dict:
        user_id = f"user_{uuid.uuid4().hex[:8]}"
        data = {
            "id": user_id,
            "email": email,
            "name": name,
            "hashed_password": get_password_hash(password),
            "created_at": datetime.utcnow().isoformat(),
            "is_active": 1
        }
        db.insert("users", data)
        return {"id": user_id, "email": email, "name": name, "created_at": datetime.utcnow()}

    @staticmethod
    def get_by_email(email: str) -> Optional[Dict]:
        return db.fetch_one("SELECT * FROM users WHERE email = ?", (email,))

    @staticmethod
    def get_by_id(user_id: str) -> Optional[Dict]:
        return db.fetch_one("SELECT * FROM users WHERE id = ?", (user_id,))

    @staticmethod
    def authenticate(email: str, password: str) -> Optional[Dict]:
        user = UserRepository.get_by_email(email)
        if not user:
            return None
        if not verify_password(password, user["hashed_password"]):
            return None
        return user


class SequenceRepository:
    @staticmethod
    def create(name: str, seq_type: str, sequence: str, user_id: Optional[str] = None) -> Dict:
        seq_id = uuid.uuid4().hex
        gc_content = SequenceRepository._calculate_gc(sequence)
        data = {
            "id": seq_id,
            "name": name,
            "type": seq_type.upper(),
            "sequence": sequence.upper(),
            "length": len(sequence),
            "gc_content": gc_content,
            "created_at": datetime.utcnow().isoformat(),
            "created_by": user_id
        }
        db.insert("sequences", data)
        data["created_at"] = datetime.utcnow()
        return data

    @staticmethod
    def get_by_id(seq_id: str) -> Optional[Dict]:
        row = db.fetch_one("SELECT * FROM sequences WHERE id = ?", (seq_id,))
        if row:
            row["created_at"] = datetime.fromisoformat(row["created_at"])
        return row

    @staticmethod
    def list_all(skip: int = 0, limit: int = 50) -> List[Dict]:
        rows = db.fetch_all(
            "SELECT * FROM sequences ORDER BY created_at DESC LIMIT ? OFFSET ?",
            (limit, skip)
        )
        for row in rows:
            row["created_at"] = datetime.fromisoformat(row["created_at"])
        return rows

    @staticmethod
    def count() -> int:
        row = db.fetch_one("SELECT COUNT(*) as count FROM sequences")
        return row["count"] if row else 0

    @staticmethod
    def delete(seq_id: str) -> bool:
        return db.delete("sequences", seq_id)

    @staticmethod
    def _calculate_gc(sequence: str) -> float:
        if not sequence:
            return 0.0
        gc = sum(1 for c in sequence.upper() if c in "GC")
        return round(gc / len(sequence) * 100, 2)


class AnalysisRepository:
    @staticmethod
    def create(name: str, reference: str, analysis_type: str, user_id: Optional[str] = None, config: Dict = None) -> Dict:
        analysis_id = uuid.uuid4().hex
        data = {
            "id": analysis_id,
            "name": name,
            "reference": reference,
            "type": analysis_type,
            "status": "created",
            "created_at": datetime.utcnow().isoformat(),
            "completed_at": None,
            "created_by": user_id,
            "config": json.dumps(config or {})
        }
        db.insert("analyses", data)
        data["created_at"] = datetime.utcnow()
        data.pop("config", None)
        return data

    @staticmethod
    def get_by_id(analysis_id: str) -> Optional[Dict]:
        row = db.fetch_one("SELECT * FROM analyses WHERE id = ?", (analysis_id,))
        if row:
            row["created_at"] = datetime.fromisoformat(row["created_at"])
            if row.get("completed_at"):
                row["completed_at"] = datetime.fromisoformat(row["completed_at"])
            if row.get("config"):
                row["config"] = json.loads(row["config"])
        return row

    @staticmethod
    def list_all(skip: int = 0, limit: int = 50) -> List[Dict]:
        rows = db.fetch_all(
            "SELECT * FROM analyses ORDER BY created_at DESC LIMIT ? OFFSET ?",
            (limit, skip)
        )
        for row in rows:
            row["created_at"] = datetime.fromisoformat(row["created_at"])
            if row.get("completed_at"):
                row["completed_at"] = datetime.fromisoformat(row["completed_at"])
            if row.get("config"):
                row["config"] = json.loads(row["config"])
        return rows

    @staticmethod
    def count() -> int:
        row = db.fetch_one("SELECT COUNT(*) as count FROM analyses")
        return row["count"] if row else 0

    @staticmethod
    def update_status(analysis_id: str, status: str) -> bool:
        data = {"status": status}
        if status == "completed":
            data["completed_at"] = datetime.utcnow().isoformat()
        return db.update("analyses", analysis_id, data)

    @staticmethod
    def delete(analysis_id: str) -> bool:
        db.execute("DELETE FROM variants WHERE analysis_id = ?", (analysis_id,))
        db.execute("DELETE FROM hypotheses WHERE analysis_id = ?", (analysis_id,))
        return db.delete("analyses", analysis_id)


class VariantRepository:
    @staticmethod
    def create(analysis_id: str, chromosome: str, position: int, ref: str, alt: str, var_type: str, impact: str = "MODIFIER") -> Dict:
        variant_id = uuid.uuid4().hex
        data = {
            "id": variant_id,
            "analysis_id": analysis_id,
            "chromosome": chromosome,
            "position": position,
            "ref": ref,
            "alt": alt,
            "type": var_type,
            "impact": impact,
            "created_at": datetime.utcnow().isoformat()
        }
        db.insert("variants", data)
        data["created_at"] = datetime.utcnow()
        return data

    @staticmethod
    def get_by_id(variant_id: str) -> Optional[Dict]:
        return db.fetch_one("SELECT * FROM variants WHERE id = ?", (variant_id,))

    @staticmethod
    def list_by_analysis(analysis_id: str, skip: int = 0, limit: int = 50) -> List[Dict]:
        return db.fetch_all(
            "SELECT * FROM variants WHERE analysis_id = ? ORDER BY chromosome, position LIMIT ? OFFSET ?",
            (analysis_id, limit, skip)
        )

    @staticmethod
    def count_by_analysis(analysis_id: str) -> int:
        row = db.fetch_one("SELECT COUNT(*) as count FROM variants WHERE analysis_id = ?", (analysis_id,))
        return row["count"] if row else 0

    @staticmethod
    def batch_create(analysis_id: str, variants: List[Dict]) -> int:
        count = 0
        for v in variants:
            VariantRepository.create(
                analysis_id=analysis_id,
                chromosome=v.get("chromosome", "1"),
                position=v.get("position", 0),
                ref=v.get("ref", ""),
                alt=v.get("alt", ""),
                var_type=v.get("type", "SNP"),
                impact=v.get("impact", "MODIFIER")
            )
            count += 1
        return count


class HypothesisRepository:
    @staticmethod
    def create(analysis_id: str, hypothesis_type: str, title: str, description: str, confidence: float, variants: List[str], evidence: List[Dict]) -> Dict:
        hyp_id = uuid.uuid4().hex
        data = {
            "id": hyp_id,
            "analysis_id": analysis_id,
            "type": hypothesis_type,
            "title": title,
            "description": description,
            "confidence": confidence,
            "variants": json.dumps(variants),
            "evidence": json.dumps(evidence),
            "created_at": datetime.utcnow().isoformat()
        }
        db.insert("hypotheses", data)
        data["created_at"] = datetime.utcnow()
        data.pop("variants", None)
        data.pop("evidence", None)
        return data

    @staticmethod
    def get_by_id(hyp_id: str) -> Optional[Dict]:
        row = db.fetch_one("SELECT * FROM hypotheses WHERE id = ?", (hyp_id,))
        if row:
            row["created_at"] = datetime.fromisoformat(row["created_at"])
            if row.get("variants"):
                row["variants"] = json.loads(row["variants"])
            if row.get("evidence"):
                row["evidence"] = json.loads(row["evidence"])
        return row

    @staticmethod
    def list_by_analysis(analysis_id: Optional[str] = None) -> List[Dict]:
        if analysis_id:
            rows = db.fetch_all("SELECT * FROM hypotheses WHERE analysis_id = ? ORDER BY created_at DESC", (analysis_id,))
        else:
            rows = db.fetch_all("SELECT * FROM hypotheses ORDER BY created_at DESC")
        for row in rows:
            row["created_at"] = datetime.fromisoformat(row["created_at"])
            if row.get("variants"):
                row["variants"] = json.loads(row["variants"])
            if row.get("evidence"):
                row["evidence"] = json.loads(row["evidence"])
        return rows

    @staticmethod
    def count() -> int:
        row = db.fetch_one("SELECT COUNT(*) as count FROM hypotheses")
        return row["count"] if row else 0