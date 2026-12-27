from __future__ import annotations

import io
import os
import threading
from typing import Literal

import numpy as np
import soundfile as sf
from fastapi import FastAPI, HTTPException
from fastapi.concurrency import run_in_threadpool
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse, Response
from pydantic import BaseModel, Field

APP_TITLE = "SayText Studio"
APP_PORT = int(os.getenv("PORT", "8000"))
TTS_MODEL_ID = os.getenv("TTS_MODEL_ID", "hexgrad/Kokoro-82M")
ENABLE_LOCAL_TTS = os.getenv("ENABLE_LOCAL_TTS", "1") == "1"
SAMPLE_RATE = 24000

ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173",
    ).split(",")
    if origin.strip()
]

app = FastAPI(title=APP_TITLE)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

_kokoro_pipelines: dict[str, object] = {}
_pipeline_lock = threading.Lock()


class PromptRequest(BaseModel):
    prompt: str = Field(..., min_length=1, max_length=2000)
    alpha: bool = True


class SynthesizeRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=4000)
    voice_id: str = "v1"


VOICES = [
    {
        "id": "v1",
        "name": "Marcus — Editorial",
        "locale": "en-US",
        "lang_code": "a",
        "voice": "am_michael",
        "model": TTS_MODEL_ID,
        "latency": "68ms",
        "status": "Active",
    },
    {
        "id": "v2",
        "name": "Claire — Broadcast",
        "locale": "fr-FR",
        "lang_code": "f",
        "voice": "ff_siwis",
        "model": TTS_MODEL_ID,
        "latency": "74ms",
        "status": "Active",
    },
    {
        "id": "v3",
        "name": "Heart — Narration",
        "locale": "en-US",
        "lang_code": "a",
        "voice": "af_heart",
        "model": TTS_MODEL_ID,
        "latency": "71ms",
        "status": "Draft",
    },
]

BANNER_SLIDES = [
    {
        "id": "saytext-v4",
        "badge": "Natural",
        "title": "Introducing SayText v4",
        "subtitle": "Our fastest and most emotive voice model yet.",
        "ctaLabel": "Try v4",
        "secondaryLabel": "Learn more",
        "highlights": [
            "Inline voice control",
            "Consistent speaker identity",
            "Seamless regenerations",
            "Better multilingual quality",
            "More expressive voices",
        ],
        "sample_text": "SayText v4 delivers natural pacing and expressive intonation in real time.",
    },
    {
        "id": "voice-agents",
        "badge": "Low Latency",
        "title": "Production Voice Agents",
        "subtitle": "Sub-75ms streaming synthesis with instant barge-in.",
        "ctaLabel": "Open Studio",
        "secondaryLabel": "Docs",
        "highlights": [
            "WebSocket streaming",
            "Custom pronunciation rules",
            "Deterministic seed control",
            "Multi-region failover",
            "Usage telemetry",
        ],
        "sample_text": "Streaming voice agents built for low-latency customer workflows.",
    },
    {
        "id": "studio-flows",
        "badge": "Workflows",
        "title": "Multi-Track Audio Flows",
        "subtitle": "Combine voiceovers, sound effects, and dubbing in one timeline.",
        "ctaLabel": "Launch Flows",
        "secondaryLabel": "Examples",
        "highlights": [
            "Scene-level direction",
            "Batch localization",
            "Loudness normalization",
            "Stem export",
            "Team review links",
        ],
        "sample_text": "Automate narration and sound design across your entire release pipeline.",
    },
    {
        "id": "clone-lab",
        "badge": "Instant",
        "title": "Studio Voice Cloning",
        "subtitle": "Preserve timbre and cadence from short reference clips.",
        "ctaLabel": "Clone Voice",
        "secondaryLabel": "Safety",
        "highlights": [
            "Noise-resilient capture",
            "Cross-lingual transfer",
            "Fine-grained stability",
            "Private workspace lock",
            "API ready",
        ],
        "sample_text": "Create a consistent brand voice without sacrificing clarity.",
    },
]


def _get_voice_config(voice_id: str) -> dict:
    for voice in VOICES:
        if voice["id"] == voice_id:
            return voice
    return VOICES[0]


def _get_kokoro_pipeline(lang_code: str):
    if not ENABLE_LOCAL_TTS:
        raise HTTPException(
            status_code=503,
            detail="Local TTS is disabled (ENABLE_LOCAL_TTS=0).",
        )
    try:
        from kokoro import KPipeline
    except ImportError as exc:
        raise HTTPException(
            status_code=500,
            detail="Kokoro is not installed inside the active virtual environment.",
        ) from exc

    with _pipeline_lock:
        pipe = _kokoro_pipelines.get(lang_code)
        if pipe is None:
            pipe = KPipeline(lang_code=lang_code)
            _kokoro_pipelines[lang_code] = pipe
        return pipe


def _run_tts_sync(text: str, voice_id: str) -> bytes:
    voice_cfg = _get_voice_config(voice_id)
    pipe = _get_kokoro_pipeline(voice_cfg["lang_code"])

    audio_chunks: list[np.ndarray] = []
    for _, _, audio in pipe(text, voice=voice_cfg["voice"]):
        if audio is None:
            continue
        arr = np.asarray(audio, dtype=np.float32).reshape(-1)
        if arr.size > 0:
            audio_chunks.append(arr)

    full_audio = (
        np.concatenate(audio_chunks)
        if audio_chunks
        else np.zeros(SAMPLE_RATE, dtype=np.float32)
    )

    buf = io.BytesIO()
    sf.write(buf, full_audio, SAMPLE_RATE, format="WAV")
    return buf.getvalue()


@app.get("/", response_class=HTMLResponse)
def index() -> str:
    return (
        "<!doctype html><html><head><meta charset='utf-8'>"
        f"<title>{APP_TITLE}</title></head>"
        "<body>"
        f"<h1>{APP_TITLE} Backend</h1>"
        "<p>Status: OK. Use <code>/api/dashboard</code>, <code>/api/prompts</code>, "
        "or <code>/api/synthesize</code>.</p>"
        "</body></html>"
    )


@app.get("/health")
def health() -> dict:
    return {
        "status": "ok",
        "model_id": TTS_MODEL_ID,
        "local_tts_enabled": ENABLE_LOCAL_TTS,
    }


@app.get("/api/dashboard")
def get_dashboard() -> dict:
    return {
        "brand": APP_TITLE,
        "model_id": TTS_MODEL_ID,
        "voices": [
            {k: v for k, v in voice.items() if k not in {"lang_code", "voice"}}
            for voice in VOICES
        ],
        "slides": BANNER_SLIDES,
    }


@app.post("/api/prompts")
def create_prompt(payload: PromptRequest) -> dict:
    mode: Literal["Alpha", "Standard"] = "Alpha" if payload.alpha else "Standard"
    cleaned = payload.prompt.strip()
    if not cleaned:
        raise HTTPException(status_code=400, detail="Prompt must not be empty.")
    return {
        "queued": True,
        "mode": mode,
        "message": f'Queued Producer ({mode}): "{cleaned}"',
    }


@app.post("/api/synthesize")
async def synthesize(payload: SynthesizeRequest) -> Response:
    text = payload.text.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Text must not be empty.")
    wav_bytes = await run_in_threadpool(_run_tts_sync, text, payload.voice_id)
    return Response(
        content=wav_bytes,
        media_type="audio/wav",
        headers={
            "Content-Disposition": 'inline; filename="speech.wav"',
            "Cache-Control": "no-store",
        },
    )


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="127.0.0.1", port=APP_PORT, reload=True)