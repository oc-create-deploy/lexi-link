# Gameplay QA

Run `npm test`, then start `npm run dev -- --port 5186` and run:

- `node tests/whip-browser.cjs`: real pointer tower completion, progression, persistence, pause, mode startup, settings and phone layouts.
- `node tests/whip-lifecycle.cjs`: pause/help/cancel with pending input, no uncommanded grip movement after resume.
- `node tests/whip-modes.cjs`: fast real-pointer loop gestures in fruit/rush, scoring, game-over freeze, result score and retry reset. This is an automated input stress scenario, not proof of comfortable physical-device controls.
- `node tests/whip-settings.cjs` and `node tests/whip-gauge.cjs`: settings and gauge regressions.

Set GAME_URL to a production URL with `?observe=1` to run browser checks against production. Tests use the read-only observer, never write game state. Engine lifecycle regressions reproduce simultaneous last-life misses, duplicate contacts and late callbacks. Keep the actual supersonic collision gate; do not change it to satisfy a gesture script.

QA screenshots are disposable and must be removed after inspection; retain only a compact result record. Native simulator/device validation is separate from web browser QA.
