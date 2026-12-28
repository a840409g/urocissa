---
name: verify-urocissa
description: Verify the urocissa daily-news site (Vue SPA, entry page and day pages) in a real headless Chrome. Use after changing src/, e2e/ or public/data, or when asked to prove a UI change works.
---

# Verify urocissa

The surface is a static web UI. `e2e/smoke.mjs` drives it through the Chrome DevTools Protocol with fixture data from `e2e/fixtures/data`.

## Launch

```bash
npm ci            # once per checkout; last run on Node 26
npm run e2e       # builds, starts its own preview server and Chrome, runs, stops both
```

There is no server to keep alive. Each run picks random ports (preview 18000–18999, debug 19000–19999) and a fresh Chrome profile. It is ready when the first `✅` line appears. If Chrome is not at the default macOS path, set `CHROME=/path/to/chrome`.

Do not run two copies in the same checkout: both write `dist/`. Use a second checkout instead.

## Doctor

```bash
npm run typecheck && npm test
```

Both must exit 0 before a browser failure is worth reading. A run whose checks all fail usually means the preview server did not start.

## Drive

Add steps to `e2e/smoke.mjs`, next to the feature they belong to. Its helpers:

- `goto(path)` opens a route. `ev(expression)` evaluates in the page.
- `click(selector)`, `wheel(dy)`, `press(key, code)`, `mouse(type, x, y)` send real input. Use them, not `element.click()`, when hover, focus or scrolling matters. They are defined just before the entry navigation checks.
- `view(width, height)` sets the viewport.
- `blocked`, `slow` and `rewrite` make a data file missing, late, or replaced.
- `check(name, ok, got)` records one result. The name says why the behaviour matters.

Stable handles: item anchors `#i-<id>`, `aria-current` and `aria-label` on the entry navigation, `aria-pressed` on the mark buttons, and route paths.

The feature map is in [features/README.md](features/README.md).

## Evidence

Save proof in `.verify/<branch>/`, which stays out of git:

```bash
mkdir -p ".verify/$(git branch --show-current)"
npm run e2e > ".verify/$(git branch --show-current)/e2e.log" 2>&1; echo "exit $?"
```

- The proof is exit code 0 and no `❌` in the log.
- Fixtures are short. For layout changes also take screenshots at 1280 and 390 wide with the real data in `public/data`: serve it with `npm run build && npm run preview`.
- Break the behaviour once and watch the check go red before trusting a new check.

## Cleanup

`smoke.mjs` stops its own server and Chrome, also after a failure. If you started `npm run preview` yourself, stop that process by its id. Never kill Chrome by name. Keep `.verify/`.
