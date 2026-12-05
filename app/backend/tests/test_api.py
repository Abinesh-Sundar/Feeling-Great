"""Tests for SQLite persistence, book-accurate scoring, retake/compare, and FastAPI endpoints."""

from __future__ import annotations

from pathlib import Path
from fastapi.testclient import TestClient

from backend.main import create_app
from backend.scoring import score_single_scale


def test_scoring_keys_boundaries():
    assert score_single_scale("depression", [0, 0, 0, 0, 0])["severity"] == "No symptoms"
    assert score_single_scale("depression", [1, 1, 0, 0, 0])["severity"] == "Borderline"
    assert score_single_scale("anxiety", [1, 1, 1, 1, 1])["severity"] == "Mild"
    assert score_single_scale("depression", [2, 2, 2, 2, 2])["severity"] == "Moderate"
    assert score_single_scale("depression", [3, 3, 3, 3, 3])["severity"] == "Severe"
    assert score_single_scale("anxiety", [4, 4, 4, 4, 4])["severity"] == "Extreme"

    assert score_single_scale("relationship", [2, 2, 2, 2, 2])["severity"] == "Extremely dissatisfied"
    assert score_single_scale("relationship", [6, 6, 6, 6, 5])["severity"] == "Extremely satisfied"

    assert score_single_scale("happiness", [0, 0, 0, 0, 1])["severity"] == "No happiness"
    assert score_single_scale("happiness", [4, 4, 4, 4, 4])["severity"] == "Tremendous happiness"
    assert score_single_scale("willingness", [0, 0, 0, 0, 0])["severity"] == "Unwilling"
    assert score_single_scale("willingness", [4, 4, 4, 4, 4])["severity"] == "Totally willing"


def test_crud_retake_compare_and_dashboard(tmp_path: Path):
    db_file = tmp_path / "test_fg.db"
    app = create_app(db_path=db_file)
    client = TestClient(app)

    # Health check
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"

    # Create Baseline (Chapter 1)
    r1 = client.post(
        "/api/entries",
        json={
            "exercise_id": "ch1_assessment",
            "chapter_id": "ch1",
            "section_id": "sec1",
            "title": "Chapter 1 Assessment",
            "session_tag": "Baseline",
            "created_at": "2026-12-01T10:00:00+00:00",
            "payload": {
                "phase": "baseline",
                "scales": {
                    "depression": [3, 3, 3, 3, 2],  # 14 Severe
                    "anxiety": [4, 3, 3, 3, 3],     # 16 Extreme
                    "happiness": [1, 1, 0, 1, 1],   # 4 Some happiness
                },
            },
        },
    )
    assert r1.status_code == 201
    e1 = r1.json()
    assert e1["scores"]["scales"]["depression"]["total"] == 14
    assert e1["scores"]["scales"]["depression"]["severity"] == "Severe"
    assert e1["scores"]["scales"]["anxiety"]["severity"] == "Extreme"

    # Retake (Chapter 28)
    r2 = client.post(
        "/api/entries",
        json={
            "exercise_id": "ch1_assessment",
            "chapter_id": "ch28",
            "section_id": "sec4",
            "title": "Chapter 28 Retake",
            "session_tag": "Retake 1",
            "created_at": "2026-12-05T10:00:00+00:00",
            "payload": {
                "phase": "retake",
                "scales": {
                    "depression": [0, 1, 0, 0, 1],  # 2 Borderline
                    "anxiety": [1, 0, 1, 0, 0],     # 2 Borderline
                    "happiness": [3, 3, 3, 4, 3],   # 16 Extreme happiness
                },
            },
        },
    )
    assert r2.status_code == 201
    e2 = r2.json()

    # Compare e1 vs e2
    cmp_res = client.get(f"/api/entries/compare?a={e1['id']}&b={e2['id']}")
    assert cmp_res.status_code == 200
    deltas = cmp_res.json()["scale_deltas"]
    assert deltas["depression"]["change"] == -12
    assert deltas["anxiety"]["change"] == -14
    assert deltas["happiness"]["change"] == 12

    # Dashboard
    dash = client.get("/api/dashboard").json()
    assert dash["total_entries"] == 2
    assert "ch1_assessment" in dash["completed_exercises"]
    assert dash["comparisons"]["depression"]["baseline"]["score"] == 14
    assert dash["comparisons"]["depression"]["latest"]["score"] == 2
    assert dash["suicidal_alert"] is False

    # Suicidal alert flag check
    r3 = client.post(
        "/api/entries",
        json={
            "exercise_id": "ch31_brief_mood",
            "chapter_id": "ch31",
            "section_id": "sec5",
            "title": "Brief Mood Survey",
            "payload": {
                "phase": "before",
                "scales": {"depression": [2, 2, 2, 2, 2], "suicidal": [1, 0, 0]},
            },
        },
    )
    assert r3.status_code == 201
    assert r3.json()["scores"]["suicidal_flag"] is True
    assert client.get("/api/dashboard").json()["suicidal_alert"] is True

    # Daily Mood Journal scoring
    r4 = client.post(
        "/api/entries",
        json={
            "exercise_id": "ch10_daily_mood_journal",
            "chapter_id": "ch10",
            "section_id": "sec1",
            "title": "Daily Mood Journal",
            "payload": {
                "event": "Difficult meeting",
                "emotions": [
                    {"group": "Sad, blue, depressed, down, unhappy", "now": 80, "goal": 10, "after": 10},
                    {"group": "Anxious, worried, panicky, nervous, frightened", "now": 90, "goal": 15, "after": 5},
                ],
                "thoughts": [
                    {"negative": "I bombed it", "now": 90, "after": 10, "distortions": ["AON", "OG"], "positive": "I did okay overall.", "belief": 100}
                ],
            },
        },
    )
    assert r4.status_code == 201
    assert r4.json()["scores"]["emotions_summary"]["avg_now"] == 85.0
    assert r4.json()["scores"]["emotions_summary"]["avg_after"] == 7.5

    # Export JSON & CSV
    assert client.get("/api/export/json").status_code == 200
    assert client.get("/api/export/csv").status_code == 200

    # Delete entry
    assert client.delete(f"/api/entries/{e1['id']}").status_code == 200
    assert client.get(f"/api/entries/{e1['id']}").status_code == 404


