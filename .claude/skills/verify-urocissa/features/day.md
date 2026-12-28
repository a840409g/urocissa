# Day page

A day page shows the pick as a banner, then the other items as rows grouped by section. Finance adds market figures.

## Sub-features

- `day-pick` shows the pick once, in the banner, with the anchor `#i-<id>`.
- `day-filter` keeps one section.
- `day-fallback` shows the previous day when the latest cannot be read.
- `day-full` opens the full text of an item.
- `day-back` returns to the previous scroll position.

## How to get to it (user POV)

- Choose a banner on `/`.
- Open `/tech`, `/finance`, or a dated path such as `/tech/2026-12-17`.
- Choose a date under 「過去的日期」.

## Driving it with e2e/smoke.mjs

Preconditions: baseline.

- **Open.** `await goto('/finance')`. One `h1`, inside `#i-ai-server-orders`, and five `.rw` rows.
- **Filter.** Click a button in `.chips`. One `.sb` section remains.
- **Fallback.** Set `blocked = '/data/tech/2026-12-17.json'`, then `await goto('/tech')`. The path becomes `/tech/2026-12-16` with a note about 12/17.
- **Full text.** Click `.hero .full`. The path gains the item id and `.md` holds the text.
- **Back.** Scroll, choose another date, reload, set `slow` to the first day's file, then `history.back()`. The page scrolls only after the first day is shown.
- **Proof.** Exit code 0 and `✅` for each step.

## Gotchas

- On 2026-12-14 the AI section holds only the pick, so it has no row section. Filtering it shows a note instead.
- Loaded days are cached until a reload. `slow` has no effect on a cached file.
