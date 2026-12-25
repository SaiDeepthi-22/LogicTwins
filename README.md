# LogicTwins AI — Think Before You Send

### One Message. Two Interpretations. Zero Misunderstandings.

**Sarvam Year-End Hackathon 2026 | Resolution 04 — Learn a New Skill**

**Developed by:** Samatham Sai Deepthi

**Live Application:** https://logictwins.onrender.com

**GitHub Repository:** https://github.com/SaiDeepthi-22/LogicTwins

**Technology:** React · FastAPI · Python · Sarvam AI · Tailwind CSS · Render

![LogicTwins AI Home Page](docs/screenshots/home1350.png)

---

## About the Project

**LogicTwins AI** is a multilingual, AI-powered communication intelligence and learning platform that helps people identify misunderstandings before they happen.

Have you ever given someone an instruction that seemed perfectly clear, but they understood it differently?

Imagine saying:

**"Buy two notebooks for Ravi and Priya."**

Does that mean two notebooks in total or two notebooks for each person?

Both interpretations sound reasonable, but they produce different outcomes.

LogicTwins AI uses two virtual robots, BYTE and PIXEL, to demonstrate these differences, identify missing information and help users communicate more precisely.

The platform supports everyday communication, workplace instructions, academic tasks, shopping decisions and programming logic.

## Problem Statement

Miscommunication is a common problem in education, workplaces, businesses and everyday life.

Ambiguous instructions can lead to:

- Incorrect purchases and unnecessary expenses.
- Missed deadlines and scheduling confusion.
- Misunderstood academic assignments.
- Unclear team responsibilities.
- Incorrect execution of tasks.
- Communication difficulties across languages.
- Logical mistakes among programming beginners.

Traditional communication tools often focus on rewriting sentences without demonstrating how different people might interpret the original message.

**LogicTwins AI addresses this gap through interactive AI-powered interpretation simulations and practical learning exercises.**

## Our Solution

LogicTwins AI introduces two virtual AI characters:

### BYTE — The Literal Thinker

BYTE follows explicitly stated instructions and identifies missing information without assuming additional requirements.

### PIXEL — The Alternative Thinker

PIXEL explores another reasonable interpretation and demonstrates how assumptions can change the outcome.

Users compare the interpretations, answer clarification questions and generate improved instructions.

If an instruction is already clear, both robots can agree.

## Real-World Example

**User Instruction:** "Buy two notebooks for Ravi and Priya."

**Notebook price:** ₹60

| | BYTE | PIXEL |
|---|---|---|
| Interpretation | Two notebooks total | Two notebooks per person |
| Quantity | 2 | 4 |
| Total Cost | ₹120 | ₹240 |
| Difference | | ₹120 |

**AI clarification:** "Do you mean two notebooks in total or two notebooks for each person?"

After receiving the user's clarification, LogicTwins generates a precise, actionable shopping instruction.

![LogicTwins AI Interpretation Comparison](docs/screenshots/result1350.png)

## Key Features

### 1. Twin AI Interpretation Simulator

Demonstrates different reasonable interpretations of the same instruction, with explanations and clarification questions.

### 2. Multilingual Communication

Supports English, Telugu and Hindi learning examples, with regional-language translation options through Sarvam AI.

Additional language support requires individual validation.

### 3. Voice-to-Text Instructions

Uses Sarvam Saaras to convert recorded voice instructions into editable text.

### 4. AI Voice Explanations

Uses Sarvam Bulbul to provide spoken interpretations and explanations.

### 5. Smart Clarity Analysis

Identifies missing details, ambiguous requirements and potential contradictions.

### 6. Misunderstanding Impact Calculator

Compares potential differences in quantities, financial amounts and other measurable outcomes using validated values.

### 7. Document Intelligence

Uses Sarvam Document AI to extract text from supported PDFs and images before analyzing their instructions.

### 8. Smart Instruction Rewriter

Generates clearer, actionable messages after the user confirms missing information.

### 9. Human Understanding Challenge

A pass-and-play experience where one person writes a message and another explains how they understood it.

### 10. Programming Logic Arena

Includes five interactive coding challenges that help beginners develop computational thinking and identify missing logical conditions.

### 11. Learning Dashboard

Tracks local learning activity, completed challenges and communication improvement.

### 12. Shareable Action Cards

Allows users to copy, save or print clarified instructions.

---

## Sarvam AI Products Integrated

LogicTwins AI includes adapters for six Sarvam products.

| Product | Integration |
|---|---|
| **Sarvam 105B** | Instruction analysis, ambiguity detection, clarification and rewriting |
| **Saaras** | Speech-to-text transcription |
| **Bulbul** | Text-to-speech explanations |
| **Mayura / Sarvam Translate** | Translation of action cards and instructions |
| **Document AI** | Extraction of text from PDFs and images |
| **Sarvam Prism** | Structured assessment of actionability and contradictions |

The application provides a local practice mode and an optional live Sarvam mode. Live functionality requires a valid API key, service access and available credits.

Each product should be independently tested before its successful integration is claimed in the final submission.

**Official documentation:** https://docs.sarvam.ai

## Language Support

| Language | Support |
|---|---|
| English | Primary interface and scenarios |
| Telugu | Selected interface elements, examples and supported live services |
| Hindi | Selected interface elements, examples and supported live services |
| Tamil | Translation target |
| Kannada | Translation target |
| Malayalam | Translation target |
| Marathi | Translation target |
| Bengali | Translation target |
| Gujarati | Translation target |
| Punjabi | Translation target |
| Odia | Translation target |