def test_export_import_json_roundtrip(tmp_path: Path):
    src_app = create_app(db_path=tmp_path / "src.db")
    src_client = TestClient(src_app)
    src_client.post(
        "/api/entries",
        json={
            "exercise_id": "ch1_assessment",
            "chapter_id": "ch1",
            "section_id": "sec1",
            "title": "Chapter 1 Assessment",
            "session_tag": "Local Baseline",
            "created_at": "2026-12-01T09:00:00+00:00",
            "payload": {"phase": "baseline", "scales": {"depression": [2, 2, 2, 2, 2]}},
        },
    )
    exported = src_client.get("/api/export/json").json()

    dst_app = create_app(db_path=tmp_path / "dst.db")
    dst_client = TestClient(dst_app)
    res1 = dst_client.post("/api/import/json", json=exported)
    assert res1.status_code == 200
    assert res1.json() == {"imported": 1, "skipped": 0}

    # Re-importing the exact same export skips duplicates
    res2 = dst_client.post("/api/import/json", json=exported)
    assert res2.status_code == 200
    assert res2.json() == {"imported": 0, "skipped": 1}

    dash = dst_client.get("/api/dashboard").json()
    assert dash["total_entries"] == 1
    assert dash["comparisons"]["depression"]["baseline"]["score"] == 10


def test_passcode_protection(tmp_path: Path, monkeypatch):
    monkeypatch.setenv("APP_ACCESS_CODE", "secret-1234")
    app = create_app(db_path=tmp_path / "auth.db")
    client = TestClient(app)

    status = client.get("/api/auth/status").json()
    assert status == {"protected": True, "authenticated": False}
    assert client.get("/api/dashboard").status_code == 401

    bad = client.post("/api/auth/login", json={"code": "wrong"})
    assert bad.status_code == 401

    ok = client.post("/api/auth/login", json={"code": "secret-1234"})
    assert ok.status_code == 200
    assert client.get("/api/auth/status").json() == {"protected": True, "authenticated": True}
    assert client.get("/api/dashboard").status_code == 200
