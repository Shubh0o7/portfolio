# Automated interaction tests

The portfolio's narrative samples are covered by Playwright end-to-end tests. The suite opens the static page in Chromium and checks dialogue outcomes, choice gating, replay behavior, character barks, and Room 14 clue progression.

## Run locally

Requirements: Node.js 22 or newer and Python 3 (used only to serve the static files).

```sh
npm ci
npx playwright install chromium
npm run test:e2e
```

For a visible browser window:

```sh
npm run test:e2e:headed
```

Playwright starts a local static server automatically at `http://127.0.0.1:4173` and shuts it down when the tests finish.

## Continuous integration

GitHub Actions runs the same suite on pushes and pull requests targeting `main`, and can also be started manually from the Actions tab. On a failure, Playwright's test artifacts are uploaded for debugging.
