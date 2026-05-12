import pytest
import numpy as np
from app.algorithms.spectral_analyzer import SpectralSequenceAnalyzer, spectral_analyzer


class TestSpectralAnalyzer:
    def setup_method(self):
        self.analyzer = SpectralSequenceAnalyzer(
            dimension=64,
            triad=(5, 7, 9),
            tolerance=1e-6,
            max_iterations=50,
            top_k=5,
        )

    def test_ingest_returns_matrix(self):
        sequence = "ATCGATCG" * 8
        M = self.analyzer.ingest(sequence, dimension=64)
        assert M.shape == (64, 64)
        assert M.dtype == np.float64

    def test_ingest_empty_sequence(self):
        M = self.analyzer.ingest("", dimension=64)
        assert M.shape == (64, 64)
        assert np.all(M == 0)

    def test_build_complete_graph(self):
        K = self.analyzer.build_complete_graph(5)
        assert K.shape == (5, 5)
        assert np.all(np.diag(K) == 0)
        assert np.all(K[np.triu_indices(5, k=1)] == 1)
        assert np.all(K[np.tril_indices(5, k=-1)] == 1)

    def test_entangle_modifies_matrix(self):
        sequence = "ATCG" * 16
        M = self.analyzer.ingest(sequence, dimension=64)
        M_entangled = self.analyzer.entangle(M)

        assert M_entangled.shape == M.shape
        assert not np.allclose(M, M_entangled)

    def test_collapse_asa_converges(self):
        sequence = "ATCG" * 32
        M = self.analyzer.ingest(sequence)
        M_entangled = self.analyzer.entangle(M)
        result = self.analyzer.collapse_asa(M_entangled)

        assert isinstance(result.converged, bool)
        assert result.iterations > 0
        assert len(result.eigenvalues) > 0
        assert isinstance(result.metrics, dict)

    def test_metrics_has_required_fields(self):
        sequence = "ATCG" * 20
        M = self.analyzer.ingest(sequence)
        M_entangled = self.analyzer.entangle(M)
        result = self.analyzer.collapse_asa(M_entangled)

        metrics = result.metrics
        assert "lambda_max" in metrics
        assert "lambda_min" in metrics
        assert "spectral_entropy" in metrics
        assert "spectral_dispersion" in metrics
        assert "top_eigenvalues" in metrics

    def test_compare_sequences_returns_dict(self):
        seq1 = "ATCGATCG" * 16
        seq2 = "ATCGATCG" * 16

        result = self.analyzer.compare_sequences(seq1, seq2)

        assert "similarity_score" in result
        assert "converged" in result
        assert "iterations" in result
        assert "metrics1" in result
        assert "metrics2" in result
        assert "divergent_regions" in result

    def test_identical_sequences_high_similarity(self):
        seq = "A" * 100 + "T" * 100 + "C" * 100 + "G" * 100
        result = self.analyzer.compare_sequences(seq, seq)
        assert result["similarity_score"] > 0.99

    def test_different_sequences_different_scores(self):
        seq1 = "A" * 400
        seq2 = "CCCC" * 100
        result = self.analyzer.compare_sequences(seq1, seq2)
        assert 0.0 <= result["similarity_score"] <= 1.0
        assert isinstance(result["converged"], bool)

    def test_analyze_sequence_returns_full_dict(self):
        sequence = "ATCG" * 50
        result = self.analyzer.analyze_sequence(sequence)

        assert "sequence_length" in result
        assert result["sequence_length"] == len(sequence)
        assert "converged" in result
        assert "iterations" in result
        assert "delta_final" in result
        assert "metrics" in result


class TestSpectralAnalyzerGlobal:
    def test_global_instance_exists(self):
        assert spectral_analyzer is not None
        assert isinstance(spectral_analyzer, SpectralSequenceAnalyzer)

    def test_default_parameters(self):
        assert spectral_analyzer.dimension == 256
        assert spectral_analyzer.triad == (37, 41, 43)
        assert spectral_analyzer.tolerance == 1e-9
        assert spectral_analyzer.max_iterations == 100