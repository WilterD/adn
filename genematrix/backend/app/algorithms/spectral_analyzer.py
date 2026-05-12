import numpy as np
from typing import Dict, List, Tuple, Optional
from dataclasses import dataclass


@dataclass
class SpectralResult:
    converged: bool
    iterations: int
    delta_final: float
    eigenvalues: np.ndarray
    metrics: Dict
    matrix_final: Optional[np.ndarray] = None


class SpectralSequenceAnalyzer:
    """
    Implementación del Algoritmo de Análisis Espectral de Nieves Rivas
    para comparación de secuencias genéticas.

    Basado en:
    - Entrelazado GHEDN con grafos completos K_m (triada {37, 41, 43})
    - Colapso ASA (Auto-Similaridad Asintótica)
    - Convergencia cuando |Tr(A_sym²) - Tr(A_asym²)| < ε
    """

    def __init__(
        self,
        dimension: int = 256,
        triad: Tuple[int, int, int] = (37, 41, 43),
        tolerance: float = 1e-9,
        max_iterations: int = 100,
        top_k: int = 10,
    ):
        self.dimension = dimension
        self.triad = triad
        self.tolerance = tolerance
        self.max_iterations = max_iterations
        self.top_k = top_k
        self.delta = 1e-100

    def ingest(self, sequence: str, dimension: Optional[int] = None) -> np.ndarray:
        """
        Fase 1: Convertir secuencia a matriz espectral M ∈ ℝ^(d×d)

        M_ij = b_{i mod k} / 255                    si i = j
        M_ij = (b_{i mod k} * 256 + b_{j mod k}) mod 256 / 255  si i ≠ j

        donde b_i son los bytes de la secuencia
        """
        d = dimension or self.dimension
        seq_bytes = sequence.upper().encode('utf-8')
        k = len(seq_bytes)

        if k == 0:
            return np.zeros((d, d))

        M = np.zeros((d, d), dtype=np.float64)

        for i in range(d):
            for j in range(d):
                if i == j:
                    M[i, j] = seq_bytes[i % k] / 255.0
                else:
                    M[i, j] = ((seq_bytes[i % k] * 256 + seq_bytes[j % k]) % 256) / 255.0

        return M

    def build_complete_graph(self, m: int) -> np.ndarray:
        """
        Fase 2: Construir matriz de adyacencia del grafo completo K_m

        K_ij = 0 si i = j
        K_ij = 1 si i ≠ j
        """
        return np.ones((m, m)) - np.eye(m)

    def entangle(self, M: np.ndarray, triad: Optional[Tuple[int, int, int]] = None) -> np.ndarray:
        """
        Fase 3: Entrelazado Espectral con tríada GHEDN {K_37, K_41, K_43}

        Φ(M)_{ij} = M_{ij} + (λmax(K_m) / m) * K_m[i mod m, j mod m]

        donde λmax(K_m) = m - 1
        """
        triad = triad or self.triad
        M_result = M.copy()

        for m in triad:
            K = self.build_complete_graph(m)
            lambda_max = m - 1
            weight = lambda_max / m

            M_entangled = np.zeros_like(M_result)

            for i in range(M_result.shape[0]):
                for j in range(M_result.shape[1]):
                    M_entangled[i, j] = M_result[i, j] + weight * K[i % m, j % m]

            M_result = M_entangled

        return M_result

    def collapse_asa(self, M: np.ndarray) -> SpectralResult:
        """
        Fase 4: Colapso ASA (Auto-Similaridad Asintótica)

        Converge cuando |Tr(A_sym²) - Tr(A_asym²)| < ε

        Iteración:
        - A_sym = (A + A^T) / 2
        - A_asym = (A - A^T) / 2
        - r = Tr(A_sym²) / (Tr(A_sym²) + |Tr(A_asym²)| + δ)
        - α = 0.3 * (0.5 - r)
        - A_new = (0.5 + α) * A_sym + (0.5 - α) * A_asym
        """
        A = M.copy()
        hits = []

        for iteration in range(self.max_iterations):
            A_sym = (A + A.T) / 2
            A_asym = (A - A.T) / 2

            energy_sym = np.trace(A_sym @ A_sym.T)
            energy_asym = np.trace(A_asym @ A_asym.T)

            delta_energy = abs(energy_sym - energy_asym)
            hits.append(delta_energy)

            if delta_energy < self.tolerance:
                eigenvalues = np.linalg.eigvalsh(A_sym)
                metrics = self.metrics(eigenvalues)

                return SpectralResult(
                    converged=True,
                    iterations=len(hits),
                    delta_final=delta_energy,
                    eigenvalues=eigenvalues,
                    metrics=metrics,
                    matrix_final=A_sym,
                )

            r = energy_sym / (energy_sym + abs(energy_asym) + self.delta)
            alpha = 0.3 * (0.5 - r)

            A = (0.5 + alpha) * A_sym + (0.5 - alpha) * A_asym

        eigenvalues = np.linalg.eigvalsh(A)
        metrics = self.metrics(eigenvalues)

        return SpectralResult(
            converged=False,
            iterations=self.max_iterations,
            delta_final=delta_energy,
            eigenvalues=eigenvalues,
            metrics=metrics,
            matrix_final=A,
        )

    def metrics(self, eigenvalues: np.ndarray, top_k: Optional[int] = None) -> Dict:
        """
        Fase 5: Extraer métricas espectrales

        Métricas:
        - λmax: máximo autovalor absoluto
        - λmin: mínimo autovalor absoluto
        - Entropía espectral: H = -Σ p_i * log2(p_i)
        - Dispersión espectral: σ = sqrt(Σ(λ_i - λ̄)² / (k-1))
        """
        k = top_k or self.top_k
        sorted_eigenvalues = np.sort(np.abs(eigenvalues))[::-1]
        top_k_values = sorted_eigenvalues[:min(k, len(sorted_eigenvalues))]

        T = np.sum(top_k_values) + 1e-100
        p = top_k_values / T

        entropy = -np.sum(p * np.log2(p + 1e-100))

        mean_lambda = np.mean(top_k_values)
        variance = np.var(top_k_values)
        std_dev = np.sqrt(variance)

        return {
            "lambda_max": float(np.max(np.abs(eigenvalues))),
            "lambda_min": float(np.min(np.abs(eigenvalues))),
            "spectral_entropy": float(entropy),
            "spectral_dispersion": float(std_dev),
            "top_eigenvalues": [float(v) for v in top_k_values],
            "total_eigenvalues": len(eigenvalues),
        }

    def compare_sequences(self, seq1: str, seq2: str) -> Dict:
        """
        Comparar dos secuencias usando análisis espectral

        Retorna:
        - similarity_score: coseno entre vectores de autovalores
        - converged: si ambos colapsos convercieron
        - iterations: número de iteraciones
        - metrics1, metrics2: métricas espectrales de cada secuencia
        - divergent_regions: regiones con diferencias
        """
        M1 = self.ingest(seq1)
        M2 = self.ingest(seq2)

        M1_entangled = self.entangle(M1)
        M2_entangled = self.entangle(M2)

        result1 = self.collapse_asa(M1_entangled)
        result2 = self.collapse_asa(M2_entangled)

        metrics1 = result1.metrics
        metrics2 = result2.metrics

        similarity = self._calculate_similarity(metrics1, metrics2)
        divergent_regions = self._find_divergent_regions(seq1, seq2)

        return {
            "similarity_score": similarity,
            "converged": result1.converged and result2.converged,
            "iterations": max(result1.iterations, result2.iterations),
            "metrics1": metrics1,
            "metrics2": metrics2,
            "divergent_regions": divergent_regions,
        }

    def _calculate_similarity(self, m1: Dict, m2: Dict) -> float:
        """Calcular similitud espectral usando coseno entre top-k autovalores"""
        eig1 = np.array(m1["top_eigenvalues"])
        eig2 = np.array(m2["top_eigenvalues"])

        min_len = min(len(eig1), len(eig2))
        if min_len == 0:
            return 0.0

        eig1 = eig1[:min_len]
        eig2 = eig2[:min_len]

        cosine_sim = np.dot(eig1, eig2) / (np.linalg.norm(eig1) * np.linalg.norm(eig2) + 1e-100)
        return float(cosine_sim)

    def _find_divergent_regions(self, seq1: str, seq2: str) -> List[str]:
        """Encontrar regiones divergentes entre dos secuencias"""
        regions = []
        s1 = seq1.upper().replace(' ', '').replace('\n', '')
        s2 = seq2.upper().replace(' ', '').replace('\n', '')

        min_len = min(len(s1), len(s2))

        i = 0
        current_diff_start = None
        current_diff_type = None

        while i < min_len:
            if s1[i] != s2[i]:
                if current_diff_start is None:
                    current_diff_start = i
                    current_diff_type = f"{s1[i]}→{s2[i]}"
                elif f"{s1[i]}→{s2[i]}" != current_diff_type:
                    length = i - current_diff_start
                    regions.append(f"position {current_diff_start}: {current_diff_type} (length {length})")
                    current_diff_start = i
                    current_diff_type = f"{s1[i]}→{s2[i]}"
            else:
                if current_diff_start is not None:
                    length = i - current_diff_start
                    regions.append(f"position {current_diff_start}: {current_diff_type} (length {length})")
                    current_diff_start = None

            i += 1

        if current_diff_start is not None:
            length = len(s1) - current_diff_start
            regions.append(f"position {current_diff_start}: {current_diff_type} (length {length})")

        return regions

    def analyze_sequence(self, sequence: str) -> Dict:
        """
        Análisis completo de una secuencia

        1. Ingesta → Matriz
        2. Entrelazado GHEDN
        3. Colapso ASA
        4. Extracción de métricas
        """
        M = self.ingest(sequence)
        M_entangled = self.entangle(M)
        result = self.collapse_asa(M_entangled)

        return {
            "sequence_length": len(sequence),
            "converged": result.converged,
            "iterations": result.iterations,
            "delta_final": result.delta_final,
            "metrics": result.metrics,
        }


spectral_analyzer = SpectralSequenceAnalyzer()