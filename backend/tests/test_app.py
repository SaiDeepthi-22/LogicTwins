import tempfile, os, io, wave, zipfile
from types import SimpleNamespace as NS
import pytest, httpx
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sarvamai import SarvamAI
from decimal import Decimal
from datetime import datetime
from pathlib import Path
import uuid

temp = tempfile.TemporaryDirectory()
os.environ.update(
    ENABLE_LIVE_AI="false", DATABASE_URL="sqlite:///" + temp.name + "/test.db"
)
from backend.app import main as m, provider as ai
from backend.app.arena import check, algorithm
from backend.app.logic import cases, Message, practice, score


@pytest.fixture
def c():
    return TestClient(m.app, headers={"X-Twins": "1"})


@pytest.mark.parametrize("i", range(7))
def test_scenarios(c, i):
    obj = {"text": cases[i][1], "price": "60", "budget": "180"}
    a = c.post("/api/analyze", json=obj).json()
    assert a["score"] == score(a["facts"], a["gaps"])
    if i == 0:
        assert a["impact"] == dict(
            totals=["120", "240"], difference="120", over=[0, 60]
        )
    if i == 6:
        assert a["score"] == 100 and a["a"]["action"] == a["b"]["action"]
    answers = [
        g["options"][-1] if g["options"] else "2026-12-28T10:00" for g in a["gaps"]
    ]
    out = c.post("/api/clarify", json=dict(original=obj, analysis=a, answers=answers))
    assert out.status_code == 200 and "Checklist" in out.json()
    if i == 0:
        assert "four notebooks" in out.json()["Simple"]


@pytest.mark.parametrize("i", range(5))
def test_puzzle(c, i):
    for choice in ("basic", "precise", "alternative"):
        data = c.post(
            "/api/challenges/validate", json=dict(index=i, choice=choice)
        ).json()
        assert data["passed"] == (choice == "precise")
        assert len(data["cases"]) == 4


@pytest.mark.parametrize("s", ["", "  ", "a" * 4201, "random", "తెలుగు"])
def test_input(c, s):
    assert c.post("/api/analyze", json={"text": s}).status_code == 422


def test_disabled(c):
    assert (
        c.post("/api/analyze", json={"text": "hello", "live": True}).status_code == 503
    )
    assert c.get("/api/health").json()["ok"]
    assert not c.get("/api/capabilities").json()["live"]


def test_upload(c):
    assert (
        c.post("/api/documents/analyze", files={"file": ("a.pdf", b"abc")}).status_code
        == 400
    )
    assert (
        c.post(
            "/api/documents/analyze?consent=true", files={"file": ("a.pdf", b"abc")}
        ).status_code
        == 422
    )


def test_limits(c, monkeypatch):
    monkeypatch.setattr(m, "live", True)
    monkeypatch.setenv("MAX_REQUESTS_PER_SESSION", "1")
    monkeypatch.setattr(ai, "translate", lambda x: "hello")
    assert c.post("/api/translate", json={"text": "नमस्ते"}).json()["text"] == "hello"
    assert c.post("/api/prism", json={"text": "abc"}).status_code == 429
    assert TestClient(m.app).get("/api/capabilities").json()["usage"][1][0] == 0


def test_bad_ai(monkeypatch, c):
    monkeypatch.setattr(m, "live", True)
    monkeypatch.setattr(ai, "ask", lambda *args: {"bad": "object"})
    assert (
        c.post("/api/analyze", json={"text": "hello", "live": True}).status_code == 502
    )


def test_sdk(monkeypatch):
    paths = []

    def handler(req):
        path = req.url.path
        paths.append(path)
        if "chat" in path:
            import json

            d = practice(Message(text=cases[0][1])).model_dump()
            data = {
                "id": "x",
                "object": "chat.completion",
                "created": 1,
                "model": "sarvam-105b",
                "choices": [
                    {
                        "index": 0,
                        "message": {"role": "assistant", "content": json.dumps(d)},
                        "finish_reason": "stop",
                    }
                ],
                "usage": {
                    "completion_tokens": 1,
                    "prompt_tokens": 2,
                    "total_tokens": 3,
                },
            }
        elif "speech-to-text" in path:
            data = dict(transcript="hello", language_code="en-IN", request_id="test")
        elif "text-to-speech" in path:
            data = dict(audios=["YWJj"], request_id="test")
        elif "translate" in path:
            data = dict(
                translated_text="test", request_id="test", source_language_code="en-IN"
            )
        else:
            data = dict(
                answers={k: dict(type="noul", noul=0.3) for k in ["clear", "conflict"]},
                model="sarvam-prism",
                usage=dict(input_tokens=10, output_tokens=0),
                id="x",
                created=1,
            )
        return httpx.Response(200, json=data)

    mock = SarvamAI(
        api_subscription_key="mock",
        httpx_client=httpx.Client(transport=httpx.MockTransport(handler)),
    )
    monkeypatch.setattr(ai, "client", lambda: mock)
    msg = Message(text="రెండు పుస్తకాలు", lang="te-IN")
    assert ai.analyze(msg).category == "Shopping"
    assert ai.speech(msg, "a") == b"abc"
    assert ai.translate(msg) == "test"
    assert ai.extract(b"data", ("wav", "audio/wav"), True, "te-IN") == "hello"
    assert ai.prism("test")["clear"] == 30
    assert len(paths) == 5


def test_doc(monkeypatch):
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w") as z:
        z.writestr("test.md", "Assignment")
    from contextlib import contextmanager

    @contextmanager
    def download(*args, **kwargs):
        yield NS(raise_for_status=lambda: None, iter_bytes=lambda: [buf.getvalue()])

    monkeypatch.setattr(ai.httpx, "stream", download)
    monkeypatch.setattr(
        ai,
        "client",
        lambda: NS(
            doc_ai=NS(
                parse=lambda **kw: NS(job_id="x"),
                get_status=lambda **kw: NS(status="completed"),
                get_download_url=lambda **kw: NS(url="https://example.com"),
            )
        ),
    )
    assert ai.extract(b"x", ("pdf", "application/pdf"), False, "en-IN") == "Assignment"


def test_audio():
    buf = io.BytesIO()
    with wave.open(buf, "wb") as w:
        w.setparams((1, 2, 16000, 0, "NONE", ""))
        w.writeframes(b"00" * 500)
    assert ai.validate(buf.getvalue(), True)[0] == "wav"


def test_auth(c):
    assert (
        TestClient(m.app).post("/api/analyze", json={"text": "ok"}).status_code == 403
    )
    assert (
        c.post("/api/analyze", json={"text": cases[0][1], "price": "-1"}).status_code
        == 422
    )


@pytest.mark.parametrize("lang", ["te-IN", "hi-IN"])
def test_local_language(c, lang):
    msg = {"lang": lang, "text": m.regional[lang][0]}
    result = c.post("/api/analyze", json=msg).json()
    final = c.post(
        "/api/rewrite",
        json=dict(
            original=msg, analysis=result, answers=[result["gaps"][0]["options"][1]]
        ),
    ).json()
    assert final["Simple"] == m.regional[lang][4][1]


def test_dates():
    from backend.app.logic import timeline, date

    assert timeline("Work", date(2026, 12, 25))[0].startswith("01 Jan 2027")
    assert timeline("Meeting", date(2026, 12, 31))[1].startswith("01 Jan 2027")
