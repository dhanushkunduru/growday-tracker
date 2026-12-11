"""Automated tests for Stage 4 AI Communication Coach endpoint and error handling."""

from fastapi.testclient import TestClient

from app.config import Settings, get_settings
from app.main import app, get_coach_provider
from app.schemas import CoachAnalyzeRequest, CoachAnalyzeResponse
from app.services.ai_coach import AICoachProviderError, BaseCoachProvider


class FakeCoachProvider(BaseCoachProvider):
    async def analyze(self, payload: CoachAnalyzeRequest) -> CoachAnalyzeResponse:
        return CoachAnalyzeResponse(
            original_sentence=payload.sentence,
            tone_assessment="May sound impatient.",
            negative_impression_reason="Asking 'why again' can discourage questions.",
            professional_alternative="I explained this earlier, so let me walk through it once more.",
            polite_alternative="Happy to go over this step again together.",
            confident_respectful_alternative="Let me clarify the key step so everything is clear.",
            grammar_corrections="Grammar is accurate.",
            communication_lesson="Acknowledge questions calmly before re-explaining.",
            practice_question="Rewrite: 'This is basic, you should know it.'",
            mistake_category="impatient_phrasing",
        )


class FailingCoachProvider(BaseCoachProvider):
    async def analyze(self, payload: CoachAnalyzeRequest) -> CoachAnalyzeResponse:
        raise AICoachProviderError("Gemini API key is not configured.")


def dev_settings() -> Settings:
    return Settings(
        app_env="development",
        frontend_origin="http://localhost:5173",
        supabase_url="",
        supabase_jwt_secret="",
    )


def test_coach_analyze_returns_all_9_fields():
    app.dependency_overrides[get_settings] = dev_settings
    app.dependency_overrides[get_coach_provider] = lambda: FakeCoachProvider()
    client = TestClient(app)

    response = client.post(
        "/api/coach/analyze",
        json={
            "sentence": "I already told you this. Why are you asking again?",
            "context": "Helping a student",
            "recurring_mistakes": ["impatient_phrasing"],
        },
    )
    assert response.status_code == 200
    data = response.json()
    assert data["original_sentence"] == "I already told you this. Why are you asking again?"
    assert data["professional_alternative"]
    assert data["polite_alternative"]
    assert data["confident_respectful_alternative"]
    assert data["practice_question"]
    assert data["mistake_category"] == "impatient_phrasing"

    app.dependency_overrides.clear()


def test_coach_analyze_validates_short_input():
    app.dependency_overrides[get_settings] = dev_settings
    app.dependency_overrides[get_coach_provider] = lambda: FakeCoachProvider()
    client = TestClient(app)

    response = client.post("/api/coach/analyze", json={"sentence": "a"})
    assert response.status_code == 422

    app.dependency_overrides.clear()


def test_coach_analyze_handles_provider_failure_gracefully():
    app.dependency_overrides[get_settings] = dev_settings
    app.dependency_overrides[get_coach_provider] = lambda: FailingCoachProvider()
    client = TestClient(app)

    response = client.post(
        "/api/coach/analyze",
        json={"sentence": "Send the file now."},
    )
    assert response.status_code == 503
    assert "gemini" in response.json()["detail"].lower()

    app.dependency_overrides.clear()
