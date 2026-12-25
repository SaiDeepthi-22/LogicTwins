# LogicTwins AI · Think before you send

**Sarvam Year-End Hackathon 2026 · Resolution 04 · Learn a New Skill**  
Samatham Sai Deepthi · [GitHub](https://github.com/SaiDeepthi-22)

![LogicTwins simulation](docs/screenshots/home1350.png)

Would you buy two notebooks or four? An instruction can sound perfectly reasonable until two people act on it differently. LogicTwins gives learners a place to spot an assumption, ask a question and practise a more precise message.

## Try it

See [START_HERE](START_HERE.md) for the complete beginner walkthrough and Render commands. From the root with Python 3.12, Node 24 and an active virtual environment:

```sh
python -m pip install -r backend/requirements.txt
npm ci --prefix frontend
npm run build --prefix frontend
python -m uvicorn backend.app.main:app --port 8000
```

Open http://localhost:8000. The default practice path requires no API key. Choose Shopping, enter 60 per notebook and a 180 budget. Compare ₹120 with ₹240, select two each and review the action card. Copy it, save text or print to PDF. Try Meeting for an IST reminder. Select Pass & play for a real sender and receiver, then Practice for five coding puzzles. Progress summarises activity on your device.

![Two possible readings](docs/screenshots/result1350.png)

## What runs where

```mermaid
flowchart TD
  U[React interface] --> F[FastAPI]
  F --> L[Local examples and Python checks]
  F --> Q[Request limits and consent]
  Q --> M[Sarvam text and decisions]
  Q --> V[Voice and document processing]
  M --> R[Validated results]
  V --> R
  L --> R
  R --> C[Comparison and clarification]
  C --> A[Action card and optional recheck]
```

The frontend uses Vite, Tailwind, Framer Motion, Recharts and original SVG robots. FastAPI validates data through Pydantic. Python Decimal handles amounts. SQLAlchemy stores quota counters in SQLite. Only summary progress stays in browser storage. The sender's answers in Pass & play stay in component memory and are hidden from the ordinary receiver view.

## Live adapters

Set SARVAM_API_KEY and ENABLE_LIVE_AI=true on the server, then switch modes in Settings. [API quickstart](https://docs.sarvam.ai/api/getting-started/quickstart). All six integrations have offline test coverage. None has been verified against a paid account in this package.

| Product | Action |
|---|---|
| Sarvam 105B | Analyse text, classify a puzzle instruction, rewrite and optionally recheck |
| Saaras | Transcribe a voice note for editing |
| Bulbul | Hear an interpretation or the first 800 characters of an action card |
| Mayura | Translate an action card on demand, up to 950 characters |
| Document AI | Parse a PDF or image into text for review before analysis |
| Prism | Estimate actionability and contradiction probability |

| Language | Local coverage | Live status |
|---|---|---|
| English | Seven scenarios and primary interface | Manual test pending |
| Telugu and Hindi | Shopping example, selected controls and cards | Manual text, voice and pronunciation checks pending |
| Tamil, Kannada, Malayalam, Marathi, Bengali, Gujarati, Punjabi, Odia | Translation target menu only | Verify individually before claiming |

## Verification and scope

Run `python -m pytest -q` and `npm test --prefix frontend`. See [testing](docs/testing_report.md), [architecture and API](docs/technical.md), [submission answers](SUBMISSION.md) and [demo](docs/demo.md).

Do not upload sensitive material. Live outputs and confidence estimates can be wrong. Verify names, quantities and dates. The app prepares messages locally for you to send. Local examples have fixed readings and structured rewrites. The coverage percentage is an educational measure. No certified learning outcomes are claimed. Current sharing is same-device or via exported cards. Future work includes private expiring links, broader language review and a study comparing actual misunderstandings before and after rewriting.

Live URL and video are pending deployment and recording. Add verified links here before submission.
