from __future__ import annotations

from datetime import date, time
from typing import Literal

from pydantic import BaseModel, Field, field_validator


class KundliRequest(BaseModel):
    """Birth details submitted by the user to prepare a Janma Patrika."""

    full_name: str | None = Field(
        default=None,
        max_length=100,
        description="Optional native name for personalizing the patrika header.",
    )
    date_of_birth: str = Field(
        ...,
        min_length=4,
        max_length=40,
        description="Birth date in YYYY-MM-DD format.",
    )
    time_of_birth: str = Field(
        ...,
        min_length=2,
        max_length=20,
        description="Birth time in HH:MM (24h) or HH:MM AM/PM format.",
    )
    place_of_birth: str = Field(
        ...,
        min_length=2,
        max_length=120,
        description="City, state, or country of birth.",
    )
    language: Literal["hi", "en"] = Field(
        default="hi",
        description="Output language: 'hi' for simple Hindi, 'en' for English.",
    )

    @field_validator("full_name", "place_of_birth", "time_of_birth", "date_of_birth")
    @classmethod
    def strip_whitespace(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned or None

    @field_validator("date_of_birth")
    @classmethod
    def validate_date_not_empty(cls, value: str | None) -> str:
        if not value:
            raise ValueError("Date of birth is required.")
        try:
            date.fromisoformat(value)
        except ValueError as exc:
            raise ValueError("Date of birth must be in YYYY-MM-DD format.") from exc
        return value

    @field_validator("time_of_birth")
    @classmethod
    def validate_time_not_empty(cls, value: str | None) -> str:
        if not value:
            raise ValueError("Time of birth is required.")
        # Accept HH:MM or HH:MM:SS
        parts = value.split(":")
        if len(parts) in (2, 3) and all(p.isdigit() for p in parts):
            try:
                time.fromisoformat(value)
                return value
            except ValueError as exc:
                raise ValueError("Time of birth is invalid.") from exc
        return value

    @field_validator("place_of_birth")
    @classmethod
    def validate_place_not_empty(cls, value: str | None) -> str:
        if not value or len(value) < 2:
            raise ValueError("Place of birth must be at least 2 characters.")
        return value


class KundliSections(BaseModel):
    """Structured Vedic astrology insights returned for the Patrika view."""

    rashi: str
    rashi_number: int = Field(ge=1, le=12, default=1)
    lagna: str
    lagna_number: int = Field(ge=1, le=12, default=1)
    personality: str
    career: str
    love_relationships: str
    health: str
    finance: str
    strengths: list[str]
    weaknesses: list[str]
    lucky_color: str
    lucky_number: str
    remedy_note: str
    disclaimer: str


class KundliResponse(BaseModel):
    """Complete API response returned to the React frontend."""

    full_name: str | None = None
    date_of_birth: str
    time_of_birth: str
    place_of_birth: str
    language: Literal["hi", "en"]
    sections: KundliSections
    generated_at: str
