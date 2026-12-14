from __future__ import annotations

import json
import os
import re
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from dotenv import load_dotenv
from langchain.chat_models import init_chat_model
from langchain_core.prompts import ChatPromptTemplate

from .schemas import KundliRequest, KundliResponse, KundliSections

# Load .env from backend/ or project root if present.
_BACKEND_DIR = Path(__file__).resolve().parent.parent
_ROOT_DIR = _BACKEND_DIR.parent
for _env_candidate in (_BACKEND_DIR / ".env", _ROOT_DIR / ".env"):
    if _env_candidate.exists():
        load_dotenv(_env_candidate)
        break
else:
    load_dotenv()

MODEL_NAME = os.getenv("KUNDLI_MODEL", "groq:openai/gpt-oss-20b")

_SYSTEM_PROMPT = """
You are an experienced traditional Vedic astrologer (Jyotishacharya).
Analyze the user's birth details carefully and prepare a thoughtful, respectful, detailed Janma Kundli reading.

Output language requirement:
- If language is "hi", write all descriptive text values in clear, natural, simple Hindi (Devanagari script).
- If language is "en", write all descriptive text values in clear, natural English.

You MUST return ONLY a valid JSON object (no markdown fences, no commentary outside JSON) with these exact keys:
{{
  "rashi": "Zodiac sign (Rashi) name and brief note",
  "rashi_number": 1,
  "lagna": "Possible Ascendant (Lagna) name and brief note",
  "lagna_number": 1,
  "personality": "Detailed personality traits (3-5 sentences)",
  "career": "Detailed career and vocation suggestions (3-5 sentences)",
  "love_relationships": "Detailed love, marriage, and relationship insights (3-5 sentences)",
  "health": "Detailed health tendencies and care guidance (3-4 sentences)",
  "finance": "Detailed financial outlook and wealth habits (3-4 sentences)",
  "strengths": ["Strength 1", "Strength 2", "Strength 3", "Strength 4"],
  "weaknesses": ["Weakness 1", "Weakness 2", "Weakness 3"],
  "lucky_color": "Lucky color(s)",
  "lucky_number": "Lucky number(s)",
  "remedy_note": "A brief traditional, practical daily habit or sattvic recommendation",
  "disclaimer": "Clear note stating that without exact planetary ephemeris coordinates, this reading is based on general Vedic astrological principles."
}}

Important rules:
- rashi_number and lagna_number MUST match the standard Vedic Rashi number from 1 to 12:
  1=Mesha/Aries, 2=Vrishabha/Taurus, 3=Mithuna/Gemini, 4=Karka/Cancer, 5=Simha/Leo, 6=Kanya/Virgo, 7=Tula/Libra, 8=Vrishchika/Scorpio, 9=Dhanu/Sagittarius, 10=Makara/Capricorn, 11=Kumbha/Aquarius, 12=Meena/Pisces.
- Keep strengths and weaknesses as arrays of concise strings.
- Do not include emojis or decorative symbols.
"""

_HUMAN_PROMPT = """
Birth details:
- Name: {full_name}
- Date of Birth: {date_of_birth}
- Time of Birth: {time_of_birth}
- Place of Birth: {place_of_birth}
- Requested Language: {language}

Generate the structured Janma Patrika JSON now.
"""

_PROMPT_TEMPLATE = ChatPromptTemplate.from_messages([
    ("system", _SYSTEM_PROMPT),
    ("human", _HUMAN_PROMPT),
])


def _extract_json_payload(raw_text: str) -> dict[str, Any] | None:
    """Extract a JSON object from model output, handling optional code fences."""
    text = raw_text.strip()
    fence_match = re.search(r"```(?:json)?\s*(\{.*?\})\s*```", text, re.DOTALL)
    if fence_match:
        text = fence_match.group(1).strip()
    elif not text.startswith("{"):
        brace_match = re.search(r"(\{.*\})", text, re.DOTALL)
        if brace_match:
            text = brace_match.group(1).strip()

    try:
        parsed = json.loads(text)
    except json.JSONDecodeError:
        return None
    return parsed if isinstance(parsed, dict) else None


def _clamp_house_number(value: Any, default: int = 1) -> int:
    try:
        num = int(value)
        if 1 <= num <= 12:
            return num
    except (TypeError, ValueError):
        pass
    return default


def _as_string_list(value: Any, fallback: list[str]) -> list[str]:
    if isinstance(value, list):
        items = [str(item).strip() for item in value if str(item).strip()]
        if items:
            return items
    if isinstance(value, str) and value.strip():
        parts = [p.strip(" -•\t") for p in re.split(r"[\n,;]+", value) if p.strip()]
        if parts:
            return parts
    return fallback


