"""Modular AI Communication Coach service (Gemini provider with retry & error handling)."""

from abc import ABC, abstractmethod
import asyncio
import json
import httpx

from app.schemas import CoachAnalyzeRequest, CoachAnalyzeResponse

COACH_SYSTEM_INSTRUCTION = """You are MentorAI, a supportive, objective workplace communication coach.
Analyze the user's sentence or workplace message and return ONLY a valid JSON object with these exact keys:
- original_sentence (string)
- tone_assessment (string: note whether it may sound rude, impatient, unclear, too direct, or already clear/respectful. Do NOT automatically label direct sentences as rude; consider context and intention.)
- negative_impression_reason (string: explain clearly why it might create a negative impression, or explain uncertainty if context is ambiguous. Distinguish grammar issues from tone issues. Never judge the user's personality or humiliate them.)
- professional_alternative (string: preserve the user's original meaning)
- polite_alternative (string: preserve the user's original meaning)
- confident_respectful_alternative (string: preserve the user's original meaning)
- grammar_corrections (string: specific grammar fixes or state that grammar is already accurate)
- communication_lesson (string: teach the practical principle behind the improvement)
- practice_question (string: a new targeted practice prompt, especially addressing any recurring mistake categories provided)
- mistake_category (string: short snake_case tag such as impatient_phrasing, blame_focused, missing_context, grammar_error, abrupt_tone, or clear_and_respectful)
"""


class AICoachProviderError(Exception):
    """Raised when the configured AI provider cannot complete a coaching request."""


class BaseCoachProvider(ABC):
    """Abstract interface so Gemini or a local/alternative LLM can be configured."""

    @abstractmethod
    async def analyze(self, payload: CoachAnalyzeRequest) -> CoachAnalyzeResponse:
        """Analyze a workplace sentence and return structured 9-part coaching."""


class GeminiCoachProvider(BaseCoachProvider):
    """Gemini REST API implementation with retry handling for transient failures."""

    def __init__(
        self,
        api_key: str,
        model: str = "gemini-2.5-flash",
        max_retries: int = 2,
    ) -> None:
        self.api_key = api_key
        self.model = model
        self.max_retries = max_retries

    async def analyze(self, payload: CoachAnalyzeRequest) -> CoachAnalyzeResponse:
        if not self.api_key:
            raise AICoachProviderError(
                "Gemini API key is not configured on the server (GEMINI_API_KEY). "
                "You can still use Learning Academy lessons and non-AI exercises."
            )

        url = (
            f"https://generativelanguage.googleapis.com/v1beta/models/"
            f"{self.model}:generateContent?key={self.api_key}"
        )

        recurring = (
            ", ".join(payload.recurring_mistakes)
            if payload.recurring_mistakes
            else "None recorded yet"
        )
        user_prompt = (
            f"Context: {payload.context or 'General workplace communication'}\n"
            f"Recurring learner mistakes: {recurring}\n"
            f"User message: {payload.sentence}"
        )

        request_body = {
            "system_instruction": {"parts": [{"text": COACH_SYSTEM_INSTRUCTION}]},
            "contents": [{"role": "user", "parts": [{"text": user_prompt}]}],
            "generationConfig": {
                "temperature": 0.4,
                "responseMimeType": "application/json",
            },
        }

        last_error: Exception | None = None
        async with httpx.AsyncClient(timeout=20.0) as client:
            for attempt in range(self.max_retries + 1):
                try:
                    response = await client.post(url, json=request_body)
                    if response.status_code in (429, 500, 502, 503, 504):
                        last_error = AICoachProviderError(
                            f"Temporary AI service error (HTTP {response.status_code})."
                        )
                        if attempt < self.max_retries:
                            await asyncio.sleep(0.5 * (attempt + 1))
                            continue
                        raise last_error

                    if response.status_code >= 400:
                        raise AICoachProviderError(
                            f"AI provider rejected the request (HTTP {response.status_code})."
                        )

                    data = response.json()
                    raw_text = (
                        data["candidates"][0]["content"]["parts"][0]["text"]
                    )
                    parsed = json.loads(raw_text)
                    parsed["original_sentence"] = payload.sentence
                    return CoachAnalyzeResponse(**parsed)
                except (httpx.RequestError, KeyError, IndexError, json.JSONDecodeError, ValueError) as exc:
                    last_error = exc
                    if attempt < self.max_retries:
                        await asyncio.sleep(0.4 * (attempt + 1))
                        continue
                    raise AICoachProviderError(
                        "Unable to reach or parse AI coaching response right now. Please try again shortly."
                    ) from exc

        raise AICoachProviderError(str(last_error or "AI coaching request failed."))
