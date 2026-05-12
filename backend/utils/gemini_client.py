"""
Gemini API Utility - Central wrapper for all Gemini API interactions
Uses google-generativeai SDK with gemini-2.5-flash model
"""

import os
import json
import re
from typing import Optional, List, Dict, Any
import google.generativeai as genai

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "AIzaSyAwcuUHUVD8dfQ1hf0DsyDZgA5o5RY4E5o")
genai.configure(api_key=GEMINI_API_KEY)

TEXT_MODEL = "gemini-2.5-flash"


def get_model(system_instruction: str = ""):
    return genai.GenerativeModel(
        model_name=TEXT_MODEL,
        system_instruction=system_instruction if system_instruction else None
    )


def gemini_text(prompt: str, system_instruction: str = "") -> str:
    try:
        model = get_model(system_instruction)
        response = model.generate_content(prompt)
        return response.text
    except Exception as e:
        raise RuntimeError(f"Gemini text call failed: {e}")


def gemini_chat(history: List[Dict], user_message: str, system_instruction: str = "") -> str:
    try:
        model = get_model(system_instruction)
        chat = model.start_chat(history=history)
        response = chat.send_message(user_message)
        return response.text
    except Exception as e:
        raise RuntimeError(f"Gemini chat call failed: {e}")


def gemini_json(prompt: str, system_instruction: str = "") -> Any:
    json_prompt = (
        prompt
        + "\n\nCRITICAL: Respond ONLY with valid JSON. "
        "No markdown fences, no explanation, no extra text."
    )
    raw = gemini_text(json_prompt, system_instruction)
    raw = raw.strip().lstrip("```json").lstrip("```").rstrip("```").strip()
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        match = re.search(r'\{.*\}|\[.*\]', raw, re.DOTALL)
        if match:
            return json.loads(match.group())
        raise ValueError(f"Could not parse JSON from Gemini: {raw[:300]}")
