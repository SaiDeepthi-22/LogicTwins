from pathlib import Path
import os, secrets, threading, time
from datetime import datetime
from fastapi import FastAPI, HTTPException, Request, Response, UploadFile
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from fastapi.exceptions import RequestValidationError
from sqlalchemy import create_engine, text
from .logic import Message, report, practice, cases, Analysis, regional
from . import provider as ai
from pydantic import BaseModel, Field
from typing import Literal

app = FastAPI(title="LogicTwins")
live = os.getenv("ENABLE_LIVE_AI", "false").lower() == "true" and bool(
    os.getenv("SARVAM_API_KEY")
)
db = create_engine(os.getenv("DATABASE_URL", "sqlite:///./twins.db"))
with db.begin() as conn:
    conn.execute(
        text(
            "CREATE TABLE IF NOT EXISTS usage_counts (k VARCHAR(140) PRIMARY KEY, n INTEGER NOT NULL)"
        )
    )
lock = threading.Lock()
sessions = set()
recent = {}


@app.exception_handler(RequestValidationError)
async def bad(req, exc):
    return JSONResponse({"detail": "Check input lengths, language and amounts."}, 422)


@app.middleware("http")
async def protect(req: Request, call_next):
    if req.method not in ("GET", "HEAD"):
        if req.headers.get("x-twins") != "1":
            return JSONResponse({"detail": "Use the application interface."}, 403)
        if (
            not req.headers.get("content-length", "").isdigit()
            or int(req.headers["content-length"]) > 4500000
        ):
            return JSONResponse({"detail": "Maximum upload is 4 MB."}, 413)
    sid = req.cookies.get("lt")
    if sid not in sessions:
        sid = secrets.token_hex(16)
        if len(sessions) > 50000:
            sessions.clear()
        sessions.add(sid)
    req.state.sid = sid
    resp = await call_next(req)
    if sid != req.cookies.get("lt"):
        resp.set_cookie(
            "lt",
            sid,
            httponly=True,
            samesite="strict",
            secure=req.url.scheme == "https",
        )
    resp.headers["Cache-Control"] = "no-store"
    return resp


def counters(sid, add=False):
    day = str(datetime.now(ai.IST).date())
    vals = []
    with lock, db.begin() as c:
        for k, limit in [
            (day, int(os.getenv("MAX_REQUESTS_PER_DAY", 120))),
            (day + sid, int(os.getenv("MAX_REQUESTS_PER_SESSION", 12))),
        ]:
            n = (
                c.execute(
                    text("SELECT n FROM usage_counts WHERE k=:k"), {"k": k}
                ).scalar()
                or 0
            )
            if add:
                if n >= limit:
                    raise HTTPException(
                        429, "Daily request limit reached. Try local practice."
                    )
                c.execute(
                    text(
                        "INSERT INTO usage_counts(k,n) VALUES (:k,1) ON CONFLICT(k) DO UPDATE SET n=usage_counts.n+1"
                    ),
                    {"k": k},
                )
            vals.append([n, limit])
        if add:
            c.execute(text("DELETE FROM usage_counts WHERE k<:day"), {"day": day})
    return vals


def paid(req):
    if not live:
        raise HTTPException(503, "Live services disabled. Use local practice.")
    key = (req.state.sid, req.url.path)
    now = time.monotonic()
    if now - recent.get(key, 0) < 1:
        raise HTTPException(429, "Wait a moment before repeating this request.")
    recent[key] = now
    counters(req.state.sid, True)


def call(fn, *args):
    try:
        return fn(*args)
    except Exception as ex:
        code = getattr(ex, "status_code", None)
        msg = {
            401: "Invalid key",
            402: "Check your Indus balance",
            403: "Check key or access",
            429: "Rate limited. Try later",
            503: "Service unavailable",
        }
        if code in msg:
            raise HTTPException(code, msg[code]) from None
        raise HTTPException(
            502,
            "Sarvam did not return a usable response. Check format, language or service availability.",
        ) from None


@app.get("/api/health")
def health():
    return {"ok": True}


@app.get("/api/capabilities")
def cap(request: Request):
    return {
        "live": live,
        "usage": counters(request.state.sid),
        "local": {k: v[0] for k, v in regional.items()},
        "cases": [[r[0], r[1]] for r in cases],
    }


@app.post("/api/analyze")
def analyze(m: Message, request: Request):
    if m.live:
        paid(request)
        a = call(ai.analyze, m)
    else:
        try:
            a = practice(m)
        except ValueError as e:
            raise HTTPException(422, str(e))
    return report(a, m)


class Confirm(BaseModel):
    original: Message
    analysis: Analysis
    answers: list[str] = Field(max_length=8)


