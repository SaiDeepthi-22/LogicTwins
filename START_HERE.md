# Run LogicTwins in GitHub Codespaces

## 1. Open the project

1. Extract the ZIP on your laptop. Open LogicTwins. The folder with README.md is the project root.
2. Sign into [GitHub](https://github.com/new), create LogicTwins as a public repo for the event and tick Add a README. Skip this if you already have one. Avoid publishing private material.
3. Select Code > Codespaces > Create codespace. Drag the extracted contents into Explorer, beside README.md. Keep .gitignore, .python-version and .env.example. Only replace a blank starter README. Do not upload your actual .env, API key or the ZIP.
4. Choose Terminal > New Terminal. Run `ls`. You should see backend and frontend. If they're under LogicTwins, run `cd LogicTwins` first. Use that folder as your Render root as well.

## 2. Start in free practice mode

Use Python 3.12 and Node 22.12+ or 24. Check `python --version` and `node -v`. If needed in Codespaces, use `nvm install 24`. If your installed Python is newer, use `uv venv --python 3.12 --seed .venv` instead of the first command below if uv is installed.

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install -r backend/requirements.txt
npm ci --prefix frontend
npm run build --prefix frontend
python -m pytest -q
npm test --prefix frontend
python -m uvicorn backend.app.main:app --host 0.0.0.0 --port 8000
```

Open Ports > 8000 > Open in Browser, or http://localhost:8000 locally. One server runs both parts. Try Compare interpretations > Two each, four in total > Clarify message. Verify ₹120 versus ₹240. Stop with Ctrl+C.

## 3. Enable the Sarvam features

1. Check your [event registration](https://www.sarvam.ai/year-end-hackathon) with the Luma email. [FAQ](https://www.sarvam.ai/year-end-hackathon/faq) describes 1,000 event credits. Check Settings > Billing in Indus. For a missing grant, ask organisers on [Discord](https://discord.com/invite/5rAsykttcs). No need to buy credits for local practice.
2. Create a private [Indus API key](https://indus.sarvam.ai/key-management). Save it securely. Never paste it in a prompt, commit, screenshot or demo.
3. In [personal Codespaces settings](https://github.com/settings/codespaces), add a new Codespaces secret named SARVAM_API_KEY. Paste its value without quotes and restrict access to LogicTwins. Stop and restart your Codespace. The app reads process environment variables. An example file alone does not set them.
4. In a new terminal at the project root run the following. The smoke test sends one paid request outside the app's quota counter. Skip it if you want to conserve credits.

```bash
source .venv/bin/activate
export ENABLE_LIVE_AI=true
python -m backend.smoke_test
python -m uvicorn backend.app.main:app --host 0.0.0.0 --port 8000
```

5. Choose Settings > Enable Sarvam, then Simulator. Try a short typed message first. Choose Telugu at the top to test Telugu. Click Voice, record and consent before transcribing. Review the text. Document extraction also requires consent. See docs/testing_report.md for the rest.

## 4. Publish the code and deploy

Review Source Control in Codespaces. Stage only source, documentation and configuration, then Commit and Sync Changes. Verify GitHub has frontend/package-lock.json and backend/app/main.py. Keep local credentials and generated databases out. The included dist is optional and ignored on commit.

On [Render](https://dashboard.render.com/) sign in, connect GitHub, select New > Web Service and choose the repo. Use Python 3 and the branch containing the project. Leave Root Directory blank when backend and frontend are at the top. Select Free if available. Alternatively deploy the included render.yaml as a Blueprint.

Build command
```bash
pip install -r backend/requirements.txt && npm ci --prefix frontend && npm run build --prefix frontend
```

Start command
```bash
python -m uvicorn backend.app.main:app --host 0.0.0.0 --port $PORT
```

Set NODE_VERSION to 24.24.0 or a supported Node 24 release. Add SARVAM_API_KEY privately and ENABLE_LIVE_AI=true to enable live requests. The blueprint defaults to false. Start with low MAX_REQUESTS_PER_SESSION and MAX_REQUESTS_PER_DAY. Use a single worker. Deploy and check /api/health then the root URL in a signed-out browser. The app opens in practice mode even with a key. For judges, show where to enable live mode.

## Quick fixes

- Missing app imports or blank home page → check project root, activate .venv, run build and restart the server. Changing frontend code requires rebuilding.
- Missing key → restart Codespaces and set ENABLE_LIVE_AI in the same terminal. Do not print the key.
- 402 → check Billing. 403 → key or access. 429 → slow down and check limits. 502 → check language, model access, schema or file size. 503 → check service status and enable flag. No automatic top-ups.
- Microphone blocked → open the HTTPS preview in a new tab, allow microphone access, or upload a mono 16 kHz WAV. Avoid real personal or confidential documents.
- Free hosting can sleep and reset SQLite. Request counts are safeguards, not spending guarantees. Monitor Indus and turn off live calls when the demo ends.

Follow SUBMISSION.md and docs/submission_checklist.md before sharing.
