# Architecture and API

## Learning model

The practice engine in backend/app/logic.py recognises fixed examples. Free text goes to the model in provider.py. A single analysis uses two perspectives within one structured response. The robots visualise possible readings rather than independent trained models. Quantity × price is computed with Decimal. The budget comparison floors overspend at zero. Dates in the Work and Meeting templates use Asia/Kolkata. Two possible times are illustrative until the learner chooses one.

Initial coverage = round(100 × clear facts / (clear facts + missing fields)). A completed form shows field coverage only. Answers can still be wrong. Live Retest both robots sends the chosen rewrite for another evaluation. In local Shopping the selected option determines the confirmed total. The calendar download includes an IST-derived start and a generic title to avoid putting message details on a calendar.

The puzzle engine implements stable extraction versus swapping, first occurrence versus dropping repeats, ranking with ties, stable grouping and numeric ordering. The server checks the chosen rule on four examples including empty and negative cases. The frontend replays input/output on further examples. Free-text classification requires live mode. No model code is executed.

Pass & play compares quantity, owner and timing. The score is the percentage of identical selections. It is a cooperative game on one device, without secure identity separation. Progress stores at most 150 activity summaries in localStorage. Practice XP is awarded once per recorded solved puzzle and once per scenario per IST day within retained history. Resetting history starts over. No XP is submitted to the hackathon.

## Service map

Use the interactive FastAPI page at /docs for schemas. Send X-Twins: 1 on POST. Use a client that sends Content-Length and retains cookies. Normal use through the web app handles both.

| Method and route | Purpose |
|---|---|
| GET /api/health | App readiness, not provider availability |
| GET /api/capabilities | Whether live calls are configured, templates and usage counts |
| POST /api/analyze | Message with text, lang, live, optional price and budget |
| POST /api/clarify or /api/rewrite | Original message, analysis and ordered answers |
| POST /api/prism | Two yes-probability estimates for an action card |
| POST /api/translate | Message with target lang |
| POST /api/speak?voice=a | Short WAV, use b for the second speaker |
| POST /api/transcribe?consent=true | Multipart file, WAV 16 kHz mono 16-bit, 20 seconds maximum |
| POST /api/documents/analyze?consent=true&lang=en-IN | Multipart file, PDF up to four pages or PNG/JPG up to 12 MP, max 4 MB. First Markdown result, up to 4,000 characters |
| POST /api/challenges/validate | Puzzle index 0–4, choice or live instruction |

The app uses local browser history instead of server profiles. Tests do not require a real key. Keep the single-worker default. Anonymous cookies identify sessions, not people. The live gate checks a short cooldown and session/server operation counts. A document operation can include several provider calls. Repeated text requests can reuse responses in the current tab. No billing guarantee. Private media is processed in memory or temporary framework storage and sent to Sarvam only for explicit processing. Provider retention rules apply. Refresh between users and clear browser history in Progress. Never run an unrestricted public demo on a shared production key.

## Operating limits

Free hosting can suspend services and discard SQLite. Cold starts, unsupported language/voice combinations, model schema errors and document processing times over the polling window can interrupt the flow. Use small samples. Review extracted documents, amounts, names, negations and relative dates before reuse. Rebuild frontend after edits. To work on the UI separately start Uvicorn on 8000 and run npm run dev --prefix frontend in another terminal. Vite proxies /api.