@app.post("/api/clarify")
@app.post("/api/rewrite")
def rewrite(p: Confirm, request: Request):
    a = p.analysis
    if not p.original.live:
        try:
            a = practice(p.original)
        except ValueError:
            raise HTTPException(422, "Choose a sample first.")
    if len(p.answers) != len(a.gaps) or any(
        not x.strip() or len(x) > 300 for x in p.answers
    ):
        raise HTTPException(422, "Complete every question first.")
    rules = [g.field + " — " + x.strip() for g, x in zip(a.gaps, p.answers)]
    if p.original.live:
        paid(request)
        d = call(
            ai.ask,
            "Return JSON with keys Simple, Professional, Friendly, Short, Checklist, each a short string. Rewrite the task in the requested language using only the facts and confirmed clarifications. Replace ambiguity, never add detail. Preserve names, dates, prices, quantities. Use a newline per checklist item.",
            dict(input=p.original.text, answers=rules, language=p.original.lang),
        )
        if not isinstance(d, dict) or not all(
            isinstance(d.get(k), str) and d[k].strip()
            for k in ["Simple", "Professional", "Friendly", "Short", "Checklist"]
        ):
            raise HTTPException(502, "Incomplete rewrite. Review your answers.")
        return {
            k: d[k]
            for k in ["Simple", "Professional", "Friendly", "Short", "Checklist"]
        }
    if (
        p.original.lang in regional
        and p.original.text == regional[p.original.lang][0]
        and p.answers[0] in regional[p.original.lang][3]
    ):
        r = regional[p.original.lang]
        return dict(
            Simple=r[4][r[3].index(p.answers[0])],
            Checklist="\n".join("☐ " + v for v in a.facts + p.answers),
        )
    if a.category == "Shopping" and rules and p.answers[0] in a.gaps[0].options:
        s = [
            "Buy two notebooks total, one for Ravi and one for Priya.",
            "Buy four notebooks total, two for Ravi and two for Priya.",
        ][a.gaps[0].options.index(p.answers[0])]
    else:
        s = ". ".join(a.facts + rules) + "."
    return dict(
        Simple=s,
        Professional="Please confirm the following plan. " + s,
        Friendly="Hi! Could you help with this? " + s + " Thanks!",
        Short=" • ".join(a.facts + rules),
        Checklist="\n".join("☐ " + v for v in a.facts + rules),
    )


@app.post("/api/prism")
def prism(m: Message, request: Request):
    paid(request)
    return call(ai.prism, m.text)


@app.post("/api/translate")
def translate(m: Message, request: Request):
    if len(m.text) > 950:
        raise HTTPException(422, "Translate up to 950 characters at a time.")
    paid(request)
    return {"text": call(ai.translate, m)}


@app.post("/api/speak")
def speak(m: Message, request: Request, voice: str = "a"):
    paid(request)
    return Response(call(ai.speech, m, voice), media_type="audio/wav")


@app.post("/api/documents/analyze")
@app.post("/api/transcribe")
def upload(
    request: Request,
    file: UploadFile,
    consent: bool = False,
    lang: Literal["en-IN", "hi-IN", "te-IN"] = "en-IN",
):
    if not consent:
        raise HTTPException(400, "Consent required")
    data = file.file.read(4000001)
    audio = request.url.path.endswith("transcribe")
    try:
        if not 0 < len(data) <= 4000000:
            raise ValueError()
        kind = ai.validate(data, audio)
    except Exception:
        raise HTTPException(
            422,
            "Use a PDF up to 4 pages, PNG/JPG or a 16 kHz mono WAV up to 20s, under 4 MB.",
        )
    paid(request)
    s = call(ai.extract, data, kind, audio, lang)
    if not s:
        raise HTTPException(422, "No text detected")
    return {"text": s[:4000], "partial": len(s) > 4000 or s.startswith("[Partial")}


root = Path(__file__).resolve().parents[2] / "frontend/dist"
if (root / "assets").exists():
    app.mount("/assets", StaticFiles(directory=root / "assets"))


@app.get("/{path:path}")
def home(path: str):
    if path.startswith("api/") or not (root / "index.html").exists():
        raise HTTPException(404)
    return FileResponse(root / "index.html")


from .arena import Rule, targets, check


@app.post("/api/challenges/validate")
def validate_rule(m: Rule, request: Request):
    choice = m.choice
    if m.instruction.strip():
        paid(request)
        d = call(
            ai.ask,
            'Classify learner instruction only. Return {"choice":"precise"} if base AND required rule explicit, "alternative" if base and alternative specified, "basic" if base only, "other" for unrelated, ambiguous main action or contradictions. Never assume missing constraints.',
            dict(
                zip(
                    ["task", "required", "alternative", "learner"],
                    [*targets[m.index], m.instruction],
                )
            ),
        )
        choice = d.get("choice") if isinstance(d, dict) else None
        if choice not in ("precise", "basic", "alternative"):
            raise HTTPException(
                422, "Describe this puzzle’s action and the rule more clearly."
            )
    return check(m.index, choice)
