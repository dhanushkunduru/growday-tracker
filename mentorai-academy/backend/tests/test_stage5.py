"""Automated tests for Stage 5 Speaking Practice and Workplace Simulations."""

from fastapi.testclient import TestClient

from app.config import Settings, get_settings
from app.main import app, get_simulation_provider
from app.schemas import (
    SimulationEvaluateRequest,
    SimulationEvaluateResponse,
    SimulationTurnRequest,
    SimulationTurnResponse,
)
from app.services.simulations import BaseSimulationProvider


class FakeSimulationProvider(BaseSimulationProvider):
    async def next_turn(self, payload: SimulationTurnRequest) -> SimulationTurnResponse:
        return SimulationTurnResponse(
            ai_reply="Thank you for explaining. Can you share when the updated file will be ready?",
            conversation_tip="State a specific delivery time clearly.",
        )

    async def evaluate(
        self, payload: SimulationEvaluateRequest
    ) -> SimulationEvaluateResponse:
        return SimulationEvaluateResponse(
            respectfulness="Maintained a calm, respectful tone.",
            clarity="Explained the cause clearly.",
            grammar="Sentences were grammatically accurate.",
            professional_wording="Used constructive workplace phrasing.",
            listening_responsiveness="Addressed the manager's question directly.",
            constructive_problem_solving="Proposed a concrete next step.",
            overall_summary="Strong, calm handling of a project delay.",
        )


def dev_settings() -> Settings:
    return Settings(
        app_env="development",
        frontend_origin="http://localhost:5173",
        supabase_url="",
        supabase_jwt_secret="",
    )


def test_speaking_evaluate_measures_fillers_and_pace():
    app.dependency_overrides[get_settings] = dev_settings
    client = TestClient(app)

    response = client.post(
        "/api/speaking/evaluate",
        json={
            "transcript": "Um, I actually finished the report and, like, will send it at 4 PM.",
            "duration_seconds": 10.0,
        },
    )
    assert response.status_code == 200
    data = response.json()
    assert data["word_count"] == 14
    assert data["filler_count"] == 3
    assert set(data["filler_words"]) == {"um", "actually", "like"}
    assert data["words_per_minute"] == 84
    assert "never on voice accent or character" in data["clarity_feedback"].lower()

    app.dependency_overrides.clear()


def test_speaking_transcribe_returns_clear_fallback_when_whisper_missing():
    app.dependency_overrides[get_settings] = dev_settings
    client = TestClient(app)

    response = client.post(
        "/api/speaking/transcribe",
        files={"audio": ("sample.webm", b"fake-audio-bytes", "audio/webm")},
        data={"duration_seconds": "6"},
    )
    # Either faster-whisper is installed (200) or it returns a clear 503 fallback notice
    assert response.status_code in (200, 503)
    if response.status_code == 503:
        assert "text practice" in response.json()["detail"].lower()

    app.dependency_overrides.clear()


def test_simulation_turn_and_6_criteria_evaluation():
    app.dependency_overrides[get_settings] = dev_settings
    app.dependency_overrides[get_simulation_provider] = lambda: FakeSimulationProvider()
    client = TestClient(app)

    turn_res = client.post(
        "/api/simulations/turn",
        json={
            "scenario_title": "Explaining a project delay",
            "ai_role": "Team Manager",
            "messages": [{"speaker": "user", "text": "Hi, the report will be ready by 4 PM."}],
        },
    )
    assert turn_res.status_code == 200
    assert "updated file" in turn_res.json()["ai_reply"].lower()

    eval_res = client.post(
        "/api/simulations/evaluate",
        json={
            "scenario_title": "Explaining a project delay",
            "goal": "Communicate neutrally and propose a recovery plan.",
            "messages": [{"speaker": "user", "text": "Hi, the report will be ready by 4 PM."}],
        },
    )
    assert eval_res.status_code == 200
    body = eval_res.json()
    assert body["respectfulness"]
    assert body["clarity"]
    assert body["grammar"]
    assert body["professional_wording"]
    assert body["listening_responsiveness"]
    assert body["constructive_problem_solving"]

    app.dependency_overrides.clear()
