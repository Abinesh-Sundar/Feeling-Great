"""FastAPI application for the Feeling Great TEAM-CBT Interactive Workbook."""

from __future__ import annotations

import csv
import hashlib
import hmac
import io
import json
import os
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from fastapi import Body, FastAPI, HTTPException, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse, StreamingResponse
from fastapi.staticfiles import StaticFiles

from .database import DEFAULT_DB_PATH, get_connection, get_database_url, init_db, load_local_env, row_to_entry_dict
from .models import EntryCreate, EntryUpdate, PreferenceSet
from .scoring import compute_scores

FRONTEND_DIST = Path(__file__).resolve().parent.parent / "frontend"
AUTH_COOKIE_NAME = "fg_auth"
PUBLIC_API_PATHS = {"/api/health", "/api/auth/status", "/api/auth/login", "/api/auth/logout"}


def _get_access_code() -> str:
    return os.environ.get("APP_ACCESS_CODE", "").strip()


def _make_auth_token(code: str) -> str:
    return hmac.new(code.encode("utf-8"), b"feeling-great-auth-v1", hashlib.sha256).hexdigest()


def _is_authenticated(request: Request, code: str) -> bool:
    if not code:
        return True
    token = request.cookies.get(AUTH_COOKIE_NAME, "")
    return bool(token) and hmac.compare_digest(token, _make_auth_token(code))


def get_db_path() -> Path:
    env_path = os.environ.get("FEELING_GREAT_DB")
    return Path(env_path) if env_path else DEFAULT_DB_PATH