Translation availability does not imply that all interface controls and voice capabilities are fully localized.

## System Architecture

```mermaid
flowchart TD
    A[User Input] --> B{Input Type}
    B --> C[Text Instruction]
    B --> D[Voice Recording]
    B --> E[Document Upload]
    D --> F[Saaras]
    E --> G[Document AI]
    C --> H[FastAPI Backend]
    F --> H
    G --> H
    H --> I[Sarvam 105B]
    I --> J[BYTE and PIXEL]
    J --> K[Interpretation Comparison]
    K --> L[Clarification]
    L --> M[Improved Instruction]
    M --> N[Translation and Voice Output]
    H --> O[Prism Assessment]
```

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| UI and Animation | Framer Motion, Lucide React |
| Data Visualization | Recharts |
| Backend | Python, FastAPI, Uvicorn |
| Validation | Pydantic |
| Data Storage | SQLite, SQLAlchemy, browser storage |
| AI Integration | Sarvam AI APIs |
| Version Control | Git, GitHub |
| Deployment | Render |
| Testing | Pytest, frontend tests |

## Installation and Setup

### Prerequisites

- Python 3.12
- Node.js 24
- npm
- Git
- Sarvam API key (optional for practice mode)

### 1. Clone the Repository

```bash
git clone https://github.com/SaiDeepthi-22/LogicTwins.git
cd LogicTwins
```

### 2. Create a Python Virtual Environment

```bash
python -m venv .venv
source .venv/bin/activate
```

On Windows:

```powershell
.venv\Scripts\Activate.ps1
```

### 3. Install Backend Dependencies

```bash
python -m pip install -r backend/requirements.txt
```

### 4. Install Frontend Dependencies

```bash
npm ci --prefix frontend
```

### 5. Build the Frontend

```bash
npm run build --prefix frontend
```

### 6. Configure Sarvam AI

Create a local `.env` file from `.env.example`, or configure the environment variables securely through your hosting provider.

```env
SARVAM_API_KEY=your_sarvam_api_key
ENABLE_LIVE_AI=true
```

Do not commit `.env` or expose your API key.

Practice mode can operate without live API access.

### 7. Start the Application

```bash
python -m uvicorn backend.app.main:app --host 0.0.0.0 --port 8000
```

Open:

http://localhost:8000

### 8. Run Tests

Backend:

```bash
python -m pytest -q
```

Frontend:

```bash
npm test --prefix frontend
```

### 9. Check the Backend

```text
http://localhost:8000/api/health
```

## Deployment on Render

**Deployment Status:** Live

**Website:** https://logictwins.onrender.com

The deployed application uses a single Render web service to serve the FastAPI backend and compiled React frontend.

### Build Command

```bash
pip install -r backend/requirements.txt && npm ci --prefix frontend && npm run build --prefix frontend
```

### Start Command

```bash
python -m uvicorn backend.app.main:app --host 0.0.0.0 --port $PORT
```

### Environment Variables

| Key | Purpose |
|---|---|
| `SARVAM_API_KEY` | Authenticates Sarvam API calls |
| `ENABLE_LIVE_AI` | Enables live AI features when set to `true` |
| `MAX_REQUESTS_PER_SESSION` | Session usage safeguard |
| `MAX_REQUESTS_PER_DAY` | Daily usage safeguard |
| `APP_ENV` | Application environment |

The deployment uses Render's free instance type, where available. Local SQLite and temporary files may not persist across restarts.

## Privacy and Security

LogicTwins AI follows these principles:

- API credentials remain on the backend.
- Uploaded audio and documents require user consent before external processing.
- The application uses request validation and usage safeguards.
- Learning progress is stored locally where supported.
- Pass-and-play intended answers are hidden from the ordinary receiver interface.
- API output and confidence estimates should be reviewed before acting on them.

The application is an educational and communication-assistance tool. It does not guarantee that misunderstandings will be eliminated.

## Testing

The project includes automated tests for:

- Logical instruction analysis
- Shopping calculations
- Clarity scoring
- Coding puzzles
- Validation
- Error handling
- API adapters using simulated responses
- Frontend components

See `docs/testing_report.md` for the documented test coverage.

Automated offline testing does not replace real API validation.


The demonstration covers:

1. Real-world communication problem.
2. BYTE versus PIXEL interpretations.
3. Shopping cost comparison.
4. Telugu voice-to-text interaction.
5. Sarvam AI features.
6. Clarified, actionable instruction.

## Future Enhancements

- More complete regional-language localization.
- Secure, expiring human-understanding challenge links.
- Expanded scenario library.
- Persistent learning profiles.
- Accessibility improvements.
- Classroom and workplace integrations.
- User research measuring improvements in communication clarity.

## Hackathon Information

**Event:** Sarvam Year-End Hackathon 2026

**Track:** Resolution 04 — Learn a New Skill

**Project:** LogicTwins AI

**Theme:** Multilingual AI-powered communication and logical thinking.

The project teaches users to identify assumptions, clarify intent and communicate instructions more effectively.

## Developer

**Samatham Sai Deepthi**

Final-year B.Tech Computer Science and Engineering (Artificial Intelligence & Machine Learning) student.

Interested in artificial intelligence, natural language processing, full-stack development and practical AI applications.

**GitHub:** https://github.com/SaiDeepthi-22

## Acknowledgements

Thanks to **Sarvam AI** for providing Indian-language AI technologies and organizing the Sarvam Year-End Hackathon 2026.

---

**LogicTwins AI — Think Before You Send.**

*Better instructions. Better understanding. Better outcomes.*

If you find the project useful, consider starring the repository.
