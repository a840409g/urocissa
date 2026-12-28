# Read and saved marks

A reader marks items as read or saved. The marks stay in this browser, and saved items appear on a list for each daily.

## Sub-features

- `mark-read` toggles read and changes the unread count.
- `mark-save` toggles saved and adds the item to the list.
- `bookmark-list` shows, opens and removes saved items.

## How to get to it (user POV)

- Choose 「[ ] 已讀」 or 「[ ] 收藏」 on an item.
- Choose 「收藏」 at the top of a day page, or open `/tech/bookmarks` or `/finance/bookmarks`.

## Driving it with e2e/smoke.mjs

Preconditions: `await goto('/tech/2026-12-17')` with 9 unread items.

- **Read.** Click the second button in `#i-1 .row`. It shows `[x] 已讀` and `.hero .meta` shows 「未讀 8」.
- **Save.** Click the first button in `#i-3 .row`. Its `aria-pressed` is `true`.
- **Persist.** `await send('Page.reload')`. Both marks remain.
- **List.** Open `/tech/bookmarks`. The heading shows 「1 則」.
- **Open.** Click `.bm-it h3 a`. Focus lands on `#i-3`, in the banner.
- **Remove.** Click `.bm-it button`. The heading shows 「0 則」, and the day page shows the item as not saved.
- **Proof.** Exit code 0 and `✅` for each step.

## Gotchas

- Undo each mark before leaving the block. Later checks expect 9 unread items.
- Item 3 is the pick, so its buttons are in the banner, not in a row.