def create_app(db_path: Path | str | None = None, database_url: str | None = None) -> FastAPI:
    resolved_pg = database_url if database_url is not None else (None if db_path is not None else get_database_url())
    resolved_db = Path(db_path) if db_path else get_db_path()
    init_db(resolved_db, database_url=resolved_pg)

    app = FastAPI(title="Feeling Great TEAM-CBT Workbook API", version="1.0.0")
    app.state.db_path = resolved_db
    app.state.database_url = resolved_pg

    def _conn():
        return get_connection(app.state.db_path, database_url=app.state.database_url)

    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.middleware("http")
    async def passcode_guard(request: Request, call_next):
        code = _get_access_code()
        path = request.url.path
        if code and path.startswith("/api/") and path not in PUBLIC_API_PATHS:
            if not _is_authenticated(request, code):
                return JSONResponse(status_code=401, content={"detail": "Passcode required"})
        return await call_next(request)

    def _insert_summaries(conn, entry_id: int, summaries: list[dict[str, Any]], created_at: str) -> None:
        conn.execute("DELETE FROM assessment_summaries WHERE entry_id = ?", (entry_id,))
        for s in summaries:
            conn.execute(
                """
                INSERT INTO assessment_summaries
                    (entry_id, assessment_type, phase, total_score, max_score, severity, suicidal_flag, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    entry_id,
                    s["assessment_type"],
                    s.get("phase", "single"),
                    s["total_score"],
                    s["max_score"],
                    s["severity"],
                    s.get("suicidal_flag", 0),
                    created_at,
                ),
            )

    @app.get("/api/health")
    def health() -> dict[str, str]:
        return {"status": "ok", "storage": "postgresql" if app.state.database_url else str(app.state.db_path)}

    @app.get("/api/auth/status")
    def auth_status(request: Request) -> dict[str, bool]:
        code = _get_access_code()
        return {"protected": bool(code), "authenticated": _is_authenticated(request, code)}

    @app.post("/api/auth/login")
    def auth_login(body: dict[str, Any] = Body(...)) -> JSONResponse:
        code = _get_access_code()
        if not code:
            return JSONResponse({"authenticated": True})
        submitted = str(body.get("code", "")).strip()
        if not hmac.compare_digest(submitted, code):
            raise HTTPException(status_code=401, detail="Invalid passcode")
        resp = JSONResponse({"authenticated": True})
        resp.set_cookie(
            key=AUTH_COOKIE_NAME,
            value=_make_auth_token(code),
            httponly=True,
            samesite="lax",
            max_age=60 * 60 * 24 * 30,
        )
        return resp

    @app.post("/api/auth/logout")
    def auth_logout() -> JSONResponse:
        resp = JSONResponse({"authenticated": False})
        resp.delete_cookie(AUTH_COOKIE_NAME)
        return resp

    @app.get("/api/dashboard")
    def get_dashboard() -> dict[str, Any]:
        with _conn() as conn:
            total_entries = conn.execute("SELECT COUNT(*) AS cnt FROM exercise_entries").fetchone()["cnt"]
            completed_exercises = [
                r["exercise_id"]
                for r in conn.execute("SELECT DISTINCT exercise_id FROM exercise_entries").fetchall()
            ]
            completed_chapters = [
                r["chapter_id"]
                for r in conn.execute("SELECT DISTINCT chapter_id FROM exercise_entries").fetchall()
            ]
            recent_rows = conn.execute(
                "SELECT * FROM exercise_entries ORDER BY created_at DESC, id DESC LIMIT 10"
            ).fetchall()

            summary_rows = conn.execute(
                """
                SELECT s.*, e.chapter_id, e.session_tag, e.title
                FROM assessment_summaries s
                JOIN exercise_entries e ON e.id = s.entry_id
                ORDER BY s.created_at ASC, s.id ASC
                """
            ).fetchall()

        series: dict[str, list[dict[str, Any]]] = {}
        baseline: dict[str, dict[str, Any]] = {}
        latest: dict[str, dict[str, Any]] = {}
        suicidal_alert = False

        for r in summary_rows:
            atype = r["assessment_type"]
            point = {
                "entry_id": r["entry_id"],
                "chapter_id": r["chapter_id"],
                "session_tag": r["session_tag"],
                "phase": r["phase"],
                "score": r["total_score"],
                "max_score": r["max_score"],
                "severity": r["severity"],
                "created_at": r["created_at"],
            }
            series.setdefault(atype, []).append(point)
            if atype not in baseline:
                baseline[atype] = point
            latest[atype] = point
            if r["suicidal_flag"] == 1:
                suicidal_alert = True

        comparisons: dict[str, Any] = {}
        for atype, base_pt in baseline.items():
            lat_pt = latest[atype]
            b_val = base_pt["score"]
            l_val = lat_pt["score"]
            diff = round(l_val - b_val, 2)
            pct_change = round(((l_val - b_val) / b_val) * 100, 1) if b_val > 0 else None
            comparisons[atype] = {
                "baseline": base_pt,
                "latest": lat_pt,
                "change": diff,
                "pct_change": pct_change,
            }

        return {
            "total_entries": total_entries,
            "completed_exercises": completed_exercises,
            "completed_chapters": completed_chapters,
            "recent_entries": [row_to_entry_dict(r) for r in recent_rows],
            "assessment_series": series,
            "comparisons": comparisons,
            "suicidal_alert": suicidal_alert,
        }

    @app.get("/api/entries")
    def list_entries(
        exercise_id: str | None = Query(default=None),
        chapter_id: str | None = Query(default=None),
        limit: int = Query(default=200, ge=1, le=1000),
    ) -> list[dict[str, Any]]:
        query = "SELECT * FROM exercise_entries WHERE 1=1"
        params: list[Any] = []
        if exercise_id:
            query += " AND exercise_id = ?"
            params.append(exercise_id)
        if chapter_id:
            query += " AND chapter_id = ?"
            params.append(chapter_id)
        query += " ORDER BY created_at DESC, id DESC LIMIT ?"
        params.append(limit)

        with _conn() as conn:
            rows = conn.execute(query, params).fetchall()
        return [row_to_entry_dict(r) for r in rows]

    @app.get("/api/entries/compare")
    def compare_entries(a: int = Query(...), b: int = Query(...)) -> dict[str, Any]:
        with _conn() as conn:
            row_a = conn.execute("SELECT * FROM exercise_entries WHERE id = ?", (a,)).fetchone()
            row_b = conn.execute("SELECT * FROM exercise_entries WHERE id = ?", (b,)).fetchone()
        if not row_a or not row_b:
            raise HTTPException(status_code=404, detail="One or both entries not found")
        entry_a = row_to_entry_dict(row_a)
        entry_b = row_to_entry_dict(row_b)

        scale_deltas: dict[str, Any] = {}
        scales_a = entry_a.get("scores", {}).get("scales", {})
        scales_b = entry_b.get("scores", {}).get("scales", {})
        for k in set(scales_a.keys()) & set(scales_b.keys()):
            va = scales_a[k].get("total", 0)
            vb = scales_b[k].get("total", 0)
            scale_deltas[k] = {
                "a": va,
                "b": vb,
                "change": round(vb - va, 2),
                "pct_change": round(((vb - va) / va) * 100, 1) if va > 0 else None,
            }

        return {"entry_a": entry_a, "entry_b": entry_b, "scale_deltas": scale_deltas}

    @app.get("/api/entries/{entry_id}")
    def get_entry(entry_id: int) -> dict[str, Any]:
        with _conn() as conn:
            row = conn.execute("SELECT * FROM exercise_entries WHERE id = ?", (entry_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Entry not found")
        return row_to_entry_dict(row)

    @app.post("/api/entries", status_code=201)
    def create_entry(item: EntryCreate) -> dict[str, Any]:
        now = item.created_at or datetime.now(timezone.utc).isoformat()
        scores, summaries = compute_scores(item.exercise_id, item.payload)

        with _conn() as conn:
            entry_id = conn.execute_insert(
                """
                INSERT INTO exercise_entries
                    (exercise_id, chapter_id, section_id, title, session_tag, created_at, updated_at, payload_json, scores_json, notes)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    item.exercise_id,
                    item.chapter_id,
                    item.section_id,
                    item.title,
                    item.session_tag,
                    now,
                    now,
                    json.dumps(item.payload),
                    json.dumps(scores),
                    item.notes,
                ),
            )
            _insert_summaries(conn, entry_id, summaries, now)
            row = conn.execute("SELECT * FROM exercise_entries WHERE id = ?", (entry_id,)).fetchone()
        return row_to_entry_dict(row)

    @app.put("/api/entries/{entry_id}")
    def update_entry(entry_id: int, item: EntryUpdate) -> dict[str, Any]:
        with _conn() as conn:
            existing = conn.execute("SELECT * FROM exercise_entries WHERE id = ?", (entry_id,)).fetchone()
            if not existing:
                raise HTTPException(status_code=404, detail="Entry not found")

            new_title = item.title if item.title is not None else existing["title"]
            new_tag = item.session_tag if item.session_tag is not None else existing["session_tag"]
            new_notes = item.notes if item.notes is not None else existing["notes"]
            new_payload = item.payload if item.payload is not None else json.loads(existing["payload_json"])
            now = datetime.now(timezone.utc).isoformat()
            scores, summaries = compute_scores(existing["exercise_id"], new_payload)

            conn.execute(
                """
                UPDATE exercise_entries
                SET title = ?, session_tag = ?, notes = ?, payload_json = ?, scores_json = ?, updated_at = ?
                WHERE id = ?
                """,
                (new_title, new_tag, new_notes, json.dumps(new_payload), json.dumps(scores), now, entry_id),
            )
            _insert_summaries(conn, entry_id, summaries, existing["created_at"])
            row = conn.execute("SELECT * FROM exercise_entries WHERE id = ?", (entry_id,)).fetchone()
        return row_to_entry_dict(row)

    @app.delete("/api/entries/{entry_id}")
    def delete_entry(entry_id: int) -> dict[str, bool]:
        with _conn() as conn:
            cur = conn.execute("DELETE FROM exercise_entries WHERE id = ?", (entry_id,))
            if cur.rowcount == 0:
                raise HTTPException(status_code=404, detail="Entry not found")
        return {"deleted": True}

    @app.get("/api/preferences/{key}")
    def get_preference(key: str) -> dict[str, Any]:
        with _conn() as conn:
            row = conn.execute("SELECT value_json FROM app_preferences WHERE key = ?", (key,)).fetchone()
        return {"key": key, "value": json.loads(row["value_json"]) if row else None}

    @app.put("/api/preferences/{key}")
    def set_preference(key: str, body: PreferenceSet) -> dict[str, Any]:
        now = datetime.now(timezone.utc).isoformat()
        with _conn() as conn:
            conn.execute(
                """
                INSERT INTO app_preferences (key, value_json, updated_at)
                VALUES (?, ?, ?)
                ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at
                """,
                (key, json.dumps(body.value), now),
            )
        return {"key": key, "value": body.value}

    @app.post("/api/import/json")
    def import_json(body: Any = Body(...)) -> dict[str, int]:
        entries = body.get("entries", []) if isinstance(body, dict) else body
        if not isinstance(entries, list):
            raise HTTPException(status_code=400, detail="Expected an entries list or {entries: [...]}")

        imported = 0
        skipped = 0
        with _conn() as conn:
            existing_keys = {
                (r["exercise_id"], r["created_at"], r["session_tag"])
                for r in conn.execute("SELECT exercise_id, created_at, session_tag FROM exercise_entries").fetchall()
            }
            for raw in entries:
                if not isinstance(raw, dict):
                    skipped += 1
                    continue
                exercise_id = raw.get("exercise_id")
                chapter_id = raw.get("chapter_id")
                section_id = raw.get("section_id")
                title = raw.get("title")
                payload = raw.get("payload")
                if not (exercise_id and chapter_id and section_id and title and isinstance(payload, dict)):
                    skipped += 1
                    continue
                session_tag = str(raw.get("session_tag") or "")
                now_iso = datetime.now(timezone.utc).isoformat()
                created_at = str(raw.get("created_at") or now_iso)
                updated_at = str(raw.get("updated_at") or created_at)
                notes = str(raw.get("notes") or "")

                key = (exercise_id, created_at, session_tag)
                if key in existing_keys:
                    skipped += 1
                    continue

                scores, summaries = compute_scores(exercise_id, payload)
                entry_id = conn.execute_insert(
                    """
                    INSERT INTO exercise_entries
                        (exercise_id, chapter_id, section_id, title, session_tag, created_at, updated_at, payload_json, scores_json, notes)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        exercise_id,
                        chapter_id,
                        section_id,
                        title,
                        session_tag,
                        created_at,
                        updated_at,
                        json.dumps(payload),
                        json.dumps(scores),
                        notes,
                    ),
                )
                _insert_summaries(conn, entry_id, summaries, created_at)
                existing_keys.add(key)
                imported += 1

        return {"imported": imported, "skipped": skipped}

    @app.get("/api/export/json")
    def export_json() -> JSONResponse:
        with _conn() as conn:
            rows = conn.execute("SELECT * FROM exercise_entries ORDER BY created_at DESC").fetchall()
        data = [row_to_entry_dict(r) for r in rows]
        return JSONResponse(
            content={"exported_at": datetime.now(timezone.utc).isoformat(), "entries": data},
            headers={"Content-Disposition": "attachment; filename=feeling_great_export.json"},
        )

    @app.get("/api/export/csv")
    def export_csv() -> StreamingResponse:
        with _conn() as conn:
            rows = conn.execute("SELECT * FROM exercise_entries ORDER BY created_at DESC").fetchall()
        buf = io.StringIO()
        writer = csv.writer(buf)
        writer.writerow(["id", "created_at", "section_id", "chapter_id", "exercise_id", "title", "session_tag", "scores_json", "notes"])
        for r in rows:
            writer.writerow([r["id"], r["created_at"], r["section_id"], r["chapter_id"], r["exercise_id"], r["title"], r["session_tag"], r["scores_json"], r["notes"]])
        buf.seek(0)
        return StreamingResponse(
            iter([buf.getvalue()]),
            media_type="text/csv",
            headers={"Content-Disposition": "attachment; filename=feeling_great_export.csv"},
        )

    # Serve frontend static files directly
    if FRONTEND_DIST.exists():
        src_dir = FRONTEND_DIST / "src"
        if src_dir.exists():
            app.mount("/src", StaticFiles(directory=str(src_dir)), name="src")

        @app.get("/{full_path:path}")
        def serve_spa(full_path: str):
            if full_path.startswith("api/"):
                raise HTTPException(status_code=404, detail="Not found")
            target = FRONTEND_DIST / full_path
            if target.is_file():
                return FileResponse(target)
            return FileResponse(FRONTEND_DIST / "index.html")

    return app


load_local_env()
app = create_app()
