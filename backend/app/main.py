from __future__ import annotations

import os

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from .schemas import KundliRequest, KundliResponse
from .service import generate_kundli_reading

app = FastAPI(
    title="Kundli — Janma Patrika API",
    description="Vedic astrology Kundli generation API powered by FastAPI and LangChain.",
    version="1.0.0",
)

_allowed_origins_env = os.getenv(
    "CORS_ORIGINS",
    "http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173,http://127.0.0.1:3000",
)
allowed_origins = [origin.strip() for origin in _allowed_origins_env.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health_check() -> dict[str, str]:
    """Readiness probe for Docker and load balancers."""
    return {"status": "ok", "service": "kundli-api"}


@app.post("/api/kundli", response_model=KundliResponse)
def create_kundli(payload: KundliRequest) -> KundliResponse:
    """Generate a structured Janma Kundli reading from birth details."""
    try:
        return generate_kundli_reading(payload)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Unable to prepare Kundli reading right now: {exc}",
        ) from exc
