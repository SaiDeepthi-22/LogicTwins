"""Run manually from the root with python -m backend.smoke_test."""

import os
from .app.provider import analyze
from .app.logic import Message, cases

if __name__ == "__main__":
    if (
        not os.getenv("SARVAM_API_KEY")
        or os.getenv("ENABLE_LIVE_AI", "").lower() != "true"
    ):
        raise SystemExit("Set SARVAM_API_KEY and ENABLE_LIVE_AI=true first.")
    try:
        a = analyze(Message(text=cases[0][1], live=True))
        print(
            "Received a structured reply. Quantities:",
            a.a.units,
            a.b.units,
            "Questions:",
            len(a.gaps),
        )
    except Exception as e:
        raise SystemExit(
            "No validated result. Check access, credits, network or schema. Status: "
            + str(getattr(e, "status_code", "unknown"))
        ) from None
