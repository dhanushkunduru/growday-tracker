"""FastAPI application entrypoint for MentorAI Academy."""

import os
from fastapi import Depends, FastAPI, File, Form, HTTPException, UploadFile, status
from fastapi.middleware.cors import CORSMiddleware

from app.auth import get_current_user, get_current_user_or_local_dev
from app.config import Settings, get_settings
from app.schemas import (
    AuthenticatedUser,
    CoachAnalyzeRequest,
    CoachAnalyzeResponse,
    HealthResponse,
    SimulationEvaluateRequest,
    SimulationEvaluateResponse,
    SimulationTurnRequest,
    SimulationTurnResponse,
    SpeakingEvaluateRequest,
    SpeakingEvaluateResponse,
)
from app.services.ai_coach import (
    AICoachProviderError,
    BaseCoachProvider,
    GeminiCoachProvider,
)
from app.services.simulations import (
    BaseSimulationProvider,
    GeminiSimulationProvider,
    SimulationProviderError,
)
from app.services.speaking import (
    TranscriptionUnavailableError,
    evaluate_transcript,
    transcribe_audio_bytes,
)


def get_coach_provider(
    current_settings: Settings = Depends(get_settings),
) -> BaseCoachProvider:
    """Provide the configured AI coach implementation."""
    return GeminiCoachProvider(api_key=current_settings.gemini_api_key)


def get_simulation_provider(
    current_settings: Settings = Depends(get_settings),
) -> BaseSimulationProvider:
    """Provide the configured AI simulation implementation."""
    return GeminiSimulationProvider(api_key=current_settings.gemini_api_key)


def create_app() -> FastAPI:
    """Create and configure the FastAPI application."""
    settings = get_settings()
    application = FastAPI(
        title="MentorAI Academy API",
        version="0.5.0",
        description="Backend API for MentorAI Academy communication learning platform.",
    )

    allowed_origins = [
        origin.strip()
        for origin in settings.frontend_origin.split(",")
        if origin.strip()
    ]

    application.add_middleware(
        CORSMiddleware,
        allow_origins=allowed_origins,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type"],
    )

    @application.get("/api/health", response_model=HealthResponse, tags=["System"])
    def health_check(
        current_settings: Settings = Depends(get_settings),
    ) -> HealthResponse:
        """Verify the backend service is running and report configuration status."""
        return HealthResponse(
            status="ok",
            service="mentorai-academy-api",
            environment=current_settings.app_env,
            supabase_configured=bool(
                current_settings.supabase_url and current_settings.supabase_jwt_secret
            ),
            ai_configured=bool(current_settings.gemini_api_key),
        )

    @application.get("/api/me", response_model=AuthenticatedUser, tags=["Auth"])
    def read_current_user(
        user: AuthenticatedUser = Depends(get_current_user),
    ) -> AuthenticatedUser:
        """Return the authenticated learner identity verified from the Supabase JWT."""
        return user

    @application.post(
        "/api/coach/analyze",
        response_model=CoachAnalyzeResponse,
        tags=["AI Coach"],
    )
    async def analyze_sentence(
        payload: CoachAnalyzeRequest,
        _user: AuthenticatedUser = Depends(get_current_user_or_local_dev),
        provider: BaseCoachProvider = Depends(get_coach_provider),
    ) -> CoachAnalyzeResponse:
        """Analyze a workplace sentence and return 9-part structured AI coaching."""
        try:
            return await provider.analyze(payload)
        except AICoachProviderError as exc:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail=str(exc),
            ) from exc

    @application.post(
        "/api/speaking/evaluate",
        response_model=SpeakingEvaluateResponse,
        tags=["Speaking Practice"],
    )
    def evaluate_speaking_text(
        payload: SpeakingEvaluateRequest,
        _user: AuthenticatedUser = Depends(get_current_user_or_local_dev),
    ) -> SpeakingEvaluateResponse:
        """Evaluate spoken transcript or text-fallback practice."""
        return evaluate_transcript(payload.transcript, payload.duration_seconds)

    @application.post(
        "/api/speaking/transcribe",
        response_model=SpeakingEvaluateResponse,
        tags=["Speaking Practice"],
    )
    async def transcribe_speaking_audio(
        audio: UploadFile = File(...),
        duration_seconds: float | None = Form(default=None),
        _user: AuthenticatedUser = Depends(get_current_user_or_local_dev),
    ) -> SpeakingEvaluateResponse:
        """Transcribe uploaded/recorded audio and evaluate clarity & pacing."""
        raw_bytes = await audio.read()
        _, ext = os.path.splitext(audio.filename or "recording.webm")
        try:
            transcript = transcribe_audio_bytes(raw_bytes, suffix=ext or ".webm")
        except TranscriptionUnavailableError as exc:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail=str(exc),
            ) from exc
        return evaluate_transcript(transcript, duration_seconds)

    @application.post(
        "/api/simulations/turn",
        response_model=SimulationTurnResponse,
        tags=["Workplace Simulations"],
    )
    async def simulation_turn(
        payload: SimulationTurnRequest,
        _user: AuthenticatedUser = Depends(get_current_user_or_local_dev),
        provider: BaseSimulationProvider = Depends(get_simulation_provider),
    ) -> SimulationTurnResponse:
        """Generate the next role-play response from the AI character."""
        try:
            return await provider.next_turn(payload)
        except SimulationProviderError as exc:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail=str(exc),
            ) from exc

    @application.post(
        "/api/simulations/evaluate",
        response_model=SimulationEvaluateResponse,
        tags=["Workplace Simulations"],
    )
    async def simulation_evaluate(
        payload: SimulationEvaluateRequest,
        _user: AuthenticatedUser = Depends(get_current_user_or_local_dev),
        provider: BaseSimulationProvider = Depends(get_simulation_provider),
    ) -> SimulationEvaluateResponse:
        """Evaluate a completed workplace role-play across 6 transparent criteria."""
        try:
            return await provider.evaluate(payload)
        except SimulationProviderError as exc:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail=str(exc),
            ) from exc

    return application


app = create_app()
