from __future__ import annotations

from fastapi.testclient import TestClient

from app.main import app
from app.schemas import KundliResponse, KundliSections

client = TestClient(app)


def test_health_check():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok", "service": "kundli-api"}


def test_create_kundli_validation_error():
    response = client.post(
        "/api/kundli",
        json={
            "date_of_birth": "invalid-date",
            "time_of_birth": "08:30",
            "place_of_birth": "Varanasi",
            "language": "hi",
        },
    )
    assert response.status_code == 422


def test_create_kundli_success(monkeypatch):
    mocked = KundliResponse(
        full_name="Aarav Sharma",
        date_of_birth="1998-04-14",
        time_of_birth="06:45",
        place_of_birth="Varanasi, Uttar Pradesh",
        language="en",
        sections=KundliSections(
            rashi="Mesha (Aries)",
            rashi_number=1,
            lagna="Vrishabha (Taurus)",
            lagna_number=2,
            personality="Steady, principled, and observant.",
            career="Well suited for engineering, teaching, or administration.",
            love_relationships="Loyal and dependable partner with deep family values.",
            health="Strong constitution; guard against irregular sleep.",
            finance="Gradual and steady accumulation through disciplined planning.",
            strengths=["Consistency", "Clarity of thought", "Integrity"],
            weaknesses=["Stubbornness", "Delayed decision-making"],
            lucky_color="Terracotta Red, Warm Cream",
            lucky_number="3, 6, 9",
            remedy_note="Maintain a calm morning routine.",
            disclaimer="Based on general Vedic astrological principles.",
        ),
        generated_at="2026-12-13T17:30:00+00:00",
    )

    monkeypatch.setattr("app.main.generate_kundli_reading", lambda req: mocked)

    response = client.post(
        "/api/kundli",
        json={
            "full_name": "Aarav Sharma",
            "date_of_birth": "1998-04-14",
            "time_of_birth": "06:45",
            "place_of_birth": "Varanasi, Uttar Pradesh",
            "language": "en",
        },
    )
    assert response.status_code == 200
    data = response.json()
    assert data["sections"]["rashi"] == "Mesha (Aries)"
    assert data["sections"]["lagna_number"] == 2
