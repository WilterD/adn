import pytest
from fastapi.testclient import TestClient


@pytest.fixture
def client():
    from app.main import app
    return TestClient(app)


@pytest.fixture
def auth_headers(client):
    client.post("/api/v1/register", json={
        "email": "test@example.com",
        "password": "testpass123",
        "name": "Test User"
    })
    response = client.post("/api/v1/login", json={
        "email": "test@example.com",
        "password": "testpass123"
    })
    token = response.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


class TestHealthEndpoints:
    def test_root(self, client):
        response = client.get("/")
        assert response.status_code == 200
        data = response.json()
        assert "name" in data
        assert "version" in data

    def test_health(self, client):
        response = client.get("/health")
        assert response.status_code == 200
        assert response.json()["status"] == "healthy"


class TestAuthEndpoints:
    def test_register(self, client):
        response = client.post("/api/v1/register", json={
            "email": "newuser@example.com",
            "password": "password123",
            "name": "New User"
        })
        assert response.status_code == 200
        data = response.json()
        assert "id" in data
        assert data["email"] == "newuser@example.com"

    def test_login(self, client):
        client.post("/api/v1/register", json={
            "email": "login@example.com",
            "password": "password123",
            "name": "Login User"
        })
        response = client.post("/api/v1/login", json={
            "email": "login@example.com",
            "password": "password123"
        })
        assert response.status_code == 200
        data = response.json()
        assert "access_token" in data
        assert "refresh_token" in data

    def test_login_invalid_credentials(self, client):
        response = client.post("/api/v1/login", json={
            "email": "nonexistent@example.com",
            "password": "wrongpass"
        })
        assert response.status_code == 401


class TestSequenceEndpoints:
    def test_upload_sequence(self, client, auth_headers):
        response = client.post(
            "/api/v1/sequences/upload",
            headers=auth_headers,
            data={
                "name": "Test Sequence",
                "format": "fasta",
                "sequence": "ATCGATCGATCG"
            }
        )
        assert response.status_code == 200
        data = response.json()
        assert data["name"] == "Test Sequence"
        assert data["length"] == 12

    def test_list_sequences(self, client, auth_headers):
        response = client.get("/api/v1/sequences", headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        assert "sequences" in data
        assert "total" in data

    def test_compare_sequences(self, client, auth_headers):
        response = client.post(
            "/api/v1/sequences/compare",
            headers=auth_headers,
            json={
                "sequence1": "ATCGATCGATCG" * 10,
                "sequence2": "ATCGATCGATCG" * 10
            }
        )
        assert response.status_code == 200
        data = response.json()
        assert "similarity_score" in data
        assert "converged" in data


class TestAnalysisEndpoints:
    def test_create_analysis(self, client, auth_headers):
        response = client.post(
            "/api/v1/analyses",
            headers=auth_headers,
            json={"name": "Test Analysis", "type": "variant"}
        )
        assert response.status_code == 200
        data = response.json()
        assert data["name"] == "Test Analysis"

    def test_list_analyses(self, client, auth_headers):
        response = client.get("/api/v1/analyses", headers=auth_headers)
        assert response.status_code == 200

    def test_run_analysis(self, client, auth_headers):
        create_resp = client.post(
            "/api/v1/analyses",
            headers=auth_headers,
            json={"name": "Run Test", "type": "variant"}
        )
        analysis_id = create_resp.json()["id"]

        response = client.post(
            f"/api/v1/analyses/{analysis_id}/run",
            headers=auth_headers
        )
        assert response.status_code == 200


class TestGeneEndpoints:
    def test_get_gene(self, client, auth_headers):
        response = client.get("/api/v1/genes/BRCA1", headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        assert data["symbol"] == "BRCA1"

    def test_search_genes(self, client, auth_headers):
        response = client.get("/api/v1/genes/search?q=BRCA", headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        assert "results" in data


class TestExternalEndpoints:
    def test_genbank_accession(self, client, auth_headers):
        response = client.get("/api/v1/external/genbank/NC_000001", headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        assert "accession" in data

    def test_ensembl_region(self, client, auth_headers):
        response = client.get("/api/v1/external/ensembl/17:41000000-42000000", headers=auth_headers)
        assert response.status_code == 200

    def test_ncbi_assembly(self, client, auth_headers):
        response = client.get("/api/v1/external/ncbi/assembly", headers=auth_headers)
        assert response.status_code == 200