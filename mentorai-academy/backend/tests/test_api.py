"""Automated tests for Stage 2 FastAPI health and JWT authentication."""

from datetime import datetime, timedelta, timezone
from fastapi.testclient import TestClient
import jwt

from app.config import Settings, get_settings
from app.main import app

TEST_JWT_SECRET = "test-super-secret-jwt-key-for-mentorai-32chars"


def override_test_settings() -> Settings:
    return Settings(
        app_env="test",
        frontend_origin="http://localhost:5173",
        supabase_url="https://example.supabase.co",
        supabase_jwt_secret=TEST_JWT_SECRET,
    )


def make_token(sub: str = "user-123", expired: bool = False) -> str:
    now = datetime.now(timezone.utc)
    exp = now - timedelta(minutes=5) if expired else now + timedelta(minutes=30)
    payload = {
        "sub": sub,
        "aud": "authenticated",
        "role": "authenticated",
        "email": "learner@example.com",
        "user_metadata": {"full_name": "Priya Sharma"},
        "exp": exp,
    }
    return jwt.encode(payload, TEST_JWT_SECRET, algorithm="HS256")


def test_health_endpoint_returns_ok():
    app.dependency_overrides[get_settings] = override_test_settings
    client = TestClient(app)

    response = client.get("/api/health")
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert body["service"] == "mentorai-academy-api"
    assert body["supabase_configured"] is True

    app.dependency_overrides.clear()


def test_me_requires_authentication():
    app.dependency_overrides[get_settings] = override_test_settings
    client = TestClient(app)

    response = client.get("/api/me")
    assert response.status_code == 401

    app.dependency_overrides.clear()


def test_me_rejects_expired_or_invalid_token():
    app.dependency_overrides[get_settings] = override_test_settings
    client = TestClient(app)

    expired_token = make_token(expired=True)
    res_expired = client.get(
        "/api/me", headers={"Authorization": f"Bearer {expired_token}"}
    )
    assert res_expired.status_code == 401
    assert "expired" in res_expired.json()["detail"].lower()

    res_bad = client.get("/api/me", headers={"Authorization": "Bearer invalid.jwt.token"})
    assert res_bad.status_code == 401

    app.dependency_overrides.clear()


def test_me_accepts_valid_supabase_jwt():
    app.dependency_overrides[get_settings] = override_test_settings
    client = TestClient(app)

    token = make_token(sub="supabase-uuid-001")
    response = client.get("/api/me", headers={"Authorization": f"Bearer {token}"})
    assert response.status_code == 200
    data = response.json()
    assert data["user_id"] == "supabase-uuid-001"
    assert data["email"] == "learner@example.com"
    assert data["full_name"] == "Priya Sharma"

    app.dependency_overrides.clear()
