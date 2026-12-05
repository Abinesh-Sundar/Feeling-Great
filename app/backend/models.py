"""Pydantic models for the Feeling Great API."""

from __future__ import annotations

from typing import Any
from pydantic import BaseModel, Field


class EntryCreate(BaseModel):
    exercise_id: str
    chapter_id: str
    section_id: str
    title: str
    session_tag: str = ""
    payload: dict[str, Any] = Field(default_factory=dict)
    notes: str = ""
    created_at: str | None = None


class EntryUpdate(BaseModel):
    title: str | None = None
    session_tag: str | None = None
    payload: dict[str, Any] | None = None
    notes: str | None = None


class PreferenceSet(BaseModel):
    value: Any