def _build_sections_from_text(raw_text: str, language: str) -> KundliSections:
    """Fallback builder when model output is plain prose rather than JSON."""
    if language == "hi":
        return KundliSections(
            rashi="सामान्य ज्योतिषीय गणना के अनुसार",
            rashi_number=1,
            lagna="जन्म समय के अनुसार संभावित लग्न",
            lagna_number=1,
            personality=raw_text.strip(),
            career="उपलब्ध विवरण ऊपर व्यक्तित्व खंड में सम्मिलित है।",
            love_relationships="परिवार और संबंधों में संवाद और धैर्य लाभकारी रहेगा।",
            health="नियमित दिनचर्या और संतुलित आहार का पालन करें।",
            finance="दीर्घकालिक बचत और संयमित खर्च से स्थिरता मिलेगी।",
            strengths=["धैर्य", "कर्मठता", "सीखने की प्रवृत्ति"],
            weaknesses=["अति-चिंतन", "निर्णय में जल्दबाजी"],
            lucky_color="केसरिया / हल्का पीला",
            lucky_number="1, 3, 9",
            remedy_note="सूर्योदय के समय नियमित जल अर्पण और शांत मन से दिन की शुरुआत करें।",
            disclaimer="सटीक पंचांग व ग्रह-स्थिति के बिना यह विश्लेषण सामान्य वैदिक ज्योतिष सिद्धांतों पर आधारित है।",
        )

    return KundliSections(
        rashi="Based on general astrological principles",
        rashi_number=1,
        lagna="Estimated from birth time",
        lagna_number=1,
        personality=raw_text.strip(),
        career="Detailed career guidance is included in the primary reading above.",
        love_relationships="Patience and clear communication strengthen close bonds.",
        health="Maintain a steady daily routine and balanced rest.",
        finance="Measured savings and disciplined planning support long-term stability.",
        strengths=["Resilience", "Thoughtfulness", "Adaptability"],
        weaknesses=["Overthinking", "Impatience"],
        lucky_color="Saffron / Warm Ochre",
        lucky_number="1, 3, 9",
        remedy_note="Begin the morning with quiet reflection and consistent daily habits.",
        disclaimer="Without exact planetary ephemeris coordinates, this reading is based on general Vedic astrological principles.",
    )


def _normalize_sections(payload: dict[str, Any], language: str) -> KundliSections:
    default_disclaimer = (
        "सटीक पंचांग व ग्रह-स्थिति के बिना यह विश्लेषण सामान्य वैदिक ज्योतिष सिद्धांतों पर आधारित है।"
        if language == "hi"
        else "Without exact planetary ephemeris coordinates, this reading is based on general Vedic astrological principles."
    )
    default_remedy = (
        "सूर्योदय के समय नियमित दिनचर्या और सकारात्मक संकल्प अपनाएं।"
        if language == "hi"
        else "Maintain a balanced morning routine and mindful daily discipline."
    )

    return KundliSections(
        rashi=str(payload.get("rashi") or "—").strip(),
        rashi_number=_clamp_house_number(payload.get("rashi_number"), 1),
        lagna=str(payload.get("lagna") or "—").strip(),
        lagna_number=_clamp_house_number(payload.get("lagna_number"), 1),
        personality=str(payload.get("personality") or "—").strip(),
        career=str(payload.get("career") or "—").strip(),
        love_relationships=str(payload.get("love_relationships") or "—").strip(),
        health=str(payload.get("health") or "—").strip(),
        finance=str(payload.get("finance") or "—").strip(),
        strengths=_as_string_list(
            payload.get("strengths"),
            ["धैर्य", "परिश्रम"] if language == "hi" else ["Patience", "Diligence"],
        ),
        weaknesses=_as_string_list(
            payload.get("weaknesses"),
            ["अति-चिंतन"] if language == "hi" else ["Overthinking"],
        ),
        lucky_color=str(payload.get("lucky_color") or "—").strip(),
        lucky_number=str(payload.get("lucky_number") or "—").strip(),
        remedy_note=str(payload.get("remedy_note") or default_remedy).strip(),
        disclaimer=str(payload.get("disclaimer") or default_disclaimer).strip(),
    )


def _get_chat_model():
    if not os.getenv("GROQ_API_KEY"):
        raise RuntimeError(
            "GROQ_API_KEY is not configured. Add it to your .env file before generating readings."
        )
    return init_chat_model(MODEL_NAME, max_tokens=4096)


def generate_kundli_reading(request: KundliRequest) -> KundliResponse:
    """Invoke the Vedic astrology model and return structured Patrika sections."""
    model = _get_chat_model()
    prompt_value = _PROMPT_TEMPLATE.invoke(
        {
            "full_name": request.full_name or ("जातक" if request.language == "hi" else "Native"),
            "date_of_birth": request.date_of_birth,
            "time_of_birth": request.time_of_birth,
            "place_of_birth": request.place_of_birth,
            "language": request.language,
        }
    )

    raw_content = ""
    parsed: dict[str, Any] | None = None
    for _ in range(2):
        response = model.invoke(prompt_value)
        raw_content = response.content if isinstance(response.content, str) else str(response.content)
        if not raw_content.strip():
            continue
        parsed = _extract_json_payload(raw_content)
        if parsed is not None:
            break

    if parsed is not None:
        sections = _normalize_sections(parsed, request.language)
    elif raw_content.strip():
        sections = _build_sections_from_text(raw_content, request.language)
    else:
        raise RuntimeError(
            "The astrology model returned an empty response. Please try again."
        )

    return KundliResponse(
        full_name=request.full_name,
        date_of_birth=request.date_of_birth,
        time_of_birth=request.time_of_birth,
        place_of_birth=request.place_of_birth,
        language=request.language,
        sections=sections,
        generated_at=datetime.now(timezone.utc).isoformat(),
    )
