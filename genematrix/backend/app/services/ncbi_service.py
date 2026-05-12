import os
import json
from typing import Optional, Dict, List
from pathlib import Path
from app.core.config import settings


class NCBIDataService:
    def __init__(self, data_path: Optional[str] = None):
        self.data_path = data_path or settings.REFERENCE_GENOME_PATH

    def get_assembly_info(self) -> Dict:
        report_path = os.path.join(self.data_path, "assembly_data_report.jsonl")
        if os.path.exists(report_path):
            with open(report_path, 'r') as f:
                for line in f:
                    data = json.loads(line)
                    if data.get("assembly_level") == "Chromosome":
                        return data
        return {
            "assembly_name": "T2T-CHM13v2.0",
            "assembly_level": "Chromosome",
            "total_length": 3123581469,
            "chromosomes": 24,
            "message": "Mock assembly info"
        }

    def get_genome_sequence(self, chromosome: str, start: int = 0, end: int = 1000) -> Optional[str]:
        fna_path = os.path.join(self.data_path, "GCA_009914755.4", "GCA_009914755.4_T2T-CHM13v2.0_genomic.fna")
        if os.path.exists(fna_path):
            with open(fna_path, 'r') as f:
                in_sequence = False
                sequence_parts = []
                current_chrom = None

                for line in f:
                    if line.startswith('>'):
                        header = line[1:].strip()
                        parts = header.split()
                        current_chrom = parts[0]
                        in_sequence = current_chrom == chromosome or chromosome == f"chr{current_chrom}"
                        if in_sequence:
                            break
                    elif in_sequence:
                        sequence_parts.append(line.strip())

                if in_sequence and sequence_parts:
                    full_seq = "".join(sequence_parts)
                    start_idx = max(0, start)
                    end_idx = min(len(full_seq), end)
                    return full_seq[start_idx:end_idx]

        return None

    def search_genes(self, query: str) -> List[Dict]:
        mock_genes = {
            "BRCA1": {"symbol": "BRCA1", "name": "BRCA1 DNA Repair Associated", "location": "17q21.31"},
            "BRCA2": {"symbol": "BRCA2", "name": "BRCA2 DNA Repair Associated", "location": "13q12.3"},
            "TP53": {"symbol": "TP53", "name": "Tumor Protein P53", "location": "17p13.1"},
            "EGFR": {"symbol": "EGFR", "name": "Epidermal Growth Factor Receptor", "location": "7p11.2"},
            "MYC": {"symbol": "MYC", "name": "MYC Proto-Oncogene", "location": "8q24.21"},
        }

        query_upper = query.upper()
        results = [g for k, g in mock_genes.items() if query_upper in k or query_upper in g["name"].upper()]
        return results

    def get_chromosome_info(self, chromosome: str) -> Dict:
        chrom_lengths = {
            "1": 248387328, "2": 242696752, "3": 197656098, "4": 191596063,
            "5": 180667045, "6": 170698741, "7": 159345973, "8": 145138636,
            "9": 138627543, "10": 133041421, "11": 135086622, "12": 133275309,
            "13": 114518338, "14": 106639480, "15": 101492191, "16": 90232763,
            "17": 83257641, "18": 80373285, "19": 58617672, "20": 64444167,
            "21": 46704983, "22": 50818468, "X": 154893754, "Y": 62094444,
            "MT": 16569,
        }

        chrom_num = chromosome.replace("chr", "").replace("Chr", "")
        length = chrom_lengths.get(chrom_num, 0)

        return {
            "chromosome": chromosome,
            "length": length,
            "source": "T2T-CHM13v2.0",
            "available": length > 0,
        }


ncbi_service = NCBIDataService()