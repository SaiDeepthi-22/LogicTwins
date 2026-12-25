# Verification report

## Exercised locally

- Python 3.12, clean virtual environment. 28 pytest cases passed. Includes seven scenarios, Telugu and Hindi sample rewrites, five puzzle families, IST rollover, invalid inputs, disabled mode, limits, separate sessions, uploads, provider failure handling, SDK requests with mock HTTP responses and a simulated Document AI job. No billable service was contacted.
- Node 24. Seven unit tests passed for the puzzle examples, reminder time and player matching. Vite production build passed. Framer Motion emitted use-client warnings and Vite flagged the large main bundle. FastAPI’s TestClient emitted a dependency deprecation warning.
- Chromium through Playwright at 1350 × 940 and 390 × 940. Checked page width, shopping comparison and card, same-device match, coding replay, progress, settings, meeting and Telugu shopping. Screenshots under docs/screenshots are local practice mode.
- Reproduce with START_HERE.md. For the optional browser test, run the app on port 8000, then in a second activated terminal run pip install playwright, python -m playwright install chromium and python docs/browser_test.py 8000. CHROMIUM_PATH can name a local executable. The script replaces the sample screenshots.

## Before claiming live features

1. Enable live mode with your own key. Run the manual smoke test once. Confirm the UI shows Live · Sarvam. Try both an ambiguous and an explicit allocation. Check totals against the original input.
2. Type a negation in Telugu or Hindi. Verify the response preserves the negation, names and dates. Repeat on a phone.
3. Test the microphone, editable transcript, a voice from each robot and action-card speech. Check audio quality with a fluent speaker.
4. Translate a short message. Check quantities manually. Run Prism and verify both results are returned. Confidence is a model estimate.
5. Upload a non-sensitive one-page sample, confirm consent, review OCR and check quoted evidence. Try a small JPG. Do not submit long confidential documents.
6. Confirm the generated PDF via print preview, ICS reminder time, copy permissions, delete history and public links on your own device. Verify quota use in Indus. Keep your key out of any screenshots.
7. Verify your real deployment with a signed-out user. Never list unverified features or test figures as live results.

## Scope

No account login, external hosting, leaderboard posting, payment or final submission was performed. Practice is template-based. The interface is partly localized. Live language quality, document parsing accuracy and API account access remain unverified. Local progress is not a secure cross-device account. Use a dedicated key with low limits for any public evaluation.
