# Entry page and bottom navigation

The entry page shows one full-width banner per daily. A bar at the bottom of the window previews the next or previous daily and jumps to it.

## Sub-features

- `entry-list` shows up to 6 headlines across sections, then 「還有 N 則」.
- `entry-market` draws the finance figures as bars; missing figures show 「–」.
- `nav-preview` previews the next daily, or the previous one after scrolling up.
- `nav-names` shows one name at a time: the hovered, focused or current icon.
- `nav-hide` removes the bar when every banner fits in the window, or there is one daily.

## How to get to it (user POV)

- Open `/`.
- Choose 「← 個人日報網」 on any day page.

## Driving it with e2e/smoke.mjs

Preconditions: `await view(1280, 500)` and `await goto('/')`, so the banners do not fit.

- **Jump forward.** `await click('.nx')`. The finance banner scrolls into view and `.jp[aria-current]` is 財經日報.
- **Scroll up.** `await wheel(-60)`. `.nx` starts with 「上一份」.
- **Hover.** `await mouse('mouseMoved', x, y)` over the other icon. Only that icon shows its name.
- **Keyboard.** Focus `.nx`, press Tab twice, then Enter. Focus lands on the chosen banner.
- **Fit.** Enlarge the window with `view()` and do not reload. `.fn` disappears.
- **Proof.** Exit code 0 and `✅` for the checks from 「入口頁導覽一開始預告下一份」 to the end of the log.

## Gotchas

- With a tall viewport the bar is hidden by design. Set a short one first.
- After a jump the current item is held until the user scrolls, touches, clicks or presses a key.
- `element.click()` does not send `pointerdown`, so it does not release that hold.
- In full-page screenshots the bar appears mid-page, at the bottom of the original window.
