"""Speaking Practice transcription and measurable speech-clarity evaluation."""

from dataclasses import dataclass
import os
import re
import tempfile

from app.schemas import SpeakingEvaluateResponse

FILLER_PATTERNS = [
    r"\bum\b",
    r"\buh\b",
    r"\blike\b",
    r"\bbasically\b",
    r"\bactually\b",
    r"\bliterally\b",
    r"\byou know\b",
]


class TranscriptionUnavailableError(Exception):
    """Raised when server-side speech-to-text is unavailable."""


@dataclass
class SpeechMetrics:
    word_count: int
    filler_words: list[str]
    filler_count: int
    words_per_minute: int | None
    pace_feedback: str


def measure_speech_metrics(
    transcript: str, duration_seconds: float | None = None
) -> SpeechMetrics:
    """Compute measurable word count, filler words, and speaking pace."""
    words = re.findall(r"\b[\w']+\b", transcript)
    word_count = len(words)

    lowered = transcript.lower()
    found_fillers: list[str] = []
    filler_count = 0
    for pattern in FILLER_PATTERNS:
        matches = re.findall(pattern, lowered)
        if matches:
            filler_count += len(matches)
            clean_word = pattern.replace(r"\b", "")
            if clean_word not in found_fillers:
                found_fillers.append(clean_word)

    wpm: int | None = None
    if duration_seconds is not None and duration_seconds >= 5 and word_count > 0:
        wpm = round((word_count / duration_seconds) * 60)
        if wpm < 105:
            pace_feedback = (
                f"Measured pace: {wpm} words/min (deliberate). Aim for 115–155 words/min "
                "with short pauses between ideas."
            )
        elif wpm > 165:
            pace_feedback = (
                f"Measured pace: {wpm} words/min (fast). Try pausing briefly after key points "
                "so listeners can follow easily."
            )
        else:
            pace_feedback = (
                f"Measured pace: {wpm} words/min (steady and easy to follow)."
            )
    else:
        pace_feedback = (
            "Speaking pace requires at least 5 seconds of recorded audio to measure accurately."
        )

    return SpeechMetrics(
        word_count=word_count,
        filler_words=found_fillers,
        filler_count=filler_count,
        words_per_minute=wpm,
        pace_feedback=pace_feedback,
    )


def evaluate_transcript(
    transcript: str, duration_seconds: float | None = None
) -> SpeakingEvaluateResponse:
    """Evaluate transcript clarity, filler words, and pacing without unsupported voice claims."""
    metrics = measure_speech_metrics(transcript, duration_seconds)

    suggestions: list[str] = []
    if metrics.filler_count > 0:
        suggestions.append(
            f"Replace filler words ({', '.join(metrics.filler_words)}) with a brief 1-second silent pause."
        )
    if metrics.word_count < 12:
        suggestions.append(
            "Try expanding your answer into 2–3 complete sentences (Goal -> Step -> Next action)."
        )
    if not re.search(r"[.!?]$", transcript.strip()):
        suggestions.append("End your explanation with a clear closing sentence or check-in question.")
    if not suggestions:
        suggestions.append(
            "Clear structure and minimal filler words. Practise pausing briefly before your main takeaway."
        )

    clarity_feedback = (
        f"Captured {metrics.word_count} word(s) with {metrics.filler_count} filler word(s). "
        "Note: Clarity feedback is based strictly on your words and measurable pacing—never on voice accent or character assumptions."
    )

    return SpeakingEvaluateResponse(
        transcript=transcript.strip(),
        word_count=metrics.word_count,
        filler_count=metrics.filler_count,
        filler_words=metrics.filler_words,
        words_per_minute=metrics.words_per_minute,
        pace_feedback=metrics.pace_feedback,
        clarity_feedback=clarity_feedback,
        suggested_improvements=suggestions,
    )


def transcribe_audio_bytes(audio_bytes: bytes, suffix: str = ".webm") -> str:
    """Transcribe audio bytes using faster-whisper if installed on the server."""
    if not audio_bytes:
        raise TranscriptionUnavailableError("Uploaded audio file is empty.")

    try:
        from faster_whisper import WhisperModel  # type: ignore
    except ImportError as exc:
        raise TranscriptionUnavailableError(
            "Speech-to-text engine (faster-whisper) is not installed on this server. "
            "Please use the Text Practice fallback below."
        ) from exc

    tmp_path = None
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            tmp.write(audio_bytes)
            tmp_path = tmp.name

        model = WhisperModel("tiny", device="cpu", compute_type="int8")
        segments, _info = model.transcribe(tmp_path)
        text = " ".join(segment.text.strip() for segment in segments).strip()
        if not text:
            raise TranscriptionUnavailableError(
                "No speech was detected in the recording. Please try speaking closer to the microphone or use Text Practice."
            )
        return text
    except TranscriptionUnavailableError:
        raise
    except Exception as exc:
        raise TranscriptionUnavailableError(
            f"Audio transcription failed: {exc}. Please use the Text Practice fallback."
        ) from exc
    finally:
        if tmp_path and os.path.exists(tmp_path):
            os.remove(tmp_path)
