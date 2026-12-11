"""Workplace Simulations AI role-play and 6-criteria evaluation service."""

from abc import ABC, abstractmethod
import asyncio
import json
import httpx

from app.schemas import (
    SimulationEvaluateRequest,
    SimulationEvaluateResponse,
    SimulationTurnRequest,
    SimulationTurnResponse,
)


class SimulationProviderError(Exception):
    """Raised when the simulation AI provider fails."""


class BaseSimulationProvider(ABC):
    @abstractmethod
    async def next_turn(self, payload: SimulationTurnRequest) -> SimulationTurnResponse:
        """Generate the next realistic workplace character response."""

    @abstractmethod
    async def evaluate(
        self, payload: SimulationEvaluateRequest
    ) -> SimulationEvaluateResponse:
        """Evaluate the completed role-play across 6 transparent criteria."""


class GeminiSimulationProvider(BaseSimulationProvider):
    def __init__(
        self,
        api_key: str,
        model: str = "gemini-2.5-flash",
        max_retries: int = 2,
    ) -> None:
        self.api_key = api_key
        self.model = model
        self.max_retries = max_retries

    async def _call_gemini_json(self, system_prompt: str, user_prompt: str) -> dict:
        if not self.api_key:
            raise SimulationProviderError(
                "Gemini API key is not configured (GEMINI_API_KEY). Add it in backend/.env to run live AI role-play."
            )

        url = (
            f"https://generativelanguage.googleapis.com/v1beta/models/"
            f"{self.model}:generateContent?key={self.api_key}"
        )
        body = {
            "system_instruction": {"parts": [{"text": system_prompt}]},
            "contents": [{"role": "user", "parts": [{"text": user_prompt}]}],
            "generationConfig": {
                "temperature": 0.5,
                "responseMimeType": "application/json",
            },
        }

        last_exc: Exception | None = None
        async with httpx.AsyncClient(timeout=20.0) as client:
            for attempt in range(self.max_retries + 1):
                try:
                    res = await client.post(url, json=body)
                    if res.status_code in (429, 500, 502, 503, 504):
                        last_exc = SimulationProviderError(
                            f"Temporary AI error (HTTP {res.status_code})."
                        )
                        if attempt < self.max_retries:
                            await asyncio.sleep(0.5 * (attempt + 1))
                            continue
                        raise last_exc
                    if res.status_code >= 400:
                        raise SimulationProviderError(
                            f"AI provider rejected request (HTTP {res.status_code})."
                        )
                    raw_text = res.json()["candidates"][0]["content"]["parts"][0]["text"]
                    return json.loads(raw_text)
                except (httpx.RequestError, KeyError, IndexError, json.JSONDecodeError) as exc:
                    last_exc = exc
                    if attempt < self.max_retries:
                        await asyncio.sleep(0.4 * (attempt + 1))
                        continue
                    raise SimulationProviderError(
                        "Unable to reach AI simulation service right now."
                    ) from exc

        raise SimulationProviderError(str(last_exc or "Simulation request failed."))

    async def next_turn(self, payload: SimulationTurnRequest) -> SimulationTurnResponse:
        system_prompt = (
            "You are role-playing a realistic workplace character in a communication training simulation. "
            "Stay in character, respond naturally in 2–4 sentences, and return ONLY JSON with keys: "
            "ai_reply (string), conversation_tip (string: brief 1-sentence coaching hint for the learner)."
        )
        history_text = "\n".join(
            f"{m.speaker.upper()}: {m.text}" for m in payload.messages
        )
        user_prompt = (
            f"Scenario: {payload.scenario_title}\n"
            f"Your Role: {payload.ai_role}\n"
            f"Conversation so far:\n{history_text}\n"
            "Respond as your character now."
        )
        parsed = await self._call_gemini_json(system_prompt, user_prompt)
        return SimulationTurnResponse(**parsed)

    async def evaluate(
        self, payload: SimulationEvaluateRequest
    ) -> SimulationEvaluateResponse:
        system_prompt = (
            "You are evaluating a completed workplace role-play conversation fairly and constructively. "
            "Base every point strictly on evidence in the user's messages. Return ONLY JSON with keys: "
            "respectfulness (string), clarity (string), grammar (string), professional_wording (string), "
            "listening_responsiveness (string), constructive_problem_solving (string), overall_summary (string)."
        )
        history_text = "\n".join(
            f"{m.speaker.upper()}: {m.text}" for m in payload.messages
        )
        user_prompt = (
            f"Scenario: {payload.scenario_title}\n"
            f"Goal: {payload.goal}\n"
            f"Transcript:\n{history_text}"
        )
        parsed = await self._call_gemini_json(system_prompt, user_prompt)
        return SimulationEvaluateResponse(**parsed)
