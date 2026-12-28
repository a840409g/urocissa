# urocissa verification map

Read this index first, then use the matching feature file as the recipe. Every recipe is part of `npm run e2e`.

## Baseline

- Fixture data: tech has 2026-12-14 to 2026-12-17, finance has 2026-12-23 only.
- The Chrome profile is new for each run, so no item is marked read or saved.
- Restore `blocked`, `slow`, `rewrite` and the viewport after changing them. Later checks depend on it.

## Features

- [Entry page and bottom navigation](entry.md)
- [Day page](day.md)
- [Read and saved marks](marks.md)
