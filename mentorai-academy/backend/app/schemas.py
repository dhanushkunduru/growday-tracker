"""Pydantic request and response schemas for API validation."""

from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    status: str
    service: str
    environment: str
    supabase_configured: bool
    ai_configured: bool


class AuthenticatedUser(BaseModel):
    user_id: str
    email: str | None = None
    full_name: str | None = None
    role: str = "authenticated"


class CoachAnalyzeRequest(BaseModel):
    sentence: str = Field(..., min_length=2, max_length=1200)
    context: str | None = Field(default=None, max_length=300)
    recurring_mistakes: list[str] = Field(default_factory=list, max_length=10)


class CoachAnalyzeResponse(BaseModel):
    original_sentence: str
    tone_assessment: str
    negative_impression_reason: str
    professional_alternative: str
    polite_alternative: str
    confident_respectful_alternative: str
    grammar_corrections: str
    communication_lesson: str
    practice_question: str
    mistake_category: str = "general"


class SpeakingEvaluateRequest(BaseModel):
    transcript: str = Field(..., min_length=2, max_length=4000)
    duration_seconds: float | None = Field(default=None, ge=0, le=3600)


class SpeakingEvaluateResponse(BaseModel):
    transcript: str
    word_count: int
    filler_count: int
    filler_words: list[str]
    words_per_minute: int | None
    pace_feedback: str
    clarity_feedback: str
    suggested_improvements: list[str]


class SimulationMessage(BaseModel):
    speaker: str = Field(..., pattern="^(user|ai)$")
    text: str = Field(..., min_length=1, max_length=2000)


class SimulationTurnRequest(BaseModel):
    scenario_title: str = Field(..., min_length=2, max_length=200)
    ai_role: str = Field(..., min_length=2, max_length=100)
    messages: list[SimulationMessage] = Field(..., min_length=1, max_length=30)


class SimulationTurnResponse(BaseModel):
    ai_reply: str
    conversation_tip: str


class SimulationEvaluateRequest(BaseModel):
    scenario_title: str = Field(..., min_length=2, max_length=200)
    goal: str = Field(..., min_length=2, max_length=400)
    messages: list[SimulationMessage] = Field(..., min_length=1, max_length=30)


class SimulationEvaluateResponse(BaseModel):
    respectfulness: str
    clarity: str
    grammar: str
    professional_wording: str
    listening_responsiveness: str
    constructive_problem_solving: str
    overall_summary: str
